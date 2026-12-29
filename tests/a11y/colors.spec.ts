import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { colorTokens, palette } from "@/lib/design-tokens";

const css = readFileSync("src/app/globals.css", "utf8");
const themes = { day: ":root", night: ".dark" } as const;

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: string, b: string) => {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
};

const texts = ["foreground", "mutedForeground", "vermilion"] as const;
const grounds = ["background", "card"] as const;

for (const [theme, selector] of Object.entries(themes) as [keyof typeof themes, string][]) {
  test(`色の定義が globals.css と揃っている ${theme}`, () => {
    const block = css.split(`\n${selector} {`)[1].split("\n}")[0];
    for (const { variable, [theme]: value } of colorTokens) {
      const written = block.match(new RegExp(`\\s${variable}:\\s*([^;]+);`))?.[1];
      expect.soft(written?.toLowerCase(), variable).toBe(value.toLowerCase());
    }
  });

  for (const text of texts) {
    for (const ground of grounds) {
      test(`文字が読めるコントラストがある ${text} / ${ground} ${theme}`, () => {
        expect(contrast(palette[text][theme], palette[ground][theme])).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
}
