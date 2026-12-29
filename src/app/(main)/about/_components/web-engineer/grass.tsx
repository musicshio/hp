import { CSSProperties, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Box } from "@mui/material";

export type Contributions = {
  total: number;
  /** 最初の日の曜日。日曜が 0 */
  firstWeekday: number;
  /** 古い順の、日ごとの濃さ（0〜4） */
  days: number[];
};

const opacities = [0.08, 0.28, 0.5, 0.75, 1];

export function useContributions() {
  const [contributions, setContributions] = useState<Contributions | null>(null);
  const visible = usePathname() === "/about/engineering";

  useEffect(() => {
    if (!visible || contributions) return;
    const controller = new AbortController();
    fetch("/api/contributions", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then(setContributions)
      .catch(() => {});
    return () => controller.abort();
  }, [visible, contributions]);

  return contributions;
}

export default function Grass({ contributions }: { contributions: Contributions }) {
  const { total, firstWeekday, days } = contributions;
  const weeks = Math.ceil((firstWeekday + days.length) / 7);

  return (
    <Box
      role="img"
      aria-label={`GitHub の直近1年の contribution ${total}件`}
      sx={{ position: "absolute", inset: 0, containerType: "inline-size" }}
    >
      {/* 幅に入る週だけを、新しい方から見せる */}
      <Box
        style={{ "--pitch": `max(14px, 100cqw / ${weeks})` } as CSSProperties}
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          width: "round(down, 100cqw + 1px, var(--pitch))",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            flexShrink: 0,
            display: "grid",
            gridAutoFlow: "column",
            gridTemplateRows: "repeat(7, var(--pitch))",
            gridAutoColumns: "var(--pitch)",
          }}
        >
          {days.map((level, i) => (
            <Box
              key={i}
              style={{ opacity: opacities[level], gridRowStart: i ? undefined : firstWeekday + 1 }}
              sx={{ m: "0 3px 3px 0", bgcolor: "currentColor" }}
            />
          ))}
        </Box>
      </Box>
    </Box>
  );
}
