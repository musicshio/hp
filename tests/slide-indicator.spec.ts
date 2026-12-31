import { expect, test, type Page } from "@playwright/test";
import { slideDragSeconds } from "@/lib/design-tokens";
import { open } from "./a11y/site";

const nav = (page: Page) => page.getByRole("navigation", { name: "スライド" });
const markerRow = (page: Page) =>
  nav(page).evaluate((node) => {
    const { top, height } = node.querySelector("[data-marker]")!.getBoundingClientRect();
    return (top - node.getBoundingClientRect().top) / height;
  });

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test.describe(reducedMotion, () => {
    test.use({ contextOptions: { reducedMotion } });

    test("大きいドットが選んだスライドまで移動する", async ({ page }) => {
      await open(page, "/about");
      await nav(page).getByRole("button", { name: "Music" }).click();
      await expect(page).toHaveURL(/\/about\/music$/);
      await expect.poll(() => markerRow(page)).toBeCloseTo(3, 1);
    });

    test("マウスで列の外まで引いても、離すと列に戻る", async ({ page }) => {
      await open(page, "/about");
      const { x, y, width, height } = (await nav(page).boundingBox())!;
      const pull = () =>
        nav(page).evaluate(
          (node) =>
            node.querySelector("[data-marker]")!.getBoundingClientRect().left -
            node.getBoundingClientRect().left,
        );
      await page.mouse.move(x + width / 2, y + height * 0.1);
      await page.mouse.down();
      await page.mouse.move(x - 200, y + height + 100, { steps: 12 });
      await expect.poll(pull).toBeLessThan(-8);
      expect(await pull()).toBeGreaterThan(-12);
      await page.mouse.up();
      await expect(page).toHaveURL(/\/about\/design$/);
      await expect.poll(pull).toBeCloseTo(0, 1);
      await expect.poll(() => markerRow(page)).toBeCloseTo(4, 1);
    });

    test.describe("SP", () => {
      test.use({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });

      test("本文のスワイプに大きいドットが付いていく", async ({ page }) => {
        await open(page, "/about");
        const client = await page.context().newCDPSession(page);
        const touch = (type: "touchStart" | "touchMove", y: number) =>
          client.send("Input.dispatchTouchEvent", { type, touchPoints: [{ x: 150, y }] });
        await touch("touchStart", 600);
        for (let y = 580; y >= 80; y -= 20) await touch("touchMove", y);
        const row = await markerRow(page);
        expect(row).toBeGreaterThan(0.5);
        expect(row).toBeLessThan(0.8);
        await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        await expect(page).toHaveURL(/\/about\/thoughts$/);
        await expect.poll(() => markerRow(page)).toBeCloseTo(1, 1);
      });

      test("ドットの列をドラッグしてスライドを切り替える", async ({ page }) => {
        await open(page, "/about");
        const { x, y, width, height } = (await nav(page).boundingBox())!;
        const row = height / 5;
        const client = await page.context().newCDPSession(page);
        const touch = (type: "touchStart" | "touchMove", at: number) =>
          client.send("Input.dispatchTouchEvent", {
            type,
            touchPoints: [{ x: x + width / 2, y: y + row * (at + 0.5) }],
          });
        const current = nav(page).locator("[aria-current]");

        await touch("touchStart", 0);
        for (let at = 0.25; at <= 3.25; at += 0.25) await touch("touchMove", at);
        await expect(current).toHaveAccessibleName("Music");
        await expect.poll(() => markerRow(page)).toBeCloseTo(3.25, 1);
        await expect(nav(page).getByText("Music")).toBeVisible();

        for (let at = 3; at >= 1.75; at -= 0.25) await touch("touchMove", at);
        await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        await expect(current).toHaveAccessibleName("Engineering");
        await expect(page).toHaveURL(/\/about\/engineering$/);
        await expect.poll(() => markerRow(page)).toBeCloseTo(2, 1);
        await expect(nav(page).getByText("Engineering")).toBeHidden();
        const slide = () =>
          nav(page).evaluate(({ parentElement: at }) => at!.scrollTop / at!.clientHeight);
        await expect.poll(slide).toBeCloseTo(2, 2);

        await nav(page).getByRole("button", { name: "Design" }).tap();
        await expect(page).toHaveURL(/\/about\/design$/);
        await expect.poll(() => markerRow(page)).toBeCloseTo(4, 1);
      });
    });
  });
}

test.describe("動きあり", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("一気にドラッグしても、スライドを1つずつ同じ重さで進む", async ({ page }) => {
    await open(page, "/about");
    const { x, y, width, height } = (await nav(page).boundingBox())!;
    // aria-current は、描画が遅れると React が更新をまとめて途中を飛ばすので、スクロール位置で数える
    await nav(page).evaluate(({ parentElement }) => {
      const container = parentElement!;
      const passed: { slide: number; time: number }[] = [];
      Object.assign(window, { passed });
      const watch = () => {
        const slide = Math.round(container.scrollTop / container.clientHeight);
        if (passed.at(-1)?.slide !== slide) passed.push({ slide, time: performance.now() });
        requestAnimationFrame(watch);
      };
      watch();
    });
    await page.mouse.move(x + width / 2, y + height * 0.1);
    await page.mouse.down();
    await page.mouse.move(x + width / 2, y + height * 0.9);
    await page.mouse.up();
    await expect(page).toHaveURL(/\/about\/design$/);
    await expect.poll(() => markerRow(page)).toBeCloseTo(4, 1);

    const passed = await page.evaluate(
      () => (window as unknown as { passed: { slide: number; time: number }[] }).passed,
    );
    expect(passed.map(({ slide }) => slide)).toEqual([0, 1, 2, 3, 4]);
    expect(passed[4].time - passed[1].time).toBeGreaterThan(slideDragSeconds * 3 * 900);
  });
});
