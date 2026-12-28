"use client";

import { useRef } from "react";
import { NoSsr } from "@mui/material";
import AboutTitle from "./about-title";
import VerticalSlides, { VerticalSlidesProps } from "./VerticalSlides";

export default function About(props: Omit<VerticalSlidesProps, "titleRef">) {
  const titleRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <AboutTitle ref={titleRef} initiallyShown={props.initialSlide === "hero"} />
      <NoSsr>
        <VerticalSlides {...props} titleRef={titleRef} />
      </NoSsr>
    </>
  );
}
