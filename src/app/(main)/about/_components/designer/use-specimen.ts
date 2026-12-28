import { PointerEvent as ReactPointerEvent, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const fontSizeOf = (element: Element) => Math.round(parseFloat(getComputedStyle(element).fontSize));

export function useSpecimen() {
  const [specimen, setSpecimen] = useState<string | null>(null);
  const isCurrent = usePathname() === "/about/design";

  useEffect(() => {
    if (!isCurrent) return;
    const controller = new AbortController();
    const { signal } = controller;

    document.querySelectorAll("header a, header button").forEach((area) => {
      const show = () => {
        const target = area.querySelector<HTMLElement>("[data-specimen]");
        if (target) setSpecimen(`${target.dataset.specimen} ${fontSizeOf(target)} px`);
      };
      area.addEventListener("pointerenter", show, { signal });
      area.addEventListener("pointerleave", () => setSpecimen(null), { signal });
      area.addEventListener("click", () => requestAnimationFrame(show), { signal });
    });
    return () => controller.abort();
  }, [isCurrent]);

  const handlerFor = (family: string) => (e: ReactPointerEvent<HTMLElement>) => {
    if (e.type !== "pointerleave") setSpecimen(`${family} ${fontSizeOf(e.currentTarget)} px`);
    else if (e.pointerType === "mouse") setSpecimen(null);
  };

  return { specimen, handlerFor };
}
