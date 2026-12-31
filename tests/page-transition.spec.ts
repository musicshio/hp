import { expect, test } from "@playwright/test";
import { open } from "./a11y/site";

test.use({ contextOptions: { reducedMotion: "no-preference" } });

test("ページの切り替え中にヘッダーの別のリンクを押すと、終わりを待たずに移動する", async ({
  page,
}) => {
  await open(page, "/");
  await page.addStyleTag({
    content: "::view-transition-old(*) { animation-duration: 60s !important; }",
  });
  const header = page.getByRole("banner");
  const next = (await header.getByRole("link", { name: "Instances", exact: true }).boundingBox())!;

  await header.getByRole("link", { name: "About", exact: true }).click();
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .some(
        ({ effect, currentTime }) =>
          effect instanceof KeyframeEffect &&
          effect.pseudoElement?.startsWith("::view-transition") &&
          Number(currentTime) > 300,
      ),
  );
  await page.mouse.click(next.x + next.width / 2, next.y + next.height / 2);
  await expect(page).toHaveURL(/\/instances$/, { timeout: 10_000 });
});
