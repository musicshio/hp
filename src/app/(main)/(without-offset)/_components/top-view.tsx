"use client";

import {
  startTransition,
  unstable_ViewTransition as ViewTransition,
  useEffect,
  useRef,
  useState,
} from "react";
import { Box, IconButton, Typography } from "@mui/material";
import { X } from "lucide-react";
import { Shippori_Mincho } from "next/font/google";

const shippori = Shippori_Mincho({
  weight: ["400"],
  subsets: ["latin"],
  display: "swap",
});

export type Section = { title: string; paragraphs: string[] };

// 小さな塊は 2 倍の大きさで組んでから半分に縮める。文字の最小サイズを決めているブラウザでも同じ見た目になる
const BLOCK_SCALE = 0.5;

export default function TopView({ sections }: { sections: Section[] }) {
  const [open, setOpen] = useState(false);
  const blockRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  const toggle = (next: boolean) => startTransition(() => setOpen(next));

  useEffect(() => {
    if (!open) {
      if (wasOpen.current) blockRef.current?.focus({ preventScroll: true });
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") startTransition(() => setOpen(false));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <Box position={"fixed"} top={0} left={0} width={"100dvw"} height={"100dvh"}>
      {/* 題字は画面に出さない。ページの題としてだけ残す */}
      <h1 className="sr-only">music_shio</h1>
      {!open && (
        <Box position={"absolute"} left={"9vw"} top={"32vh"}>
          <Typography
            sx={{
              fontFamily: shippori.style.fontFamily,
              writingMode: "vertical-rl",
              fontSize: { xs: 12, md: 13.5 },
              fontWeight: 400,
              letterSpacing: "0.3em",
              lineHeight: 2.6,
              mt: "2.6em",
              opacity: 0.62,
            }}
          >
            文脈の波にかき消されそうな実在の温かさにスポットライトを。
          </Typography>
        </Box>
      )}
      {/* 小さな塊と読める大きさの本文は同じもの。名前を揃えて、その場で広がるように見せる */}
      {open ? (
        <ViewTransition name="constitution">
          <Reader sections={sections} onClose={() => toggle(false)} />
        </ViewTransition>
      ) : (
        <ViewTransition name="constitution">
          <Box
            component="button"
            type="button"
            ref={blockRef}
            aria-label="全文を読む"
            onClick={() => toggle(true)}
            sx={{
              position: "absolute",
              top: { xs: "36vh", md: "32vh" },
              right: { xs: "9vw", md: "19vw" },
              transform: `scale(${BLOCK_SCALE})`,
              transformOrigin: "top right",
              color: "text.primary",
              cursor: "pointer",
            }}
          >
            <Box
              component="span"
              sx={{
                display: "block",
                height: { xs: "max(92vh, 680px)", md: "576px" },
                writingMode: "vertical-rl",
                fontFamily: shippori.style.fontFamily,
                fontSize: { xs: 10, md: 12 },
                lineHeight: 1.32,
                textAlign: "justify",
              }}
            >
              {sections.map((s) => [s.title, ...s.paragraphs].join("　")).join("　")}
            </Box>
          </Box>
        </ViewTransition>
      )}
    </Box>
  );
}

function Reader({ sections, onClose }: { sections: Section[]; onClose: () => void }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // 縦書きは右から左へ進むので、ホイールの下方向を読み進める方向に合わせる
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      el.scrollLeft -= e.deltaMode === WheelEvent.DOM_DELTA_LINE ? e.deltaY * 32 : e.deltaY;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  return (
    <Box position={"absolute"} top={"72px"} bottom={"6vh"} left={"9vw"} right={"9vw"}>
      <IconButton
        onClick={onClose}
        aria-label="閉じる"
        color="inherit"
        sx={{ position: "absolute", top: 0, right: -8 }}
      >
        <X size={20} strokeWidth={1.5} />
      </IconButton>
      <Box
        ref={scrollRef}
        tabIndex={0}
        role="region"
        aria-label="全文"
        sx={{
          position: "absolute",
          top: 56,
          bottom: 0,
          left: 0,
          right: 0,
          overflowX: "auto",
          overflowY: "hidden",
          outline: "none",
          scrollbarWidth: "none",
          writingMode: "vertical-rl",
          fontFamily: shippori.style.fontFamily,
          fontSize: { xs: 15, md: 16 },
          lineHeight: 2.2,
        }}
      >
        {sections.map((section) => (
          <Box component="section" key={section.title} sx={{ mr: "4em", "&:first-of-type": { mr: 0 } }}>
            <Box component="h2" sx={{ fontSize: "1.4em", ml: "1em" }}>
              {section.title}
            </Box>
            {section.paragraphs.map((paragraph) => (
              <Box component="p" key={paragraph} sx={{ ml: "1em" }}>
                {paragraph}
              </Box>
            ))}
          </Box>
        ))}
      </Box>
    </Box>
  );
}
