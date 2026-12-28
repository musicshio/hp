"use client";

import { usePathname } from "next/navigation";
import { Box } from "@mui/material";
import Offset from "./Offset";
import TitleLinks from "./title-links";
import Heading from "@/app/(main)/_components/heading";

const links = [
  { name: "X", href: "https://x.com/music_shio" },
  { name: "Instagram", href: "https://www.instagram.com/music_shio" },
  { name: "Facebook", href: "https://www.facebook.com/musicshio" },
];

export default function AboutTitle() {
  const isCurrent = usePathname() === "/about";

  return (
    <Box
      sx={{
        position: "absolute",
        top: 0,
        left: 0,
        zIndex: 1,
        width: "100%",
        pointerEvents: "none",
      }}
    >
      <Offset />
      <Heading text="About" current={isCurrent} aside={<TitleLinks links={links} />} />
    </Box>
  );
}
