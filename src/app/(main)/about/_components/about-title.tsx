import type { RefObject } from "react";
import { usePathname } from "next/navigation";
import { Box } from "@mui/material";
import Offset from "./Offset";
import TitleLinks from "./title-links";
import Heading from "@/app/(main)/_components/heading";

const links = [{ name: "X", href: "https://x.com/music_shio" }];

type AboutTitleProps = {
  ref: RefObject<HTMLDivElement | null>;
  initiallyShown: boolean;
};

export default function AboutTitle({ ref, initiallyShown }: AboutTitleProps) {
  const isCurrent = usePathname() === "/about";

  return (
    <Box
      ref={ref}
      sx={{
        position: "absolute",
        top: 0,
        left: 0,
        zIndex: 1,
        width: "100%",
        pointerEvents: "none",
        transform: initiallyShown ? "none" : "translateY(-100dvh)",
      }}
    >
      <Offset />
      <Heading text="About" current={isCurrent} aside={<TitleLinks links={links} />} />
    </Box>
  );
}
