const EASE = "0.3s cubic-bezier(0.16, 1, 0.3, 1)";

export const sinks = (scale: number, ...alsoMoves: string[]) => ({
  "&& > *": {
    transition: ["scale", ...alsoMoves].map((property) => `${property} ${EASE}`).join(", "),
  },
  "&&&:active > *": { scale: String(scale), transitionDuration: "0s" },
});

export const grows = (scale: number) => ({
  "@media (hover: hover)": { "&&:hover > *": { scale: String(scale) } },
  "&&:focus-visible > *, &&[data-pointed=true] > *": { scale: String(scale) },
});
