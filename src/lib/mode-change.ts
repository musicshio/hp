import type { Point } from "./cube-section";

type Section = { outline: Point[]; shown: boolean };

/** スマホでは、切り抜く範囲がアドレスバーの分だけ画面より広い */
const MARGIN = 100;

let readSection: (() => Section) | null = null;

export function provideSection(read: () => Section) {
  readSection = read;
  return () => {
    if (readSection === read) readSection = null;
  };
}

/** 断面が画面を覆っている間は true */
export const sectionCovering = () => "modeChange" in document.documentElement.dataset;

const toPolygon = (points: Point[]) =>
  `polygon(${points.map(({ x, y }) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(", ")})`;

const scaled = (points: Point[], center: Point, scale: number) =>
  points.map(({ x, y }) => ({
    x: center.x + (x - center.x) * scale,
    y: center.y + (y - center.y) * scale,
  }));

const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

function coveringScale(points: Point[], center: Point, width: number, height: number) {
  const corners = [-MARGIN, width + MARGIN].flatMap((x) =>
    [-MARGIN, height + MARGIN].map((y) => ({ x, y })),
  );
  const scales = points.flatMap((a, index) => {
    const b = points[(index + 1) % points.length];
    const beyond = ({ x, y }: Point) => (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x);
    const inside = beyond(center);
    return Math.abs(inside) < 1e-3 ? [] : corners.map((corner) => 1 - beyond(corner) / inside);
  });
  return Math.max(1, ...scales);
}

function pathOf({ outline, shown }: Section) {
  if (outline.length < 3) return null;
  const { innerWidth: width, innerHeight: height } = window;
  const shift = shown ? 0 : width - Math.min(...outline.map(({ x }) => x));
  const points = outline.map(({ x, y }) => ({ x: x + shift, y }));
  const center = { x: mean(points.map(({ x }) => x)), y: mean(points.map(({ y }) => y)) };
  return {
    from: toPolygon(shown ? scaled(points, center, 0) : points),
    to: toPolygon(scaled(points, center, coveringScale(points, center, width, height))),
  };
}

let running: ViewTransition | null = null;

/** 断面が広がって画面を覆い、通ったところから次のモードに変わる */
export function changeMode(apply: () => void) {
  const path = readSection && pathOf(readSection());
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!path || still || !document.startViewTransition) {
    apply();
    return;
  }

  const root = document.documentElement;
  root.dataset.modeChange = "";
  root.style.setProperty("--section-from", path.from);
  root.style.setProperty("--section-to", path.to);

  const transition = document.startViewTransition(apply);
  running = transition;
  transition.ready.catch(() => {});
  transition.finished.finally(() => {
    if (running !== transition) return;
    running = null;
    delete root.dataset.modeChange;
    root.style.removeProperty("--section-from");
    root.style.removeProperty("--section-to");
  });
}
