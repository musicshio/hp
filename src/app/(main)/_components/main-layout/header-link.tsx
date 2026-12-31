import { useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Box, Typography } from "@mui/material";
import { PRESSED_SCALE, sinks } from "@/lib/feedback";
import { finishPageTransition } from "@/lib/page-transition";

const label = {
  fontSize: { xs: 16, sm: 12 },
  fontFamily: "var(--font-latin), var(--font-base)",
  fontWeight: 500,
};

/**
 * 背景と反転した文字を1枚にして、translate だけで動かす。
 * width や color を動かすと、次のページの描画でメインスレッドが塞がったときに止まる。
 * 引いている途中でページの切り替えが始まると、Safari では背景が戻って見えるので、移動が済むまで塗っておく。
 */
export default function HeaderLink({ href, children }: { href: string; children: string }) {
  const pathname = usePathname();
  const isCurrent = pathname === href;
  const [leaving, setLeaving] = useState<string | null>(null);
  if (leaving !== null && leaving !== pathname) setLeaving(null);

  return (
    <Box
      component={Link}
      href={href}
      aria-current={isCurrent ? "page" : undefined}
      onClick={isCurrent ? (e: MouseEvent) => e.preventDefault() : undefined}
      data-leaving={leaving === pathname || undefined}
      onNavigate={() => {
        finishPageTransition();
        setLeaving(pathname);
      }}
      sx={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        minHeight: { xs: 44, sm: "auto" },
        overflow: "hidden",
        px: "10px",
        fontSize: "1.5rem",
        color: "inherit",
        textDecoration: "none",
        cursor: isCurrent ? "default" : "pointer",
        ...sinks(),
        "&&&& > .fill": {
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          backgroundColor: "text.primary",
          color: "background.default",
          scale: "none",
          translate: "-100%",
          transition: "translate var(--motion-background-fill)",
        },
        "& > .fill > span": {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "100%",
          translate: "100%",
          transition: "translate var(--motion-background-fill), scale var(--motion-state-change)",
        },
        "@media (hover: hover)": {
          "&&&&:not([aria-current]):hover > .fill, &&:not([aria-current]):hover > .fill > span": {
            translate: "0%",
          },
        },
        "&&&&:is(:focus-visible, [data-leaving]) > .fill, &&:is(:focus-visible, [data-leaving]) > .fill > span":
          { translate: "0%" },
        "&&&&:active > .fill, &&:active > .fill > span": {
          translate: "0%",
          transitionDuration: "0s",
        },
        "&&:active > .fill > span": { scale: PRESSED_SCALE },
        "@media (hover: none) and (prefers-reduced-motion: no-preference)": {
          "&&&&:not(:active, :focus-visible) > .fill, &&:not(:active, :focus-visible) > .fill > span":
            { transitionDelay: "var(--motion-touch-release)" },
        },
      }}
    >
      <Typography variant="caption" component="div" sx={label}>
        <span data-specimen="Jost">{children}</span>
      </Typography>
      <Typography variant="caption" aria-hidden className="fill" sx={label}>
        <span>{children}</span>
      </Typography>
    </Box>
  );
}
