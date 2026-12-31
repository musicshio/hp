"use client";

import { useEffect, useState } from "react";
import { Box } from "@mui/material";
import { configure, motions, settings, type MotionName } from "@/lib/mode-change";

const KEY = "motion-lab";

/** 切り替えの動きを見比べるための仮の操作盤。URL に ?motion を付けると出る。動きが決まったら消す */
export default function MotionLab() {
  const [shown, setShown] = useState(false);
  const [motion, setMotion] = useState<MotionName>(settings.motion);
  const [duration, setDuration] = useState(settings.duration);

  useEffect(() => {
    if (new URLSearchParams(location.search).has("motion")) sessionStorage.setItem(KEY, "1");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShown(sessionStorage.getItem(KEY) !== null);
  }, []);

  if (!shown) return null;

  const play = (name: MotionName) => {
    configure({ motion: name });
    setMotion(name);
    document.querySelector<HTMLElement>("[data-mode-toggle]")?.click();
  };

  return (
    <Box
      sx={{
        position: "fixed",
        right: 16,
        bottom: 16,
        zIndex: 1000,
        maxWidth: "calc(100vw - 96px)",
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "flex-end",
        alignItems: "center",
        gap: 1.5,
        fontSize: 14,
        bgcolor: "background.default",
        "& button": { py: 1, cursor: "pointer" },
        "& button[aria-pressed=true]": { textDecoration: "underline", textUnderlineOffset: 4 },
      }}
    >
      {(Object.keys(motions) as MotionName[]).map((name) => (
        <button key={name} aria-pressed={name === motion} onClick={() => play(name)}>
          {motions[name]}
        </button>
      ))}
      <label>
        {(duration / 1000).toFixed(1)}秒{" "}
        <input
          type="range"
          min={400}
          max={2000}
          step={100}
          value={duration}
          onChange={(e) => {
            const next = Number(e.target.value);
            configure({ duration: next });
            setDuration(next);
          }}
        />
      </label>
    </Box>
  );
}
