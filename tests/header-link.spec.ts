import { expect, test } from "@playwright/test";
import { open } from "./a11y/site";

test("現在のページのリンクは、押している間だけ反応して移動しない", async ({ page }) => {
  await open(page, "/about");
  const link = page.getByRole("banner").getByRole("link", { name: "About", exact: true });
  const look = () =>
    link.evaluate((element) => ({
      filled: parseFloat(getComputedStyle(element, "::before").width) > 0,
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
