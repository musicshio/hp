import { Box } from "@mui/material";

export const pageGrid = {
  "--n": { xs: "50", sm: "98", md: "122", lg: "146" },
  "--start": { xs: "0", sm: "50", md: "74", lg: "98" },
  "--margin": { xs: "16px", sm: "24px" },
  "--u": "calc((100vw - 2 * var(--margin)) / var(--n))",
};

export const u = (n: number) => `calc(var(--u) * ${n})`;

export const textColumns = {
  xs: [10, 8, 8, 8, 9, 7].map(u).join(" "),
  sm: `repeat(6, ${u(8)})`,
};

export function BaselineMark() {
  return (
    <span data-baseline aria-hidden style={{ display: "inline-block", width: 0, height: 0 }} />
  );
}
