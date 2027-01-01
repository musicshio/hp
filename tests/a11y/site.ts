import type { Page } from "@playwright/test";
import { OVERRIDE_STORAGE_KEY, type DayNightMode } from "@/lib/day-night";

export const paths = [
  "/",
  "/instances",
  "/about",
  "/about/thoughts",
  "/about/engineering",
  "/about/music",
  "/about/design",
  "/missing",
];

export const modes: DayNightMode[] = ["light", "dark"];

export async function open(page: Page, path: string, mode: DayNightMode = "light") {
  await page.route(
    (url) => url.hostname !== "localhost",
    (route) => route.abort(),
  );
  await page.addInitScript(
    ([key, value]) => localStorage.setItem(key, value),
    [OVERRIDE_STORAGE_KEY, JSON.stringify({ mode, until: Date.now() + 86_400_000 })],
  );
  await page.goto(path, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
}

export const hideCanvas = (page: Page) =>
  page.addStyleTag({ content: "canvas { visibility: hidden !important; }" });

export type Stop = {
  name: string;
  inView: boolean;
  slide: number | null;
  shownSlide: number | null;
};

const MAX_STOPS = 150;

export async function tabThrough(page: Page, visit: (stop: Stop) => Promise<void>) {
  let count = 0;
  for (; count < MAX_STOPS; count++) {
    await page.keyboard.press("Tab");
    const stop = await page.evaluate(async () => {
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const visited = ((window as unknown as { visited?: Set<Element> }).visited ??= new Set());
      const element = document.activeElement;
      if (!element || element === document.body || visited.has(element)) return null;
      visited.add(element);

      const { left, top, width, height } = element.getBoundingClientRect();
      const x = left + width / 2;
      const y = top + height / 2;
      const label = element.getAttribute("aria-label") || element.textContent?.trim();

      const indicator = document.querySelector("button[aria-current]")?.parentElement;
      const slides = indicator
        ? Array.from(indicator.parentElement!.children).filter((child) => child !== indicator)
        : [];
      const indexOrNull = (index: number) => (index < 0 ? null : index);
      return {
        name: `${element.tagName.toLowerCase()}「${label || element.outerHTML.slice(0, 80)}」`,
        inView: x >= 0 && x <= innerWidth && y >= 0 && y <= innerHeight,
        slide: indexOrNull(slides.findIndex((slide) => slide.contains(element))),
        shownSlide: indicator
          ? indexOrNull(
              Array.from(indicator.querySelectorAll("button")).findIndex((button) =>
                button.hasAttribute("aria-current"),
              ),
            )
          : null,
      };
    });
    if (!stop) return count;
    await visit(stop);
  }
  throw new Error(`Tab を ${MAX_STOPS} 回押しても一周しない`);
}
