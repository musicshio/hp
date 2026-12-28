"use client";
import type { ReactNode } from "react";
import { Stack, Typography } from "@mui/material";
import TitleText from "@/app/(main)/_components/title-text";

export type HeadingProps = {
  text: string;
  current?: boolean;
  aside?: ReactNode;
};

export default function Heading({ text, current, aside }: HeadingProps) {
  return (
    <Stack
      direction="row"
      sx={{
        justifyContent: "space-between",
        alignItems: "baseline",
        width: "100%",
        pl: { xs: 2, sm: 3 },
        pr: { xs: 6, sm: 9 },
        pt: 5,
      }}
    >
      <Typography
        variant="h2"
        component="h1"
        aria-label={text}
        sx={{ fontFamily: "var(--font-latin), var(--font-base)", fontWeight: 500 }}
      >
        <TitleText text={text} current={current} />
      </Typography>
      {aside}
    </Stack>
  );
}
