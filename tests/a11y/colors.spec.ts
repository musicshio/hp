import { expect, test } from "@playwright/test";
import { palette } from "@/lib/design-tokens";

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

for (const [mode, { foreground, background }] of Object.entries(palette)) {
  test(`文字が読めるコントラストがある ${mode}`, () => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
  });
}
