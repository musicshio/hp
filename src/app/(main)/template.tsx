"use client";
import React, { ViewTransition } from "react";

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition name="page" default="page" update={{ slide: "none", default: "page" }}>
      <div style={{ minHeight: "100dvh" }}>{children}</div>
    </ViewTransition>
  );
}
