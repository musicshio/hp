"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { useAfterPageTransition } from "@/lib/page-transition";

const leftBearings: [letters: string, em: number][] = [
  ["BDEFHIKLNPR", 0.078],
  ["U", 0.073],
  ["CGMOQ", 0.038],
  ["S", 0.036],
  ["Z", 0.013],
  ["TWX", 0.008],
  ["AVY", 0.003],
  ["J", -0.132],
];

const leftBearingOf = (char: string) =>
  leftBearings.find(([letters]) => letters.includes(char))?.[1] ?? 0;

type TitleTextProps = {
  text: string;
  current?: boolean;
};

type TransitionStyle = CSSProperties & { viewTransitionClass?: string };

const duringPageTransition = () => {
  try {
    return document.documentElement.matches(":active-view-transition");
  } catch {
    return false;
  }
};

/**
 * 出ていくときは文字ごとに、入ってくるときは単語ごとに View Transition に渡す。
 * 入ってくる文字を1つずつ渡すと、Safari で動きが終わった瞬間に文字が 1px ずれる。
 */
export default function TitleText({ text, current = true }: TitleTextProps) {
  const word = useRef<HTMLSpanElement>(null);
  const settled = useAfterPageTransition();
  const name = `title-${text.replace(/\W/g, "-")}`;

  useLayoutEffect(() => {
    const element = word.current;
    if (!element || !duringPageTransition()) return;
    element.dataset.entering = "";
    Promise.allSettled(
      element.getAnimations({ subtree: true }).map(({ finished }) => finished),
    ).then(() => delete element.dataset.entering);
  }, []);

  const wordStyle: TransitionStyle = {
    display: "inline-block",
    ...(current && { viewTransitionName: name, viewTransitionClass: "page-title" }),
  };
  return (
    <span ref={word} aria-hidden className="page-title" style={wordStyle}>
      {Array.from(text).map((char, index) => {
        const style: TransitionStyle & { "--order": number } = {
          "--order": index,
          display: "inline-block",
          whiteSpace: "pre",
          ...(index === 0 && { marginLeft: `${-leftBearingOf(char)}em` }),
          ...(current &&
            settled && {
              viewTransitionName: `${name}-${index}`,
              viewTransitionClass: `page-title-char title-order-${index}`,
            }),
        };
        return (
          <span key={index} style={style}>
            <span>{char}</span>
          </span>
        );
      })}
    </span>
  );
}
