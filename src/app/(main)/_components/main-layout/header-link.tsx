import type { MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Box, Typography } from "@mui/material";
import { sinks } from "@/lib/feedback";
import { finishPageTransition } from "@/lib/page-transition";

export default function HeaderLink({ href, children }: { href: string; children: string }) {
  const isCurrent = usePathname() === href;

  return (
    <Box
      component={Link}
      href={href}
      aria-current={isCurrent ? "page" : undefined}
      onClick={isCurrent ? (e: MouseEvent) => e.preventDefault() : undefined}
      onNavigate={finishPageTransition}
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
        "&::before": {
          content: '""',
          position: "absolute",
          inset: "0 auto 0 0",
          width: 0,
          backgroundColor: "text.primary",
          transition: "width var(--motion-background-fill)",
        },
        ...sinks(),
        "&& > *": {
          transition: "scale var(--motion-state-change), color var(--motion-background-fill)",
        },
        "@media (hover: hover)": {
          "&:not([aria-current]):hover::before": { width: "100%" },
          "&&:not([aria-current]):hover > *": { color: "background.default" },
        },
        "&:focus-visible::before, &:active::before": { width: "100%" },
        "&:active::before": { transitionDuration: "0s" },
        "&&:focus-visible > *, &&:active > *": { color: "background.default" },
      }}
    >
      <Typography
        variant="caption"
        component="div"
        sx={{
          position: "relative",
          fontSize: { xs: 16, sm: 12 },
          fontFamily: "var(--font-latin), var(--font-base)",
          fontWeight: 500,
        }}
      >
        <span data-specimen="Jost">{children}</span>
      </Typography>
    </Box>
  );
}
