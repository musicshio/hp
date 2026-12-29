import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { hideCanvas, modes, open, paths } from "./site";

const screens = {
  PC: { viewport: { width: 1280, height: 800 } },
  SP: { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true },
};

const decorativeCode = "[aria-hidden=true] > pre";

for (const [screen, use] of Object.entries(screens)) {
  test.describe(screen, () => {
    test.use(use);
    for (const mode of modes) {
      for (const path of paths) {
        test(`axe の違反がない ${path} ${mode}`, async ({ page }) => {
          await open(page, path, mode);
          await hideCanvas(page);
          const { violations } = await new AxeBuilder({ page }).exclude(decorativeCode).analyze();
          const found = violations.map(
            ({ id, help, nodes }) =>
              `${id}: ${help}\n${nodes.map(({ target }) => `  ${target.join(" ")}`).join("\n")}`,
          );
          expect(found.join("\n\n")).toBe("");
        });
      }
    }
  });
}
