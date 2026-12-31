import { expect, test, type Page } from "@playwright/test";
import { open } from "./a11y/site";

const isChanging = () => "modeChange" in document.documentElement.dataset;

/** 重ねる幕はすぐ消えるので、押したあとに探すと遅い環境では間に合わない。押す前から見張る */
const watchVeil = (page: Page) =>
  page.evaluateHandle(() => {
    const record = { seen: false };
    const observer = new MutationObserver(() => {
      const veil = document.querySelector(".mode-veil");
      if (!veil?.checkVisibility()) return;
      record.seen = true;
      observer.disconnect();
    });
    observer.observe(document.body, { childList: true });
    return record;
  });

test.describe("動きあり", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  for (const path of ["/", "/instances", "/about"]) {
    test(`白黒が反転してモードが切り替わる ${path}`, async ({ page }) => {
      await open(page, path);
      for (const [label, dark] of [
        ["ダークモードに切り替え", true],
        ["ライトモードに切り替え", false],
      ] as const) {
        const veiled = await watchVeil(page);
        await page.getByRole("button", { name: label }).click();
        await expect.poll(() => veiled.evaluate(({ seen }) => seen)).toBe(true);
        await expect.poll(() => page.evaluate(isChanging)).toBe(false);
        await expect(page.locator("html")).toHaveClass(dark ? /dark/ : /light/);
        await expect(page.locator("body")).toHaveCSS(
          "background-color",
          dark ? "rgb(0, 0, 0)" : "rgb(255, 255, 255)",
        );
      }
    });
  }

  test("入れ替わる瞬間にヘッダーの文字が消えない", async ({ page }) => {
    await open(page, "/instances");
    const colors = await page.evaluate(async () => {
      const root = document.documentElement;
      document.querySelector<HTMLElement>('button[aria-label="ダークモードに切り替え"]')!.click();
      while (!root.classList.contains("dark")) await new Promise(requestAnimationFrame);
      return Array.from(
        document.querySelectorAll("header nav a"),
        (a) => getComputedStyle(a).color,
      );
    });
    expect(colors).toEqual(["rgb(255, 255, 255)", "rgb(255, 255, 255)"]);
  });

  test("切り替えの途中でもう一度押すと元のモードに戻る", async ({ page }) => {
    await open(page, "/");
    const toggle = page.getByRole("button", { name: /モードに切り替え/ });
    await toggle.click();
    await expect(page.locator(".mode-veil")).toBeVisible();
    await toggle.click();
    await expect.poll(() => page.evaluate(isChanging)).toBe(false);
    await expect(page.locator("html")).toHaveClass(/light/);
  });
});

test("動きを減らす設定でモードがすぐ切り替わる", async ({ page }) => {
  await open(page, "/");
  const changed = await page.evaluate(async () => {
    document.querySelector<HTMLElement>('button[aria-label="ダークモードに切り替え"]')!.click();
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    return {
      background: getComputedStyle(document.body).backgroundColor,
      changing: "modeChange" in document.documentElement.dataset,
    };
  });
  expect(changed).toEqual({ background: "rgb(0, 0, 0)", changing: false });
});
