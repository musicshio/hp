"use client";

import { useState } from "react";
import { Box } from "@mui/material";
import Slide from "@/app/(main)/about/_components/slide";
import TechStack from "./tech-stack";
import OwnCode, { OwnSource } from "./own-code";

const links = [
  { name: "GitHub", href: "https://github.com/musicshio" },
  { name: "Zenn", href: "https://zenn.dev/music_shio" },
];

export default function WebEngineer({ source }: { source: OwnSource }) {
  const [pointed, setPointed] = useState<string | null>(null);

  return (
    <Slide title="Engineering" pointed={pointed} links={links}>
      <Box display="flex" height="100%" gap={{ xs: 2, sm: 4 }}>
        <OwnCode source={source} pointed={pointed} />
        <TechStack pointed={pointed} onPoint={setPointed} />
      </Box>
    </Slide>
  );
}
