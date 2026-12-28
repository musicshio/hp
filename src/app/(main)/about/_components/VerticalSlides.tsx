"use client";

import { RefObject, useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Box } from "@mui/material";
import Hero from "./hero";
import Thoughts from "./thoughts/thoughts";
import WebEngineer from "./web-engineer/web-engineer";
import type { OwnSource } from "./web-engineer/own-code";
import Music from "./music-composer/music";
import Designer from "./designer/designer";
import SlideIndicator from "./slide-indicator";
import { useSlideGestures } from "./use-slide-gestures";

const slides = [
  { id: "hero", name: "About", path: "/about", Content: Hero },
  { id: "thoughts", name: "Thoughts", path: "/about/thoughts", Content: Thoughts },
  { id: "engineering", name: "Engineering", path: "/about/engineering", Content: WebEngineer },
  { id: "music", name: "Music", path: "/about/music", Content: Music },
  { id: "design", name: "Design", path: "/about/design", Content: Designer },
] as const;

export type VerticalSlidesProps = {
  initialSlide: (typeof slides)[number]["id"];
  source: OwnSource;
  titleRef: RefObject<HTMLDivElement | null>;
};

export default function VerticalSlides({ initialSlide, source, titleRef }: VerticalSlidesProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(() => slides.findIndex(({ id }) => id === initialSlide));
  const currentRef = useRef(current);

  const topOf = (index: number) =>
    (containerRef.current?.children[index] as HTMLElement | undefined)?.offsetTop ?? 0;

  const moveTitle = useCallback(() => {
    if (!titleRef.current || !containerRef.current) return;
    titleRef.current.style.transform = `translateY(${-containerRef.current.scrollTop}px)`;
  }, [titleRef]);

  const goTo = useCallback(
    (index: number) => {
      if (!slides[index]) return;
      currentRef.current = index;
      setCurrent(index);

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      gsap.to(containerRef.current, {
        scrollTop: topOf(index),
        duration: reduced ? 0 : 0.7,
        ease: "expo.out",
        overwrite: true,
        onUpdate: moveTitle,
      });
      window.history.replaceState(null, "", slides[index].path);
    },
    [moveTitle],
  );

  const step = useCallback((by: number) => goTo(currentRef.current + by), [goTo]);
  useSlideGestures(containerRef, step);

  useEffect(() => {
    const container = containerRef.current!;
    const observer = new ResizeObserver(() => {
      container.scrollTop = topOf(currentRef.current);
      moveTitle();
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [moveTitle]);

  return (
    <Box
      ref={containerRef}
      sx={{ position: "relative", width: "100dvw", height: "100dvh", overflow: "hidden" }}
    >
      {slides.map(({ id, Content }) => (
        <Box key={id} sx={{ height: "100dvh" }}>
          <Content source={source} />
        </Box>
      ))}
      <SlideIndicator names={slides.map(({ name }) => name)} current={current} onSelect={goTo} />
    </Box>
  );
}
