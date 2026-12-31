import { PointerEvent, useRef, useState } from "react";
import { Box, Stack } from "@mui/material";
import type { DotDrag } from "./use-dot-drag";
import { grows, PRESSED_SCALE, sinks } from "@/lib/feedback";

const TOUCH = "@media (hover: none)";
const DOT_SIZE = 8;
const CURRENT_DOT_SIZE = 12;
const GROWN_SCALE = 1.25;
const DRAG_THRESHOLD = 4;
/** 境目で指が揺れても行き来しないように、半分を少し超えてから切り替える。 */
const FLIP_DISTANCE = 0.6;

/** ドットが列から外れて動ける最大の距離（px）。 */
const PULL_LIMIT = 12;

/** 引くほど重くなり、PULL_LIMIT を超えない。 */
const resist = (distance: number) =>
  (distance * PULL_LIMIT) / (Math.abs(distance) + PULL_LIMIT * 2);

type SlideIndicatorProps = {
  names: string[];
  current: number;
  drag: DotDrag;
  onSelect: (index: number) => void;
  onRelease: (index: number) => void;
};

export default function SlideIndicator({
  names,
  current,
  drag: { markerRef, startOffset, hold, release },
  onSelect,
  onRelease,
}: SlideIndicatorProps) {
  const [pointed, setPointed] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{
    x: number;
    y: number;
    row: number;
    index: number;
    moved: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);

  const labeled = dragging ? current : pointed;
  const rowHeight = `${100 / names.length}%`;

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (!e.isPrimary) return;
    suppressClickRef.current = false;
    if (e.button !== 0) return;
    // nav ではなく押した要素で受けないと、ボタンの click が届かない
    (e.target as Element).setPointerCapture(e.pointerId);
    dragRef.current = { x: e.clientX, y: e.clientY, row: current, index: current, moved: false };
  };

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag || !e.isPrimary) return;
    if (!drag.moved) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < DRAG_THRESHOLD) return;
      drag.moved = true;
      suppressClickRef.current = true;
      setDragging(true);
    }

    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const rowSize = height / names.length;
    const pulledRow = (e.clientY - top) / rowSize - 0.5;
    const row = Math.min(names.length - 1, Math.max(0, pulledRow));
    drag.row = row;
    if (Math.abs(row - drag.index) > FLIP_DISTANCE) drag.index = Math.round(row);
    hold(row, drag.index, {
      x: resist(e.clientX - left - width / 2),
      y: resist((pulledRow - row) * rowSize),
    });
  };

  const endDrag = (e: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag || !e.isPrimary) return;
    dragRef.current = null;
    if (!drag.moved) {
      // ドラッグの直後のタップには、Chrome が click を送らないことがある
      if (e.type === "pointerup" && e.pointerType !== "mouse") {
        const { top, height } = e.currentTarget.getBoundingClientRect();
        const tapped = Math.floor(((drag.y - top) / height) * names.length);
        suppressClickRef.current = true;
        onSelect(Math.min(names.length - 1, Math.max(0, tapped)));
      }
      return;
    }
    setDragging(false);
    const nearest = Math.round(drag.row);
    release(nearest);
    onRelease(nearest);
  };

  return (
    <Stack
      component="nav"
      aria-label="スライド"
      onPointerLeave={() => setPointed(null)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      sx={{
        position: "fixed",
        top: "50%",
        right: { xs: "8px", sm: "16px" },
        zIndex: 999,
        width: 28,
        transform: "translateY(-50%)",
        touchAction: "none",
        userSelect: "none",
        WebkitTouchCallout: "none",
        [TOUCH]: { right: { xs: 0, sm: "8px" }, width: 44 },
      }}
    >
      {names.map((name, index) => (
        <Box
          key={name}
          component="button"
          type="button"
          aria-label={name}
          data-pointed={!dragging && index === pointed}
          aria-current={index === current || undefined}
          onClick={(e) => {
            // detail が 0 のクリックはキーボードや支援技術からのもの
            if (suppressClickRef.current && e.detail > 0) return;
            onSelect(index);
          }}
          onPointerEnter={(e) => e.pointerType === "mouse" && setPointed(index)}
          onFocus={(e) => e.currentTarget.matches(":focus-visible") && setPointed(index)}
          onBlur={(e) => {
            if (!e.currentTarget.parentElement?.matches(":hover")) setPointed(null);
          }}
          sx={{
            display: "grid",
            placeItems: "center",
            height: 24,
            cursor: "pointer",
            [TOUCH]: { height: 32 },
            ...grows(GROWN_SCALE),
            ...sinks("background-color"),
          }}
        >
          <Box
            component="span"
            sx={{
              width: DOT_SIZE,
              height: DOT_SIZE,
              borderRadius: "50%",
              backgroundColor: !dragging && index === pointed ? "text.primary" : "text.disabled",
            }}
          />
        </Box>
      ))}
      <Box
        ref={markerRef}
        component="span"
        aria-hidden
        data-marker
        style={{ transform: startOffset }}
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          display: "grid",
          placeItems: "center",
          width: "100%",
          height: rowHeight,
          pointerEvents: "none",
          "& > *": {
            scale: labeled === current ? String(GROWN_SCALE) : "1",
            transition: "scale var(--motion-state-change)",
          },
          ...(!dragging && {
            "button[aria-current]:active ~ & > *": {
              scale: PRESSED_SCALE,
              transitionDuration: "0s",
            },
          }),
          "@media (prefers-reduced-motion: reduce)": { "&& > *": { transition: "none" } },
        }}
      >
        <Box
          component="span"
          sx={{
            width: CURRENT_DOT_SIZE,
            height: CURRENT_DOT_SIZE,
            borderRadius: "50%",
            backgroundColor: "text.primary",
          }}
        />
      </Box>
      {labeled !== null && (
        <Label name={names[labeled]} row={labeled} height={rowHeight} gap={dragging ? 8 : 0} />
      )}
    </Stack>
  );
}

function Label({
  name,
  row,
  height,
  gap,
}: {
  name: string;
  row: number;
  height: string;
  gap: number;
}) {
  return (
    <Box
      aria-hidden
      style={{ transform: `translate(${-gap}px, ${row * 100}%)` }}
      sx={{
        position: "absolute",
        top: 0,
        right: "100%",
        display: "grid",
        alignItems: "center",
        height,
        pointerEvents: "none",
        transition: "transform var(--motion-label-move)",
        animation: "page-in var(--motion-label-enter)",
        "@media (prefers-reduced-motion: reduce)": { transition: "none", animation: "none" },
      }}
    >
      <Box
        component="span"
        sx={{
          px: "10px",
          fontFamily: "var(--font-latin), var(--font-base)",
          fontSize: 12,
          fontWeight: 500,
          lineHeight: "20px",
          color: "background.default",
          backgroundColor: "text.primary",
        }}
      >
        {name}
      </Box>
    </Box>
  );
}
