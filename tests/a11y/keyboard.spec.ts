import { expect, test } from "@playwright/test";
import { hideCanvas, modes, open, paths, tabThrough } from "./site";

const slidePaths = paths.filter((path) => path.startsWith("/about"));

for (const path of paths) {
  test(`Tab の移動先が画面に見えている ${path}`, async ({ page }) => {
    test.setTimeout(60_000);
    await open(page, path);
    const problems: string[] = [];
    const count = await tabThrough(page, async ({ name, inView, slide, shownSlide }) => {
      if (!inView) problems.push(`${name} が画面の外`);
      if (slide === null) return;
      if (slide !== shownSlide) problems.push(`${name} が表示中でないスライドにある`);
      const { pathname } = new URL(page.url());
      if (pathname !== slidePaths[slide]) problems.push(`${name} のとき URL が ${pathname}`);
    });
    expect(count).toBeGreaterThan(3);
    expect(problems).toEqual([]);
  });

  for (const mode of modes) {
    test(`フォーカスした場所が見て分かる ${path} ${mode}`, async ({ page }) => {
      test.setTimeout(120_000);
      await open(page, path, mode);
      await hideCanvas(page);
      const problems: string[] = [];
      const count = await tabThrough(page, async ({ name }) => {
        const focused = page.locator(":focus");
        const box = (await focused.boundingBox())!;
        const visuallyHidden = await focused.evaluate((node) => {
          for (let at: Element | null = node; at; at = at.parentElement) {
            const { overflow, width, height } = getComputedStyle(at);
            if (overflow === "hidden" && parseFloat(width) <= 1 && parseFloat(height) <= 1)
              return true;
          }
          return false;
        });
        if (visuallyHidden) {
          const shown = await focused.evaluate(async (node) => {
            const sameLinks = () =>
              Array.from(document.querySelectorAll<HTMLAnchorElement>("a")).filter(
                (link) => link !== node && link.href === (node as HTMLAnchorElement).href,
              );
            const until = performance.now() + 1000;
            while (!sameLinks().length && performance.now() < until)
              await new Promise((done) => requestAnimationFrame(done));
            return sameLinks().some((link) => {
              const { left, top, right, bottom, width, height } = link.getBoundingClientRect();
              const inView = right > 0 && bottom > 0 && left < innerWidth && top < innerHeight;
              return inView && width > 1 && height > 1 && link.checkVisibility();
            });
          });
          if (!shown) problems.push(`${name} の題が画面に出ない`);
          return;
        }
        const { width, height } = page.viewportSize()!;
        const margin = 8;
        const x = Math.max(0, box.x - margin);
        const y = Math.max(0, box.y - margin);
        const clip = {
          x,
          y,
          width: Math.min(width, box.x + box.width + margin) - x,
          height: Math.min(height, box.y + box.height + margin) - y,
        };
        if (clip.width <= 0 || clip.height <= 0) {
          problems.push(`${name} が画面の外`);
          return;
        }
        const shoot = () => page.screenshot({ clip, animations: "allow" });
        await page.waitForTimeout(50);
        const withFocus = await shoot();
        const element = await focused.elementHandle();
        await element!.evaluate((node) => (node as HTMLElement).blur());
        let rest = await shoot();
        await expect
          .poll(async () => {
            const previous = rest;
            await page.waitForTimeout(50);
            rest = await shoot();
            return rest.equals(previous);
          })
          .toBe(true);
        if (rest.equals(withFocus)) problems.push(`${name} の見た目が変わらない`);
        await element!.evaluate((node) => (node as HTMLElement).focus({ preventScroll: true }));
      });
      expect(count).toBeGreaterThan(3);
      expect(problems).toEqual([]);
    });
  }
}
