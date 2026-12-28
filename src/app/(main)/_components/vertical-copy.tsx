import type { ReactNode } from "react";
import { Box, type BoxProps } from "@mui/material";
import { antique } from "@/lib/fonts";

type VerticalCopyProps = Pick<BoxProps, "left" | "right" | "fontSize"> & { children: ReactNode };

export default function VerticalCopy({
  left,
  right,
  fontSize = { xs: "2.4vh", sm: "2.75vh" },
  children,
}: VerticalCopyProps) {
  return (
    <Box
      component="p"
      sx={{
        position: "absolute",
        top: { xs: "20vh", sm: "14vh" },
        left,
        right,
        writingMode: "vertical-rl",
        fontFamily: antique.style.fontFamily,
        fontSize,
        lineHeight: 1,
        letterSpacing: "0.06em",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </Box>
  );
}
