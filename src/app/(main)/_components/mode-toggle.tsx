"use client";

import { IconButton } from "@mui/material";
import { useColorScheme } from "@mui/material/styles";
import { Brightness1, Brightness2 } from "@mui/icons-material";
import { writeOverride } from "@/lib/day-night";
import { grows, sinks } from "@/lib/feedback";

const ICON_SIZE = { xs: 24, sm: 20 };
const BUTTON_SIZE = { xs: 44, sm: 30 };
const BUTTON_INSET = { xs: "-12px", sm: "-6.7px" };
const MOON_SHIFT = "translateX(8.5%)";

export default function ModeToggle() {
  const { mode, setMode, systemMode } = useColorScheme();

  const toggle = () => {
    const current = mode === "system" ? systemMode : mode;
    const next = current === "dark" ? "light" : "dark";
    writeOverride(next, new Date());
    setMode(next);
  };

  return (
    <IconButton
      onClick={toggle}
      aria-label={mode === "dark" ? "ライトモードに切り替え" : "ダークモードに切り替え"}
      color="inherit"
      disableRipple
      sx={{
        width: BUTTON_SIZE,
        height: BUTTON_SIZE,
        p: 0,
        mr: BUTTON_INSET,
        "&:hover": { backgroundColor: "transparent" },
        "& > svg": { animation: "page-in var(--motion-icon-change)" },
        ...grows(1.15),
        ...sinks(),
      }}
    >
      {mode === "dark" ? (
        <Brightness2
          data-specimen="Brightness2"
          sx={{ fontSize: ICON_SIZE, transform: MOON_SHIFT }}
        />
      ) : (
        <Brightness1 data-specimen="Brightness1" sx={{ fontSize: ICON_SIZE }} />
      )}
    </IconButton>
  );
}
