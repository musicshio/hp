import { devices, expect, test } from "@playwright/test";
import { open } from "./a11y/site";

test("現在のページのリンクは、押している間だけ反応して移動しない", async ({ page }) => {
  await open(page, "/about");
  const link = page.getByRole("banner").getByRole("link", { name: "About", exact: true });
  const look = () =>
    link.evaluate((element) => ({
      filled:
        element.querySelector(".fill")!.getBoundingClientRect().right >
        element.getBoundingClientRect().left + 0.01,
      scale: getComputedStyle(element.firstElementChild!).scale,
    }));
  const still = { filled: false, scale: "none" };

  await link.hover();
  expect(await look()).toEqual(still);
  await page.mouse.down();
  expect(await look()).toEqual({ filled: true, scale: "0.97" });
  await page.mouse.up();
  await expect.poll(look).toEqual(still);
  await expect(page).toHaveURL(/\/about$/);
});

test("離したあとの背景は、メインスレッドを使わない translate と scale だけで動く", async ({
  browser,
}) => {
  const context = await browser.newContext({ reducedMotion: "no-preference" });
  const page = await context.newPage();
  await open(page, "/about");
  const link = page.getByRole("banner").getByRole("link", { name: "About", exact: true });
  const moved = await link.evaluateHandle((element) => {
    const properties = new Set<string>();
    element.addEventListener("transitionrun", (e) =>
      properties.add((e as TransitionEvent).propertyName),
    );
    return properties;
  });
  await link.hover();
  await page.mouse.down();
  await page.mouse.up();
  await expect
    .poll(() => moved.evaluate((properties) => Array.from(properties).sort()))
    .toEqual(["scale", "translate"]);
  await context.close();
});

test("タッチ端末では、背景が途中の幅を見せずに消える", async ({ browser }) => {
  const context = await browser.newContext({
    ...devices["Pixel 7"],
    reducedMotion: "no-preference",
  });
  const page = await context.newPage();
  await open(page, "/about");
  const link = page.getByRole("banner").getByRole("link", { name: "About", exact: true });
  const widths = await link.evaluateHandle((element) => {
    const seen: number[] = [];
    const look = () => {
      const { left, width } = element.getBoundingClientRect();
      const { right } = element.querySelector(".fill")!.getBoundingClientRect();
      const filled = Math.round(((right - left) / width) * 100) / 100;
      if (seen[seen.length - 1] !== filled) seen.push(filled);
      requestAnimationFrame(look);
    };
    look();
    return seen;
  });
  await link.tap();
  await expect.poll(() => widths.jsonValue()).toEqual([0, 1, 0]);
  await context.close();
});
