"use client";

import {
  addTransitionType,
  startTransition,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { Box, NoSsr } from "@mui/material";
import { slideChangeSeconds } from "@/lib/design-tokens";
import Hero from "./hero";
import Thoughts from "./thoughts/thoughts";
import WebEngineer from "./web-engineer/web-engineer";
import type { OwnSource } from "./web-engineer/own-code";
import Music from "./music-composer/music";
import Designer from "./designer/designer";
import SlideIndicator from "./slide-indicator";
import { useSwipe } from "./use-swipe";
import { useWheelStep } from "./use-wheel-step";

const slides = [
  { id: "hero", name: "About", path: "/about", Content: Hero },
  { id: "thoughts", name: "Thoughts", path: "/about/thoughts", Content: Thoughts },
  { id: "engineering", name: "Engineering", path: "/about/engineering", Content: WebEngineer },
  { id: "music", name: "Music", path: "/about/music", Content: Music },
  { id: "design", name: "Design", path: "/about/design", Content: Designer },
] as const;

const names = slides.map(({ name }) => name);

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export type VerticalSlidesProps = {
  initialSlide: (typeof slides)[number]["id"];
  source: OwnSource;
};

export default function VerticalSlides({ initialSlide, source }: VerticalSlidesProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(() => slides.findIndex(({ id }) => id === initialSlide));
  const [placed, setPlaced] = useState(initialSlide === "hero");
  const currentRef = useRef(current);
  const pathname = usePathname();
  /** slideTo で動いている最中か。gsap.isTweening は最初の描画まで false を返すので使えない。 */
  const slidingRef = useRef(false);
  const ownPathsRef = useRef<string[]>([]);

  const select = useCallback((index: number) => {
    currentRef.current = index;
    setCurrent(index);
  }, []);

  const replacePath = useCallback((path: string) => {
    ownPathsRef.current.push(path);
    startTransition(() => {
      addTransitionType("slide");
      window.history.replaceState(null, "", path);
    });
  }, []);

  const slideTo = useCallback(
    (index: number) => {
      const container = containerRef.current!;
      const top = index * container.clientHeight;
      select(index);

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.killTweensOf(container);
        container.scrollTop = top;
        return;
      }
      const finish = () => {
        slidingRef.current = false;
      };
      gsap.to(container, {
        scrollTop: top,
        duration: slideChangeSeconds,
        ease: "power3.out",
        overwrite: true,
        onComplete: finish,
        onInterrupt: finish,
      });
      // 直前の動きを上書きすると finish が呼ばれるので、そのあとで設定する
      slidingRef.current = true;
    },
    [select],
  );

  const settlePath = useCallback(() => {
    const { path } = slides[currentRef.current];
    if (window.location.pathname !== path) replacePath(path);
  }, [replacePath]);

  const goTo = useCallback(
    (index: number) => {
      if (!containerRef.current || !slides[index]) return;
      slideTo(index);
      settlePath();
    },
    [slideTo, settlePath],
  );

  const step = useCallback((by: number) => goTo(currentRef.current + by), [goTo]);
  useWheelStep(containerRef, step);

  const drag = useCallback((from: number, by: number) => {
    const container = containerRef.current!;
    gsap.killTweensOf(container);
    const { clientHeight } = container;
    const home = currentRef.current * clientHeight;
    container.scrollTop = gsap.utils.clamp(home - clientHeight, home + clientHeight, from + by);
  }, []);
  const release = useCallback(
    (by: number) => goTo(gsap.utils.clamp(0, slides.length - 1, currentRef.current + by)),
    [goTo],
  );
  useSwipe(containerRef, drag, release);

  useBrowserLayoutEffect(() => {
    const container = containerRef.current!;
    const place = () => {
      container.scrollTop = currentRef.current * container.clientHeight;
    };
    place();
    setPlaced(true);

    const observer = new ResizeObserver(place);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useBrowserLayoutEffect(() => {
    const ownPaths = ownPathsRef.current;
    if (ownPaths.includes(pathname)) {
      if (ownPaths.at(-1) === pathname) ownPathsRef.current = [];
      return;
    }
    const index = slides.findIndex(({ path }) => path === pathname);
    if (index < 0 || index === currentRef.current) return;

    const container = containerRef.current!;
    gsap.killTweensOf(container);
    select(index);
    container.scrollTop = index * container.clientHeight;
  }, [pathname, select]);

  useEffect(() => {
    document.title = `${names[current]} | music_shio`;
  }, [current]);

  const contents = useMemo(
    () =>
      slides.map(({ id, Content }) =>
        id === "hero" ? (
          <Hero key={id} />
        ) : (
          <NoSsr key={id}>
            <Content source={source} />
          </NoSsr>
        ),
      ),
    [source],
  );

  return (
    <Box
      ref={containerRef}
      sx={{
        position: "relative",
        width: "100dvw",
        height: "100dvh",
        overflow: "hidden",
        visibility: placed ? "visible" : "hidden",
      }}
    >
      <SlideIndicator
        names={names}
        current={current}
        containerRef={containerRef}
        slidingRef={slidingRef}
        onSelect={goTo}
        onFlip={slideTo}
        onRelease={settlePath}
      />
      {contents.map((content, index) => (
        <Box key={slides[index].id} inert={index !== current} sx={{ height: "100dvh" }}>
          {content}
        </Box>
      ))}
    </Box>
  );
}
