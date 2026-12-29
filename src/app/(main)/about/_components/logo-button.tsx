import type { IconType } from "react-icons";
import { Box } from "@mui/material";
import { grows, sinks } from "@/lib/feedback";

export type Logo = [name: string, Icon: IconType];

export const logoCell = { xs: "min(6.2vh, 14vw)", sm: "min(6.6vh, 64px)" };

export type LogoButtonProps = {
  logo: Logo;
  pointed: boolean;
  onPoint: (name: string | null) => void;
};

export default function LogoButton({ logo: [name, Icon], pointed, onPoint }: LogoButtonProps) {
  return (
    <Box
      component="button"
      type="button"
      aria-label={name}
      data-pointed={pointed}
      onPointerEnter={() => onPoint(name)}
      onClick={() => onPoint(name)}
      onFocus={() => onPoint(name)}
      onBlur={() => onPoint(null)}
      sx={{
        width: "var(--cell)",
        height: "var(--cell)",
        display: "grid",
        placeItems: "center",
        fontSize: "calc(var(--cell) * 0.62)",
        ...grows(1.1),
        ...sinks(0.85),
      }}
    >
      <Icon aria-hidden />
    </Box>
  );
}
