import { RefObject, useEffect } from "react";
import { createWheelGesture } from "./wheel-gesture";

export function useWheelStep(ref: RefObject<HTMLElement | null>, onStep: (by: number) => void) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const isNewGesture = createWheelGesture();
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      e.preventDefault();
      if (isNewGesture(e.deltaY, e.timeStamp)) onStep(Math.sign(e.deltaY));
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [ref, onStep]);
}
