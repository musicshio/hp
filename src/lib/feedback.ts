export const PRESSED_SCALE = "0.97";

export const sinks = (...alsoMoves: string[]) => ({
  "&& > *": {
    transition: ["scale", ...alsoMoves]
      .map((property) => `${property} var(--motion-state-change)`)
      .join(", "),
  },
  "&&&:active > *": { scale: PRESSED_SCALE, transitionDuration: "0s" },
});

export const grows = (scale: number) => ({
  "@media (hover: hover)": { "&&:hover > *": { scale: String(scale) } },
  "&&:focus-visible > *, &&[data-pointed=true] > *": { scale: String(scale) },
});
