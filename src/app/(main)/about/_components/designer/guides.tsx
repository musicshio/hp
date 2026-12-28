import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Box } from "@mui/material";

const circles: [cx: number, cy: number, r: number][] = [
  [14, 8, 4],
  [14, 8, 2],
  [30, 8, 4],
  [30, 8, 2],
  [38, 3, 3],
  [38, 3, 1],
  [43, 20, 4],
  [43, 20, 2],
];

const xs = [0, 2, 10, 12, 14, 16, 18, 26, 28, 29, 30, 31, 32, 34, 35, 37, 38, 39, 41, 43];
const ys = [0, 2, 3, 4, 6, 8, 10, 12, 15, 15.5, 18, 20, 23, 24];

const diagonals: [x1: number, y1: number, x2: number, y2: number][] = [
  [0, 14, 12, 23],
  [0, 16.5, 12, 25.5],
  [0, 25.5, 12, 16.5],
  [0, 23, 12, 14],
];

const pageXs = [0, 2, 10, 18, 26, 34, 43, ...Array.from({ length: 60 }, (_, i) => 50 + i * 8)];

type Layout = {
  width: number;
  height: number;
  ratio: number;
  unit: number;
  left: number;
  top: number;
  rows: number[];
  others: number[];
};

function measure(root: HTMLElement, logo: HTMLElement): Layout {
  const page = root.getBoundingClientRect();
  const box = logo.getBoundingClientRect();
  const unit = box.width / 43;
  const top = box.top - page.top;
  const baselines = Array.from(root.querySelectorAll("[data-baseline]")).map(
    (mark) => mark.getBoundingClientRect().bottom - page.top,
  );
  const header = document.querySelector("header [data-baseline]");
  const isRow = (y: number) => Math.abs((y - top) / unit - Math.round((y - top) / unit)) < 0.05;
  const inText = (y: number) => y > top - unit * 40 && isRow(y);

  return {
    width: page.width,
    height: page.height,
    ratio: window.devicePixelRatio,
    unit,
    left: box.left - page.left,
    top,
    rows: Array.from(new Set(baselines.filter(inText).map((y) => Math.round((y - top) / unit)))),
    others: [
      ...baselines.filter((y) => !inText(y)),
      ...(header ? [header.getBoundingClientRect().bottom] : []),
    ],
  };
}

export default function Guides() {
  const ref = useRef<SVGSVGElement>(null);
  const [layout, setLayout] = useState<Layout | null>(null);
  const visible = usePathname() === "/about/design" && layout !== null;

  useEffect(() => {
    const root = ref.current?.parentElement;
    const logo = root?.querySelector<HTMLElement>("[data-guide-logo]");
    if (!root || !logo) return;
    const update = () => setLayout(measure(root, logo));
    const observer = new ResizeObserver(update);
    observer.observe(root);
    observer.observe(logo);
    document.fonts.ready.then(update);
    return () => observer.disconnect();
  }, []);

  return (
    <Box
      component="svg"
      ref={ref}
      aria-hidden
      sx={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        opacity: visible ? 0.14 : 0,
        transition: visible ? "opacity 1.2s ease 0.5s" : "opacity 0.3s ease",
        "@media (prefers-reduced-motion: reduce)": { transition: "none" },
        pointerEvents: "none",
      }}
    >
      {layout && <Lines {...layout} />}
    </Box>
  );
}

function Lines({ width, height, ratio, unit, left, top, rows, others }: Layout) {
  const snap = (value: number) => Math.round((value - 0.5) * ratio) / ratio;
  const x = (n: number) => left + n * unit;
  const y = (n: number) => top + n * unit;

  const vertical = (at: number, from: number, to: number) => `M${snap(at)} ${from}h1V${to}h-1Z`;
  const horizontal = (at: number, from: number, to: number) =>
    `M${from} ${snap(at)}H${to}v1H${from}Z`;

  const frame = {
    left: snap(x(0)),
    right: snap(x(43)) + 1,
    top: snap(y(0)),
    bottom: snap(y(24)) + 1,
  };
  const crossesLogo = (row: number) => row > 0 && row < 24 && !ys.includes(row);

  const straight = [
    ...pageXs.filter((n) => x(n) < width).map((n) => vertical(x(n), 0, height)),
    ...xs.filter((n) => !pageXs.includes(n)).map((n) => vertical(x(n), frame.top, frame.bottom)),
    ...rows.map((n) => horizontal(y(n), crossesLogo(n) ? frame.right : 0, width)),
    ...ys.filter((n) => !rows.includes(n)).map((n) => horizontal(y(n), frame.left, frame.right)),
    ...others.map((at) => horizontal(at, 0, width)),
  ];

  return (
    <>
      <clipPath id="logo-frame">
        <rect
          x={frame.left}
          y={frame.top}
          width={frame.right - frame.left}
          height={frame.bottom - frame.top}
        />
      </clipPath>
      <path d={straight.join("")} fill="currentColor" fillRule="nonzero" />
      <g clipPath="url(#logo-frame)" fill="none" stroke="currentColor">
        {circles.map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}-${r}`} cx={x(cx)} cy={y(cy)} r={r * unit} />
        ))}
        {diagonals.map(([x1, y1, x2, y2]) => (
          <line key={`${x1}-${y1}-${x2}-${y2}`} x1={x(x1)} y1={y(y1)} x2={x(x2)} y2={y(y2)} />
        ))}
      </g>
    </>
  );
}
