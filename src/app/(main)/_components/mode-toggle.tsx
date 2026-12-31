"use client";

import { useId } from "react";
import { flushSync } from "react-dom";
import { IconButton, SvgIcon } from "@mui/material";
import { useColorScheme } from "@mui/material/styles";
import { writeOverride } from "@/lib/day-night";
import { grows, sinks } from "@/lib/feedback";
import { changeMode, headingMode } from "@/lib/mode-change";

const ICON_SIZE = { xs: 24, sm: 20 };
const BUTTON_SIZE = { xs: 44, sm: 30 };
const BUTTON_INSET = { xs: "-12px", sm: "-6.7px" };

export default function ModeToggle() {
  const { mode, setMode, systemMode } = useColorScheme();
  const maskId = useId();

  const toggle = () => {
    const current = headingMode() ?? (mode === "system" ? systemMode : mode);
    const next = current === "dark" ? "light" : "dark";
    writeOverride(next, new Date());
    changeMode(next, (settled) => flushSync(() => setMode(settled)));
  };

  return (
    <IconButton
      onClick={toggle}
      data-mode-toggle
      aria-label={mode === "dark" ? "ライトモードに切り替え" : "ダークモードに切り替え"}
      color="inherit"
      disableRipple
      sx={{
        width: BUTTON_SIZE,
        height: BUTTON_SIZE,
        p: 0,
        mr: BUTTON_INSET,
        "&:hover": { backgroundColor: "transparent" },
        ...grows(1.15),
        ...sinks(),
      }}
    >
      <SvgIcon
        data-specimen={mode === "dark" ? "Brightness2" : "Brightness1"}
        sx={{ fontSize: ICON_SIZE }}
      >
        <mask id={maskId}>
          <rect width="24" height="24" fill="#fff" />
          <circle className="moon-shade" cx="2" cy="12" r="10" fill="#000" />
        </mask>
        <circle cx="12" cy="12" r="10" mask={`url(#${maskId})`} />
      </SvgIcon>
    </IconButton>
  );
}
