"use client";

import type { ReactNode } from "react";
import { AppBar, Box, Stack, Toolbar } from "@mui/material";
import HeaderLogo from "@/app/(main)/_components/header-logo";
import ModeToggle from "@/app/(main)/_components/mode-toggle";
import { BaselineMark } from "@/app/(main)/_components/page-grid";
import { inverts } from "@/lib/inverts";
import HeaderLink from "./header-link";
import MotionLab from "./motion-lab";

export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <AppBar
        position="fixed"
        color="transparent"
        sx={{ ...inverts, boxShadow: "none", overflowX: "clip" }}
      >
        <Toolbar sx={{ justifyContent: "space-between" }}>
          <Box>
            <HeaderLogo />
          </Box>
          <Stack direction="row">
            <Stack
              component="nav"
              aria-label="メインナビゲーション"
              direction="row"
              spacing={{ xs: 0, sm: 1 }}
              my="auto"
              mr={{ xs: 1, sm: 2 }}
              alignItems="baseline"
            >
              <Box sx={{ width: 0, lineHeight: 0 }}>
                <BaselineMark />
              </Box>
              <HeaderLink href="/instances">Instances</HeaderLink>
              <HeaderLink href="/about">About</HeaderLink>
            </Stack>
            <ModeToggle />
          </Stack>
        </Toolbar>
      </AppBar>
      {children}
      <MotionLab />
    </>
  );
}
