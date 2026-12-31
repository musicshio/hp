import { expect, test } from "@playwright/test";
import { open } from "./a11y/site";

const isChanging = () => "modeChange" in document.documentElement.dataset;

test.describe("動きあり", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  for (const path of ["/", "/instances", "/about"]) {
    test(`断面が画面を覆ってモードが切り替わる ${path}`, async ({ page }) => {
      await open(page, path);
      for (const [label, dark] of [
        ["ダークモードに切り替え", true],
        ["ライトモードに切り替え", false],
      ] as const) {
        await page.getByRole("button", { name: label }).click();
        await page.waitForFunction(() =>
          document
            .getAnimations()
            .some((a) => a instanceof CSSAnimation && a.animationName === "section-cover"),
        );
        await expect.poll(() => page.evaluate(isChanging)).toBe(false);
        await expect(page.locator("html")).toHaveClass(dark ? /dark/ : /light/);
        await expect(page.locator("body")).toHaveCSS(
          "background-color",
          dark ? "rgb(0, 0, 0)" : "rgb(255, 255, 255)",
        );
      }
    });
  }

  test("切り替えの途中でもう一度押すと元のモードに戻る", async ({ page }) => {
    await open(page, "/");
    const toggle = page.getByRole("button", { name: /モードに切り替え/ });
    await toggle.click();
    await page.waitForTimeout(300);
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
