"use client";

import { useState } from "react";
import { Box } from "@mui/material";
import Slide from "@/app/(main)/about/_components/slide";
import TechStack from "./tech-stack";
import OwnCode, { OwnSource } from "./own-code";
import Grass, { useContributions } from "./grass";

const links = [
  { name: "GitHub", href: "https://github.com/musicshio" },
  { name: "Zenn", href: "https://zenn.dev/music_shio" },
];

export default function WebEngineer({ source }: { source: OwnSource }) {
  const [pointed, setPointed] = useState<string | null>(null);
  const contributions = useContributions();
  const grown = pointed === "GitHub" && contributions;

  return (
    <Slide title={pointed ?? "Engineering"} links={links}>
      <Box display="flex" height="100%" gap={{ xs: 2, sm: 4 }}>
        <Box position="relative" flex={1} minWidth={0}>
          <Box
            height="100%"
            sx={{ opacity: grown ? 0 : 1, transition: grown ? "none" : "opacity 0.3s" }}
          >
            <OwnCode source={source} pointed={pointed} />
          </Box>
          {grown && <Grass contributions={grown} />}
        </Box>
        <TechStack onPoint={setPointed} />
      </Box>
    </Slide>
  );
}
