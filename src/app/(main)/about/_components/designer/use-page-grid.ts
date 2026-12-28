import { useSyncExternalStore } from "react";

const COLUMN = 8;
const WORKS_WIDTH = 48;
const MIN_UNIT = 4.5;

const layouts = [
  { minWidth: 1200, columns: 146, margin: 24, contentRows: 40, outside: 240 },
  { minWidth: 900, columns: 122, margin: 24, contentRows: 40, outside: 240 },
  { minWidth: 600, columns: 98, margin: 24, contentRows: 40, outside: 240 },
  { minWidth: 0, columns: 50, margin: 16, contentRows: 68, outside: 192 },
];

function columnsFor(width: number, height: number) {
  const layout = layouts.find(({ minWidth }) => width >= minWidth) ?? layouts[3];
  const inner = width - 2 * layout.margin;
  const unit = Math.max(MIN_UNIT, (height - layout.outside) / layout.contentRows);
  const extra = Math.ceil((inner / unit - layout.columns) / COLUMN);
  return layout.columns + Math.max(0, extra) * COLUMN;
}

const subscribe = (onChange: () => void) => {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
};

export function usePageGrid() {
  const columns = useSyncExternalStore(
    subscribe,
    () => columnsFor(window.innerWidth, window.innerHeight),
    () => layouts[3].columns,
  );

  return {
    "--start": String(columns - WORKS_WIDTH),
    "--margin": { xs: "16px", sm: "24px" },
    "--u": `calc((100vw - 2 * var(--margin)) / ${columns})`,
  };
}
