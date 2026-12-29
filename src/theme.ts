"use client";
import { createTheme } from "@mui/material/styles";
import { palette, withAlpha } from "@/lib/design-tokens";

// 昼: 白地に黒。夜: 黒地に白。色みは持たせない。差し色は朱のみ。
// 値は src/lib/design-tokens.ts で定義している。
const scheme = (mode: "day" | "night") => ({
  palette: {
    primary: { main: palette.foreground[mode], contrastText: palette.background[mode] },
    secondary: { main: palette.vermilion[mode], contrastText: palette.background[mode] },
    background: { default: palette.background[mode], paper: palette.card[mode] },
    text: {
      primary: palette.foreground[mode],
      secondary: withAlpha(palette.foreground[mode], 0.62),
      disabled: withAlpha(palette.foreground[mode], mode === "day" ? 0.48 : 0.5),
    },
    divider: withAlpha(palette.foreground[mode], mode === "day" ? 0.14 : 0.12),
  },
});

const theme = createTheme({
  colorSchemes: {
    light: scheme("day"),
    dark: scheme("night"),
  },
  typography: {
    fontFamily: "var(--font-base)",
  },
  cssVariables: {
    colorSchemeSelector: "class",
  },
});

export default theme;
