export type Point = { x: number; y: number };
export type Cut = { x: number[]; y: number[]; origin: number[] };

export const sectionCenter = (width: number, height: number): Point => ({
  x: width * (width < 900 ? 0.62 : 0.67),
  y: height * 0.5,
});

export const sectionScale = (width: number, height: number) =>
  width < 900 ? width * 0.19 : Math.min(height * 0.23, width * 0.15);

/** 断面の平面を立方体の6つの面で切り、残った多角形の頂点を画面の座標で返す */
export function outlineOf(cut: Cut, center: Point, scale: number): Point[] {
  const far = 4;
  let points: Point[] = [
    { x: -far, y: -far },
    { x: far, y: -far },
    { x: far, y: far },
    { x: -far, y: far },
  ];
  for (const axis of [0, 1, 2]) {
    for (const side of [1, -1]) {
      const room = ({ x, y }: Point) =>
        1 - side * (cut.origin[axis] + x * cut.x[axis] + y * cut.y[axis]);
      points = points.flatMap((point, index) => {
        const next = points[(index + 1) % points.length];
        const [here, there] = [room(point), room(next)];
        const kept = here >= 0 ? [point] : [];
        if (here >= 0 === there >= 0) return kept;
        const t = here / (here - there);
        return [
          ...kept,
          { x: point.x + (next.x - point.x) * t, y: point.y + (next.y - point.y) * t },
        ];
      });
    }
  }
  return points.map(({ x, y }) => ({ x: center.x + x * scale, y: center.y + y * scale }));
}
