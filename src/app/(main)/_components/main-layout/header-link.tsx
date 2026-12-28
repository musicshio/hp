import type { MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Box, Typography } from "@mui/material";

export default function HeaderLink({ href, children }: { href: string; children: string }) {
  const isCurrent = usePathname() === href;

  return (
    <Box
      component={Link}
      href={href}
      aria-current={isCurrent ? "page" : undefined}
      onClick={isCurrent ? (e: MouseEvent) => e.preventDefault() : undefined}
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
        pointerEvents: isCurrent ? "none" : "auto",
        "&::before": {
          content: '""',
          position: "absolute",
          inset: "0 auto 0 0",
          width: 0,
          backgroundColor: "text.primary",
          transition: "width 0.3s ease",
        },
        "@media (hover: hover)": {
          "&:hover::before": { width: "100%" },
          "&:hover > *": { color: "background.default" },
        },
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
          transition: "color 0.3s ease",
        }}
      >
        <span data-specimen="Jost">{children}</span>
      </Typography>
    </Box>
  );
}
