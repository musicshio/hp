import { useEffect, type RefObject } from "react";
import { textFollowSeconds, touchHoldSeconds } from "@/lib/design-tokens";

const REACH_EM = 4;
const PUSH_EM = 0.06;
const DAMPING = 0.45;
const MAX_STEP = 1 / 120;

export function useTextPush(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const chars = Array.from(node.children, (child) => ({
      element: child as HTMLElement,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      targetX: 0,
      targetY: 0,
    }));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const speed = 2 / textFollowSeconds;
    let raf = 0;
    let last = 0;
    let pressedAt = 0;
    let releaseTimer = 0;

    const frame = (now: number) => {
      const elapsed = Math.min((now - last) / 1000, 0.1);
      last = now;
      const steps = Math.ceil(elapsed / MAX_STEP);
      const dt = steps && elapsed / steps;
      let moving = false;
      for (const char of chars) {
        for (let i = 0; i < steps; i++) {
          char.vx += (speed ** 2 * (char.targetX - char.x) - 2 * DAMPING * speed * char.vx) * dt;
          char.vy += (speed ** 2 * (char.targetY - char.y) - 2 * DAMPING * speed * char.vy) * dt;
          char.x += char.vx * dt;
          char.y += char.vy * dt;
        }
        const rest =
          Math.hypot(char.targetX - char.x, char.targetY - char.y) < 0.02 &&
          Math.hypot(char.vx, char.vy) < 0.1;
        if (rest) Object.assign(char, { x: char.targetX, y: char.targetY, vx: 0, vy: 0 });
        else moving = true;
        char.element.style.translate = char.x || char.y ? `${char.x}px ${char.y}px` : "";
      }
      raf = moving ? requestAnimationFrame(frame) : 0;
    };

    const start = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const release = () => {
      for (const char of chars) char.targetX = char.targetY = 0;
      start();
    };

    const push = (e: PointerEvent) => {
      if (reducedMotion.matches || !e.isPrimary) return;
      const parent = chars[0]?.element.offsetParent;
      if (!parent) return;
      const { left, top } = parent.getBoundingClientRect();
      const em = parseFloat(getComputedStyle(node).fontSize);
      const reach = REACH_EM * em;
      for (const char of chars) {
        const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = char.element;
        const dx = (left + offsetLeft + offsetWidth / 2 - e.clientX) / reach;
        const dy = (top + offsetTop + offsetHeight / 2 - e.clientY) / reach;
        const strength = PUSH_EM * em * Math.exp((1 - dx * dx - dy * dy) / 2);
        char.targetX = Math.abs(dx * strength) < 0.05 ? 0 : dx * strength;
        char.targetY = Math.abs(dy * strength) < 0.05 ? 0 : dy * strength;
      }
      start();
    };
    const press = (e: PointerEvent) => {
      if (e.pointerType !== "touch" || !e.isPrimary) return;
      clearTimeout(releaseTimer);
      pressedAt = performance.now();
      push(e);
    };
    const releaseTouch = (e: PointerEvent) => {
      if (e.pointerType !== "touch" || !e.isPrimary) return;
      const held = performance.now() - pressedAt;
      releaseTimer = window.setTimeout(release, Math.max(0, touchHoldSeconds * 1000 - held));
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType !== "touch") release();
    };

    const root = document.documentElement;
    window.addEventListener("pointerdown", press);
    window.addEventListener("pointermove", push);
    window.addEventListener("pointerup", releaseTouch);
    window.addEventListener("pointercancel", releaseTouch);
    root.addEventListener("pointerleave", leave);
    reducedMotion.addEventListener("change", release);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(releaseTimer);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointermove", push);
      window.removeEventListener("pointerup", releaseTouch);
      window.removeEventListener("pointercancel", releaseTouch);
      root.removeEventListener("pointerleave", leave);
      reducedMotion.removeEventListener("change", release);
    };
  }, [ref]);
}
