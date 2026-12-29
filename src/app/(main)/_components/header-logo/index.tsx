"use client";
import { Box } from "@mui/material";
import * as React from "react";
import Logo from "@/components/logo";
import Link from "next/link";

export default function HeaderLogo() {
  return (
    <Box
      component={Link}
      href="/"
      aria-label="music_shio"
      sx={{ display: "flex", alignItems: "center", minHeight: { xs: 44, sm: "auto" } }}
    >
      <Logo height={"30px"} width={"40px"} />
    </Box>
  );
}
