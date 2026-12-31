import { RefObject, useEffect } from "react";
import { scrollsInside } from "./scrolls-inside";

const FLICK = 0.3;
const FAR = 0.25;
const RECENT_MS = 100;

type Point = { x: number; y: number; time: number };

/** 指に付いて動かし、離したときに進む向きを返す。指を離したあとの動きは呼び出し側が決める。 */
export function useSwipe(
  ref: RefObject<HTMLElement | null>,
  onDrag: (from: number, by: number) => void,
  onRelease: (by: number) => void,
) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    let state: "none" | "ready" | "dragging" = "none";
    let from = 0;
    let grabbedY = 0;
    let points: Point[] = [];

    const pointOf = (e: TouchEvent): Point => ({
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      time: e.timeStamp,
    });

    const release = (by: number) => {
      const wasDragging = state === "dragging";
      state = "none";
      if (wasDragging) onRelease(by);
    };

    const onStart = (e: TouchEvent) => {
      if (e.touches.length > 1 || (window.visualViewport?.scale ?? 1) > 1.01) {
        release(0);
        return;
      }
      // スライドのドットは、自分でドラッグを受け取る
      if ((e.target as Element).closest("nav")) return;
      state = "ready";
      points = [pointOf(e)];
    };

    const onMove = (e: TouchEvent) => {
      if (state === "none") return;
      const point = pointOf(e);
      const start = points[0];
      if (state === "ready") {
        const x = point.x - start.x;
        const y = point.y - start.y;
        if (x === 0 && y === 0) return;
        const isOther =
          Math.abs(x) > Math.abs(y) || scrollsInside(element, e.target as Element, -y);
        if (isOther || !e.cancelable) {
          state = "none";
          return;
        }
        state = "dragging";
        from = element.scrollTop;
        grabbedY = point.y;
      }
      e.preventDefault();
      points = [
        points[0],
        ...points.slice(1).filter(({ time }) => point.time - time < RECENT_MS),
        point,
      ];
      onDrag(from, grabbedY - point.y);
    };

    const onEnd = (e: TouchEvent) => {
      if (state !== "dragging") {
        state = "none";
        return;
      }
      const start = points[0];
      const last = points[points.length - 1];
      const recent = points.find(({ time }) => e.timeStamp - time < RECENT_MS) ?? last;
      const speed = (recent.y - last.y) / Math.max(e.timeStamp - recent.time, 1);
      const moved = start.y - last.y;
      const isFlick = Math.abs(speed) > FLICK;
      const goes = isFlick
        ? Math.sign(speed) === Math.sign(moved)
        : Math.abs(moved) > element.clientHeight * FAR;
      release(goes ? Math.sign(moved) : 0);
    };

    const onCancel = () => release(0);

    element.addEventListener("touchstart", onStart, { passive: true });
    element.addEventListener("touchmove", onMove, { passive: false });
    element.addEventListener("touchend", onEnd);
    element.addEventListener("touchcancel", onCancel);
    return () => {
      element.removeEventListener("touchstart", onStart);
      element.removeEventListener("touchmove", onMove);
      element.removeEventListener("touchend", onEnd);
      element.removeEventListener("touchcancel", onCancel);
    };
  }, [ref, onDrag, onRelease]);
}
