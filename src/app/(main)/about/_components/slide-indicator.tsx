import { useState } from "react";
import { Box, Stack } from "@mui/material";
import { grows, sinks } from "@/lib/feedback";

const DOT_GAP = 16;
const dotSize = (isCurrent: boolean) => (isCurrent ? 12 : 8);

type SlideIndicatorProps = {
  names: string[];
  current: number;
  onSelect: (index: number) => void;
};

export default function SlideIndicator({ names, current, onSelect }: SlideIndicatorProps) {
  const [pointed, setPointed] = useState<number | null>(null);

  const centerOf = (index: number) =>
    names.slice(0, index).reduce((top, _, i) => top + dotSize(i === current) + DOT_GAP, 0) +
    (dotSize(index === current) + DOT_GAP) / 2;

  return (
    <Stack
      component="nav"
      aria-label="About の中"
      onPointerLeave={() => setPointed(null)}
      sx={{
        position: "fixed",
        top: "50%",
        right: { xs: "8px", sm: "16px" },
        zIndex: 999,
        transform: "translateY(-50%)",
      }}
    >
      {names.map((name, index) => {
        const isCurrent = index === current;

        return (
          <Box
            key={name}
            component="button"
            type="button"
            aria-label={name}
            data-pointed={index === pointed}
            aria-current={isCurrent || undefined}
            onClick={() => onSelect(index)}
            onPointerEnter={(e) => e.pointerType === "mouse" && setPointed(index)}
            onFocus={(e) => e.currentTarget.matches(":focus-visible") && setPointed(index)}
            onBlur={(e) => {
              if (!e.currentTarget.parentElement?.matches(":hover")) setPointed(null);
            }}
            sx={{
              display: "grid",
              placeItems: "center",
              width: 28,
              height: dotSize(isCurrent) + DOT_GAP,
              cursor: "pointer",
              transition: "height 0.3s ease",
              ...grows(1.25),
              ...sinks(0.7, "width", "height", "background-color"),
            }}
          >
            <Box
              component="span"
              sx={{
                width: dotSize(isCurrent),
                height: dotSize(isCurrent),
                borderRadius: "50%",
                backgroundColor: isCurrent || index === pointed ? "text.primary" : "text.disabled",
              }}
            />
          </Box>
        );
      })}
      {pointed !== null && <Label name={names[pointed]} top={centerOf(pointed)} />}
    </Stack>
  );
}

function Label({ name, top }: { name: string; top: number }) {
  return (
    <Box
      aria-hidden
      style={{ transform: `translateY(calc(${top}px - 50%))` }}
      sx={{
        position: "absolute",
        top: 0,
        right: "100%",
        px: "10px",
        fontFamily: "var(--font-latin), var(--font-base)",
        fontSize: 12,
        fontWeight: 500,
        lineHeight: "20px",
        color: "background.default",
        backgroundColor: "text.primary",
        pointerEvents: "none",
        transition: "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
        animation: "page-in 0.15s ease",
        "@media (prefers-reduced-motion: reduce)": { transition: "none", animation: "none" },
      }}
    >
      {name}
    </Box>
  );
}
