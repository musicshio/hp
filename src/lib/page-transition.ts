import { useEffect, useLayoutEffect, useState, type RefObject } from "react";

const pageTransitionAnimations = () =>
  document
    .getAnimations()
    .filter(
      ({ effect }) =>
        effect instanceof KeyframeEffect && effect.pseudoElement?.startsWith("::view-transition"),
    );

const pageTransitionSettled = () =>
  Promise.allSettled(pageTransitionAnimations().map(({ finished }) => finished));

/** React は前の切り替えが終わるまで次を始めないので、途中で移動するときは先に終わらせる。 */
export const finishPageTransition = () =>
  pageTransitionAnimations().forEach((animation) => animation.finish());

export function useAfterPageTransition() {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    let mounted = true;
    pageTransitionSettled().then(() => mounted && setSettled(true));
    return () => {
      mounted = false;
    };
  }, []);
  return settled;
}

const duringPageTransition = () => {
  try {
    return document.documentElement.matches(":active-view-transition");
  } catch {
    return false;
  }
};

export function useEntering(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || !duringPageTransition()) return;
    element.dataset.entering = "";
    Promise.allSettled(
      element.getAnimations({ subtree: true }).map(({ finished }) => finished),
    ).then(() => delete element.dataset.entering);
  }, [ref]);
}
