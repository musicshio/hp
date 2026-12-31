import type { ReactNode } from "react";
import { Box, type BoxProps } from "@mui/material";
import { antique } from "@/lib/fonts";

type VerticalCopyProps = Pick<
  BoxProps,
  "top" | "bottom" | "left" | "right" | "maxHeight" | "fontSize"
> & { children: ReactNode };

export default function VerticalCopy({
  top = { xs: "20vh", sm: "14vh" },
  bottom,
  left,
  right,
  maxHeight = { xs: "80vh", sm: "86vh" },
  fontSize = { xs: "max(2.4vh, 1rem)", sm: "max(2.75vh, 1.1rem)" },
  children,
}: VerticalCopyProps) {
  return (
    <Box
      component="p"
      sx={{
        position: "absolute",
        top,
        bottom,
        left,
        right,
        writingMode: "vertical-rl",
        fontFamily: antique.style.fontFamily,
        fontSize,
        lineHeight: 1.6,
        mx: "-0.3em",
        letterSpacing: "0.06em",
        maxHeight,
      }}
    >
      {children}
    </Box>
  );
}
