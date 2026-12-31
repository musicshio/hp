import type { CSSProperties } from "react";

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

/** Jost 500 の字幅 */
const advances: [letters: string, em: number][] = [
  ["W", 1.02],
  ["M", 0.843],
  ["Q", 0.82],
  ["O", 0.803],
  ["m", 0.796],
  ["G", 0.791],
  ["N", 0.783],
  ["H", 0.744],
  ["w", 0.713],
  ["D", 0.701],
  ["C", 0.691],
  ["AV", 0.69],
  ["U", 0.656],
  ["K", 0.619],
  ["X", 0.608],
  ["BY", 0.601],
  ["R", 0.595],
  ["bdpq", 0.589],
  ["g", 0.586],
  ["S", 0.579],
  ["P", 0.578],
  ["Z", 0.575],
  ["E", 0.571],
  ["o", 0.564],
  ["nu", 0.545],
  ["h", 0.543],
  ["e", 0.539],
  ["F", 0.521],
  ["Ta", 0.504],
  ["k", 0.495],
  ["z", 0.485],
  ["c", 0.484],
  ["L", 0.481],
  ["v", 0.475],
  ["y", 0.473],
  ["x", 0.465],
  ["s", 0.424],
  ["r", 0.371],
  ["f", 0.309],
  ["J", 0.276],
  ["I", 0.275],
  ["t", 0.271],
  ["i", 0.267],
  ["j", 0.259],
  ["l", 0.246],
];

const metricOf = (table: [letters: string, em: number][], char: string) =>
  table.find(([letters]) => letters.includes(char))?.[1];

/** 文字の位置に端数があると、Safari で表示の途中に丸め方が変わり、1px ずれて見える */
const wholePixels = (em: number) => `round(${em}em, 1px)`;

type TitleTextProps = {
  text: string;
  current?: boolean;
};

export default function TitleText({ text, current = true }: TitleTextProps) {
  return Array.from(text).map((char, index) => {
    const advance = metricOf(advances, char);
    const style: CSSProperties & { viewTransitionClass?: string } = {
      display: "inline-block",
      whiteSpace: "pre",
      ...(advance !== undefined && { width: wholePixels(advance) }),
      ...(index === 0 && { marginLeft: wholePixels(-(metricOf(leftBearings, char) ?? 0)) }),
      ...(current && {
        viewTransitionName: `title-${text.replace(/\W/g, "-")}-${index}`,
        viewTransitionClass: `page-title-char title-order-${index}`,
      }),
    };
    return (
      <span key={index} aria-hidden style={style}>
        {char}
      </span>
    );
  });
}
