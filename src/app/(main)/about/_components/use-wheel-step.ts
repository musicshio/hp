import { RefObject, useEffect } from "react";
import { createWheelGesture } from "./wheel-gesture";

const canScroll = (element: Element, deltaY: number) => {
  const { scrollTop, scrollHeight, clientHeight } = element;
  if (!/auto|scroll/.test(getComputedStyle(element).overflowY)) return false;
  return deltaY > 0 ? scrollTop + clientHeight < scrollHeight - 1 : scrollTop > 0;
};

const scrollsInside = (root: Element, target: Element, deltaY: number) => {
  for (let at: Element | null = target; at && at !== root; at = at.parentElement) {
    if (canScroll(at, deltaY)) return true;
  }
  return false;
};

export function useWheelStep(ref: RefObject<HTMLElement | null>, onStep: (by: number) => void) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const isNewGesture = createWheelGesture();
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      const isNew = isNewGesture(e.deltaY, e.timeStamp);
      if (scrollsInside(element, e.target as Element, e.deltaY)) return;
      e.preventDefault();
      if (isNew) onStep(Math.sign(e.deltaY));
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [ref, onStep]);
}
