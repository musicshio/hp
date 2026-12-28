"use client";

import { IconButton } from "@mui/material";
import { useColorScheme } from "@mui/material/styles";
import { Brightness1, Brightness2 } from "@mui/icons-material";
import { writeOverride } from "@/lib/day-night";

const BUTTON_INSET = 6.7;
const MOON_INSET = 1.7;

export default function ModeToggle() {
  const { mode, setMode, systemMode } = useColorScheme();

  const toggle = () => {
    const current = mode === "system" ? systemMode : mode;
    const next = current === "dark" ? "light" : "dark";
    writeOverride(next, new Date());
    setMode(next);
  };

  return (
    <IconButton onClick={toggle} color="inherit" size="small" sx={{ mr: `${-BUTTON_INSET}px` }}>
      {mode === "dark" ? (
        <Brightness2
          data-specimen="Brightness2"
          fontSize="small"
          sx={{ transform: `translateX(${MOON_INSET}px)` }}
        />
      ) : (
        <Brightness1 data-specimen="Brightness1" fontSize="small" />
      )}
    </IconButton>
  );
}
