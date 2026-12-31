import { useEffect, useState } from "react";

const pageTransitionSettled = () =>
  Promise.allSettled(
    document
      .getAnimations()
      .filter(
        ({ effect }) =>
          effect instanceof KeyframeEffect && effect.pseudoElement?.startsWith("::view-transition"),
      )
      .map(({ finished }) => finished),
  );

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
