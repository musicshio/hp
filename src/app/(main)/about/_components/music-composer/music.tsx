"use client";

import { useState } from "react";
import { Box, ButtonBase, Stack } from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import StopIcon from "@mui/icons-material/Stop";
import { sideLine } from "@/app/(main)/_components/vertical-titles";
import Slide from "@/app/(main)/about/_components/slide";
import { antique } from "@/lib/fonts";
import { tapArea } from "@/lib/tap-area";

const links = [
  { name: "YouTube", href: "https://www.youtube.com/@music_shio" },
  { name: "SoundCloud", href: "https://soundcloud.com/music_shio" },
  {
    name: "A cappella",
    href: "https://www.youtube.com/playlist?list=PLAv_m2Lpx_eD9bQAmHfKX-zlA4m6yxZzL",
  },
];

type Track = { name: string; year: number; credit?: string } & (
  | { youtube: string }
  | { soundcloud: string }
);

const tracks: Track[] = [
  { name: "Plazma", year: 2025, credit: "米津玄師 cover", youtube: "IDscXo5fxcI" },
  { name: "はいよろこんで", year: 2024, credit: "こっちのけんと remix", youtube: "KEUbxZqZWMQ" },
  { name: "YOU MUST STOP THEM", year: 2024, youtube: "V9szL4UqO7o" },
  { name: "ヒトと人間", year: 2023, youtube: "jE6Blb8wf5U" },
  {
    name: "勘冴えて悔しいわ",
    year: 2020,
    credit: "ずっと真夜中でいいのに。 cover",
    youtube: "eQ_S0V7cmD4",
  },
  {
    name: "ϟρόνοστάσις -GABBA vs. Speedcore mix-",
    year: 2017,
    credit: "東方アレンジ",
    soundcloud: "gabba-vs-speedcore-mix",
  },
  {
    name: "愛情表現 ist yoi is yoikototoieru mais それ es やりすぎ wa 人間的にyokunaitoieru わかる",
    year: 2015,
    soundcloud: "yandere-extratone",
  },
];

export default function Music() {
  const [playing, setPlaying] = useState<Track | null>(null);

  return (
    <Slide title="Music" links={links}>
      <Stack
        height={"100%"}
        direction={{ xs: "column", sm: "row-reverse" }}
        justifyContent={"space-between"}
        gap={{ xs: 3, sm: 6 }}
      >
        <Stack
          component="ul"
          direction={"row-reverse"}
          justifyContent={{ xs: "space-between", sm: "flex-start" }}
          sx={{ m: 0, p: 0, listStyle: "none", flexShrink: 0, columnGap: { xs: 0, sm: "2.2vw" } }}
        >
          {tracks.map((track) => {
            const isPlaying = playing === track;
            const Icon = isPlaying ? StopIcon : PlayArrowIcon;
            return (
              <li key={track.name}>
                <ButtonBase
                  disableRipple
                  aria-pressed={isPlaying}
                  onClick={() => setPlaying(isPlaying ? null : track)}
                  sx={{
                    ...tapArea("-12px -8px"),
                    writingMode: "vertical-rl",
                    justifyContent: "flex-start",
                    alignItems: "flex-start",
                    textAlign: "start",
                    gap: "0.5em",
                    fontFamily: `var(--font-latin), ${antique.style.fontFamily}`,
                    fontSize: { xs: "1.9vh", sm: "2.9vh" },
                    lineHeight: 1.6,
                    maxHeight: { xs: "46dvh", sm: "calc(100dvh - 250px)" },
                    "& .title": sideLine,
                    "&[aria-pressed=true] .title, &:focus-visible .title": {
                      backgroundSize: "2px 100%",
                    },
                    "@media (hover: hover)": {
                      "&:hover .title": { backgroundSize: "2px 100%" },
                    },
                    "@media (hover: none)": {
                      "&[aria-pressed=true] .title": { backgroundSize: "1px 100%" },
                    },
                  }}
                >
                  <Icon aria-hidden sx={{ fontSize: "0.9em", width: "calc(1.6em / 0.9)" }} />
                  <span>
                    <span className="title">{track.name}</span>
                    <Box
                      component="span"
                      sx={{ fontSize: "0.5em", mt: "1em", whiteSpace: "nowrap" }}
                    >
                      {track.credit && `${track.credit} `}
                      {track.year}
                    </Box>
                  </span>
                </ButtonBase>
              </li>
            );
          })}
        </Stack>
        <Box flex={1} minWidth={0} display={"flex"} alignItems={"flex-end"}>
          {playing && <Player key={playing.name} track={playing} />}
        </Box>
      </Stack>
    </Slide>
  );
}

function Player({ track }: { track: Track }) {
  const isYoutube = "youtube" in track;
  const src = isYoutube
    ? `https://www.youtube.com/embed/${track.youtube}?autoplay=1`
    : `https://w.soundcloud.com/player/?url=${encodeURIComponent(
        `https://soundcloud.com/music_shio/${track.soundcloud}`,
      )}&auto_play=true&color=%23000000&hide_related=true&show_comments=false`;

  return (
    <Box
      component="iframe"
      src={src}
      title={track.name}
      allow="autoplay; encrypted-media; picture-in-picture"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
      sx={{
        width: "100%",
        maxWidth: 720,
        border: 0,
        ...(isYoutube ? { aspectRatio: "16 / 9" } : { height: 166 }),
      }}
    />
  );
}
