import { Box } from "@mui/material";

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
