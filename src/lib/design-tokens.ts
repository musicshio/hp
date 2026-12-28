/**
 * 色の定義。昼（白）と夜（黒）で同じ役割の色を一つずつ持つ。
 * MUI のテーマ（src/theme.ts）とデザインページ（/design）はここを参照する。
 * Tailwind / shadcn 用の CSS 変数は src/app/globals.css の :root と .dark に同じ値を書いているので、
 * 変えるときは両方を揃える。
 */

export type ColorToken = {
  /** CSS 変数名（globals.css） */
  variable: string;
  name: string;
  day: string;
  night: string;
};

export const colorTokens: ColorToken[] = [
  {
    variable: "--background",
    name: "Background",
    day: "#FAFAFA",
    night: "#050505",
  },
  {
    variable: "--foreground",
    name: "Foreground",
    day: "#0A0A0A",
    night: "#F5F5F5",
  },
  {
    variable: "--card",
    name: "Card",
    day: "#FFFFFF",
    night: "#121212",
  },
  {
    variable: "--muted",
    name: "Muted",
    day: "#EBEBEB",
    night: "#1E1E1E",
  },
  {
    variable: "--muted-foreground",
    name: "Muted foreground",
    day: "#666666",
    night: "#999999",
  },
  {
    variable: "--vermilion",
    name: "Vermilion",
    day: "#D23C28",
    night: "#E5533C",
  },
];

const token = (variable: string) => {
  const found = colorTokens.find((t) => t.variable === variable);
  if (!found) throw new Error(`unknown color token: ${variable}`);
  return found;
};

export const palette = {
  background: token("--background"),
  foreground: token("--foreground"),
  card: token("--card"),
  muted: token("--muted"),
  mutedForeground: token("--muted-foreground"),
  vermilion: token("--vermilion"),
};

/** #RRGGBB を rgba() に変換する */
export function withAlpha(hex: string, alpha: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}
