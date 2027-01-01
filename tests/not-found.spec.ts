import { expect, test } from "@playwright/test";
import { open } from "./a11y/site";

for (const path of ["/missing", "/missing/deep", "/instances/missing", "/about/missing"]) {
  test(`無い URL は 404 を返し、ヘッダーから戻れる ${path}`, async ({ page, request }) => {
    expect((await request.get(path)).status()).toBe(404);
    await open(page, path);
    await expect(page).toHaveTitle("404 | music_shio");
    await expect(page.getByRole("heading", { level: 1, name: "404" })).toBeVisible();
    await page.getByRole("link", { name: "Instances" }).click();
    await expect(page).toHaveURL("/instances");
    await expect(page.getByRole("heading", { level: 1, name: "Instances" })).toBeVisible();
  });
}
