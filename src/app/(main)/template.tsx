"use client";
import React, { unstable_ViewTransition as ViewTransition } from "react";

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition name="page" default="page">
      <div>{children}</div>
    </ViewTransition>
  );
}
