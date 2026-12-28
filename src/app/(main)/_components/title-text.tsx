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

const leftBearingOf = (char: string) =>
  leftBearings.find(([letters]) => letters.includes(char))?.[1] ?? 0;

type TitleTextProps = {
  text: string;
  current?: boolean;
};

export default function TitleText({ text, current = true }: TitleTextProps) {
  return Array.from(text).map((char, index) => {
    const style: CSSProperties & { viewTransitionClass?: string } = {
      display: "inline-block",
      whiteSpace: "pre",
      ...(index === 0 && { marginLeft: `${-leftBearingOf(char)}em` }),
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
