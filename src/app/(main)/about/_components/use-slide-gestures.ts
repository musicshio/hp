import { RefObject, useEffect } from "react";
import gsap from "gsap";
import { Observer } from "gsap/Observer";
import { createWheelGesture } from "./wheel-gesture";

gsap.registerPlugin(Observer);

export function useSlideGestures(ref: RefObject<HTMLElement | null>, onStep: (by: number) => void) {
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

    let isNewDrag = true;
    const onDrag = (by: number) => {
      if (isNewDrag) onStep(by);
      isNewDrag = false;
    };
    const observer = Observer.create({
      target: element,
      type: "touch,pointer",
      preventDefault: true,
      tolerance: 10,
      lockAxis: true,
      allowClicks: true,
      onPress: () => {
        isNewDrag = true;
      },
      onDown: () => onDrag(1),
      onUp: () => onDrag(-1),
    });

    return () => {
      element.removeEventListener("wheel", onWheel);
      observer.kill();
    };
  }, [ref, onStep]);
}
