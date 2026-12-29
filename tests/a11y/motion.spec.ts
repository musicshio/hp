import { expect, test } from "@playwright/test";
import { open, paths } from "./site";

for (const path of paths) {
  test(`動きを減らす設定で入場の動きがない ${path}`, async ({ page }) => {
    await page.addInitScript(() => {
      const started: string[] = [];
      Object.assign(window, { started });
      document.addEventListener("animationstart", (e) => started.push(e.animationName), true);
    });
    await open(page, path);
    expect(await page.evaluate(() => (window as unknown as { started: string[] }).started)).toEqual(
      [],
    );
  });
}

test("動きを減らす設定でページの切り替えに動きがない", async ({ page }) => {
  await open(page, "/");
  await page.evaluate(() => {
    const moving = new Set<string>();
    Object.assign(window, { moving });
    const watch = () => {
      document.getAnimations().forEach(({ effect }) => {
        const pseudo = effect instanceof KeyframeEffect && effect.pseudoElement;
        const lasts = Number(effect?.getComputedTiming().duration) > 0;
        if (pseudo && lasts && pseudo.startsWith("::view-transition")) moving.add(pseudo);
      });
      requestAnimationFrame(watch);
    };
    watch();
  });
  const header = page.getByRole("banner");
  for (const name of ["Instances", "About"]) {
    await header.getByRole("link", { name, exact: true }).click();
    await page.waitForURL(`**/${name.toLowerCase()}`);
    await page.waitForTimeout(800);
  }
  expect(
    await page.evaluate(() => Array.from((window as unknown as { moving: Set<string> }).moving)),
  ).toEqual([]);
});

test("動きを減らす設定でスライドがすぐ切り替わる", async ({ page }) => {
  await open(page, "/about");
  const positions = await page.evaluate(async () => {
    const button = document.querySelector<HTMLElement>('button[aria-label="Design"]')!;
    const container = button.parentElement!.parentElement!;
    const seen = new Set([container.scrollTop]);
    button.click();
    const until = performance.now() + 1000;
    while (performance.now() < until) {
      await new Promise((done) => requestAnimationFrame(done));
      seen.add(container.scrollTop);
    }
    return Array.from(seen);
  });
  expect(positions).toEqual([0, 4 * 800]);
});

test("動きを減らす設定で背景の霧が止まる", async ({ page }) => {
  await open(page, "/");
  await expect(page.locator("canvas")).toBeVisible();
  const before = await page.screenshot({ animations: "allow" });
  await page.waitForTimeout(1500);
  expect((await page.screenshot({ animations: "allow" })).equals(before)).toBe(true);
});
