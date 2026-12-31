import { RefObject, useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { slideDragSeconds } from "@/lib/design-tokens";

/** これより短い時間では、1つ先のスライドへ進めない。 */
const TOP_SPEED = 1 / slideDragSeconds;
const SLOWDOWN = slideDragSeconds / 2;
const LONGEST_FRAME = 0.05;
const SETTLED = 0.002;

type Body = { at: number; speed: number };

/** 目標へ、上限の速さを超えずに近づく。遠くてもすぐには着かないので、重く感じる。 */
const chase = ({ at, speed }: Body, target: number, seconds: number): Body => {
  const wanted = gsap.utils.clamp(-TOP_SPEED, TOP_SPEED, (target - at) / SLOWDOWN);
  // SLOWDOWN の 1/4 で速さが変わると、行き過ぎずに止まる
  const next = speed + (wanted - speed) * (1 - Math.exp((-4 * seconds) / SLOWDOWN));
  return { at: at + next * seconds, speed: next };
};

type Pull = { x: number; y: number };
type Drag = {
  held: boolean;
  end: () => void;
  dot: Body;
  page: Body;
  pull: Pull;
  target: { dot: number; page: number; pull: Pull };
};

const rowOffset = (row: number, { x, y }: Pull = { x: 0, y: 0 }) =>
  `translate(${x}px, calc(${row * 100}% + ${y}px))`;

export type DotDrag = ReturnType<typeof useDotDrag>;

/**
 * 現在位置のドットを動かす。普段はスクロールの量に合わせる。
 * ドラッグ中は逆に、ドットとスライドの両方を同じ重さで指へ近づける。
 */
export function useDotDrag(
  containerRef: RefObject<HTMLElement | null>,
  current: number,
  onPass: (index: number) => void,
) {
  const markerRef = useRef<HTMLElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const [startOffset] = useState(() => rowOffset(current));

  const followScroll = useCallback(() => {
    const container = containerRef.current!;
    markerRef.current!.style.transform = rowOffset(container.scrollTop / container.clientHeight);
  }, [containerRef]);

  const tick = useCallback(
    (_time: number, deltaMs: number) => {
      const drag = dragRef.current!;
      const container = containerRef.current!;
      const { target } = drag;
      const seconds = Math.min(deltaMs / 1000, LONGEST_FRAME);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const passed = Math.round(drag.page.at);
      if (reduced) {
        drag.dot = { at: target.dot, speed: 0 };
        drag.page = { at: target.page, speed: 0 };
        drag.pull = target.pull;
      } else {
        const near = 1 - Math.exp(-seconds / SLOWDOWN);
        drag.dot = chase(drag.dot, target.dot, seconds);
        drag.page = chase(drag.page, target.page, seconds);
        drag.pull = {
          x: drag.pull.x + (target.pull.x - drag.pull.x) * near,
          y: drag.pull.y + (target.pull.y - drag.pull.y) * near,
        };
      }

      const isSettled =
        !drag.held &&
        Math.abs(target.dot - drag.dot.at) < SETTLED &&
        Math.abs(target.page - drag.page.at) < SETTLED &&
        Math.hypot(drag.pull.x, drag.pull.y) < 0.1;
      if (isSettled) {
        drag.dot.at = target.dot;
        drag.page.at = target.page;
        drag.pull = target.pull;
      }

      container.scrollTop = drag.page.at * container.clientHeight;
      markerRef.current!.style.transform = rowOffset(drag.dot.at, drag.pull);
      const passing = Math.round(drag.page.at);
      if (passing !== passed) onPass(passing);

      if (isSettled) drag.end();
    },
    [containerRef, onPass],
  );

  const stop = useCallback(() => {
    if (!dragRef.current) return;
    dragRef.current.end();
    followScroll();
  }, [followScroll]);

  const hold = useCallback(
    (row: number, index: number, pull: Pull) => {
      const container = containerRef.current!;
      const target = { dot: row, page: index, pull };
      if (dragRef.current) {
        Object.assign(dragRef.current, { held: true, target });
        return;
      }
      const at = container.scrollTop / container.clientHeight;
      dragRef.current = {
        held: true,
        end: () => {
          dragRef.current = null;
          gsap.ticker.remove(tick);
          container.style.scrollSnapType = "";
        },
        dot: { at, speed: 0 },
        page: { at, speed: 0 },
        pull: { x: 0, y: 0 },
        target,
      };
      gsap.killTweensOf(container);
      container.style.scrollSnapType = "none";
      gsap.ticker.add(tick);
    },
    [containerRef, tick],
  );

  const release = useCallback((index: number) => {
    const target = { dot: index, page: index, pull: { x: 0, y: 0 } };
    if (dragRef.current) Object.assign(dragRef.current, { held: false, target });
  }, []);

  const isMoving = useCallback(() => dragRef.current !== null, []);

  useEffect(() => {
    const container = containerRef.current!;
    const onScroll = () => {
      if (!dragRef.current) followScroll();
    };
    container.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      container.removeEventListener("scroll", onScroll);
      dragRef.current?.end();
    };
  }, [containerRef, followScroll]);

  return useMemo(
    () => ({ markerRef, startOffset, hold, release, stop, isMoving }),
    [startOffset, hold, release, stop, isMoving],
  );
}
