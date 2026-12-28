"use client";
import React, { unstable_ViewTransition as ViewTransition } from "react";

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition default="page">
      <div>{children}</div>
    </ViewTransition>
  );
}
