"use client";

import { useState } from "react";
import { Box, Stack } from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import StopIcon from "@mui/icons-material/Stop";
import { roleOf } from "@/app/(main)/(with-offset)/instances/data";
import VerticalTitle from "@/app/(main)/_components/vertical-title";
import { SHORT_SCREEN } from "@/lib/short-screen";
import Slide from "@/app/(main)/about/_components/slide";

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
  {
    name: "ウヅメノハナシ",
    year: 2026,
    credit: `${roleOf("udume-no-hanashi")} for 雨乃ウヅメ`,
    youtube: "3up-LuQeFKw",
  },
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
  const [loaded, setLoaded] = useState<Track | null>(null);

  return (
    <Slide title="Music" links={links} scrollable>
      <Stack
        height={"100%"}
        direction={{ xs: "column", sm: "row-reverse" }}
        justifyContent={"space-between"}
        gap={{ xs: 3, sm: 6 }}
        sx={{ [SHORT_SCREEN]: { flexDirection: "column", height: "auto" } }}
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
                <VerticalTitle
                  title={track.name}
                  note={[track.credit, track.year].filter(Boolean).join(" ")}
                  tapInset="-12px -8px"
                  fontSize={{ xs: "max(1.9vh, 0.75rem)", sm: "max(2.9vh, 1.2rem)" }}
                  maxHeight={{ xs: "46dvh", sm: "calc(100dvh - 250px)" }}
                  icon={
                    <Icon
                      aria-hidden
                      sx={{
                        fontSize: "0.9em",
                        width: "calc(1.6em / 0.9)",
                        ...(isPlaying &&
                          loaded !== track && {
                            animation: "page-in var(--motion-loading) infinite alternate",
                          }),
                      }}
                    />
                  }
                  pressed={isPlaying}
                  onPress={() => {
                    setLoaded(null);
                    setPlaying(isPlaying ? null : track);
                  }}
                />
              </li>
            );
          })}
        </Stack>
        <Box flex={1} minWidth={0} display={"flex"} alignItems={"flex-end"}>
          {playing && (
            <Player key={playing.name} track={playing} onLoad={() => setLoaded(playing)} />
          )}
        </Box>
      </Stack>
    </Slide>
  );
}

function Player({ track, onLoad }: { track: Track; onLoad: () => void }) {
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
      onLoad={onLoad}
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
