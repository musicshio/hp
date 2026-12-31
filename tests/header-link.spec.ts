import { devices, expect, test, type Locator } from "@playwright/test";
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

const recordFill = (link: Locator) =>
  link.evaluateHandle((element) => {
    const seen: { filled: number; path: string }[] = [];
    const look = () => {
      const { left, width } = element.getBoundingClientRect();
      const { right } = element.querySelector(".fill")!.getBoundingClientRect();
      seen.push({ filled: (right - left) / width, path: location.pathname });
      requestAnimationFrame(look);
    };
    look();
    return seen;
  });

const touchScreen = { ...devices["Pixel 7"], reducedMotion: "no-preference" } as const;

test("タッチ端末で離した直後にもう一度プレスが届いても、背景が戻らずに引く", async ({
  browser,
}) => {
  const context = await browser.newContext(touchScreen);
  const page = await context.newPage();
  // 霧の描画が重いとコマが粗くなり、戻る動きを見落とす
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await open(page, "/about");
  const link = page.getByRole("banner").getByRole("link", { name: "About", exact: true });
  const { x, y, width, height } = (await link.boundingBox())!;
  const record = await recordFill(link);
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForTimeout(50);
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForTimeout(1000);

  const seen = (await record.jsonValue()).map(({ filled }) => filled);
  const drawn = seen.slice(seen.findIndex((filled) => filled > 0.99));
  expect(drawn[drawn.length - 1]).toBeCloseTo(0);
  expect(drawn.some((filled) => filled > 0.01 && filled < 0.99)).toBe(true);
  expect(drawn).toEqual([...drawn].sort((a, b) => b - a));
  await context.close();
});

test("ページを移動するとき、次のページに切り替わるまで背景を引かない", async ({ browser }) => {
  const context = await browser.newContext(touchScreen);
  const page = await context.newPage();
  await open(page, "/");
  const link = page.getByRole("banner").getByRole("link", { name: "About", exact: true });
  const record = await recordFill(link);
  await link.tap();
  await expect(page).toHaveURL(/\/about$/);
  await expect
    .poll(async () => {
      const seen = await record.jsonValue();
      return seen[seen.length - 1].filled;
    })
    .toBeCloseTo(0);

  const seen = await record.jsonValue();
  const drawn = seen.slice(seen.findIndex(({ filled }) => filled > 0.99));
  const before = drawn.filter(({ path }) => path === "/").map(({ filled }) => filled);
  expect(Math.min(...before)).toBeGreaterThan(0.99);
  await context.close();
});
