"use client";
import { createTheme } from "@mui/material/styles";
import { palette, type Mode } from "@/lib/design-tokens";

const scheme = ({ foreground, background, muted, border }: (typeof palette)[Mode]) => ({
  palette: {
    primary: { main: foreground, contrastText: background },
    secondary: { main: foreground, contrastText: background },
    background: { default: background, paper: background },
    text: { primary: foreground, secondary: muted, disabled: muted },
    divider: border,
  },
});

const theme = createTheme({
  colorSchemes: {
    light: scheme(palette.light),
    dark: scheme(palette.dark),
  },
  typography: {
    fontFamily: "var(--font-base)",
  },
  cssVariables: {
    colorSchemeSelector: "class",
  },
});

export default theme;
