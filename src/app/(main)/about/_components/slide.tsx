"use client";

import { PointerEvent, ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Box, BoxProps, Stack, Typography } from "@mui/material";
import Offset from "@/app/(main)/about/_components/Offset";
import TitleLinks, { TitleLink } from "./title-links";
import { SHORT_SCREEN } from "@/lib/short-screen";
import TitleText from "@/app/(main)/_components/title-text";

export type SlideProps = {
  title: string;
  pointed?: string | null;
  links: TitleLink[];
  children: ReactNode;
  backdrop?: ReactNode;
  scrollable?: boolean;
  sx?: BoxProps["sx"];
  titleGuide?: ReactNode;
  titleAside?: ReactNode;
  onTitlePoint?: (e: PointerEvent<HTMLElement>) => void;
};

export default function Slide({
  title,
  pointed = null,
  links,
  children,
  backdrop,
  scrollable = false,
  titleGuide,
  titleAside,
  onTitlePoint,
  sx,
}: SlideProps) {
  const current = usePathname() === `/about/${title.toLowerCase()}` && pointed === null;

  const pr = backdrop ? { xs: 2, sm: 3 } : { xs: 6, sm: 9 };

  return (
    <Stack
      height={"100dvh"}
      position={"relative"}
      overflow={"hidden"}
      sx={[
        scrollable && { [SHORT_SCREEN]: { overflowY: "auto" } },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {backdrop}
      <Offset />
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent={"space-between"}
        alignItems={{ xs: "flex-start", sm: "baseline" }}
        columnGap={titleAside === undefined ? 4 : 0}
        sx={{ pl: { xs: 2, sm: 3 }, pr, pt: 5, fontFamily: "var(--font-latin)" }}
      >
        <Typography
          variant="h2"
          component="h1"
          aria-label={title}
          onPointerEnter={onTitlePoint}
          onPointerLeave={onTitlePoint}
          sx={{
            fontFamily: "inherit",
            whiteSpace: "nowrap",
            fontWeight: 500,
            fontSize: { xs: "2.5rem", sm: "3.75rem" },
            ...(titleAside !== undefined && {
              width: { xs: "calc(var(--u) * 26)", sm: "calc(var(--u) * var(--start))" },
            }),
          }}
        >
          <TitleText text={pointed ?? title} current={current} />
          {titleGuide}
        </Typography>
        {titleAside}
        <TitleLinks links={links} />
      </Stack>
      <Box
        flex={1}
        minHeight={0}
        sx={{
          pl: { xs: 2, sm: 3 },
          pr,
          pt: { xs: 3, sm: 4 },
          pb: { xs: 3, sm: 4 },
          ...(scrollable && { [SHORT_SCREEN]: { flex: "none" } }),
        }}
      >
        {children}
      </Box>
    </Stack>
  );
}
