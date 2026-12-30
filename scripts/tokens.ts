import { readFileSync, writeFileSync } from "node:fs";
import { format, resolveConfig } from "prettier";
import { parse } from "yaml";
import { palette, type Mode } from "../src/lib/design-tokens";
import tokens from "../tokens.json";

const CSS = "src/app/tokens.css";
const DESIGN = "DESIGN.md";
const designNames: Record<string, string> = { foreground: "primary" };

const keywords: Record<string, string> = {
  "0.25,0.1,0.25,1": "ease",
  "0,0,0.58,1": "ease-out",
  "0.42,0,0.58,1": "ease-in-out",
};

type Duration = { value: number; unit: string };
type MotionToken = {
  $value: Duration | { duration: Duration; delay: Duration; timingFunction: number[] };
};

const { $type: _, ...motionTokens } = tokens.motion;
const toTime = ({ value, unit }: Duration) => `${value}${unit}`;
const toMotion = ({ $value }: MotionToken): Motion => {
  if ("value" in $value) return { duration: toTime($value) };
  const { duration, delay, timingFunction } = $value;
  return {
    duration: toTime(duration),
    ...(delay.value > 0 && { delay: toTime(delay) }),
    timingFunction: keywords[timingFunction.join()] ?? `cubic-bezier(${timingFunction.join(", ")})`,
  };
};
const motions = Object.entries(motionTokens).map(([name, token]): [string, Motion] => [
  name,
  toMotion(token),
]);

const motionVariables = motions.flatMap(([name, { duration, delay, timingFunction }]) =>
  timingFunction
    ? [
        `  --motion-${name}: ${[duration, timingFunction, delay].filter(Boolean).join(" ")};`,
        `  --motion-${name}-duration: ${duration};`,
      ]
    : [`  --motion-${name}: ${duration};`],
);
const motionCss = `:root {\n${motionVariables.join("\n")}\n}\n`;

const motionYaml = motions
  .flatMap(([name, motion]) => [
    `  ${name}:`,
    ...Object.entries(motion).map(([key, value]) => `    ${key}: ${value}`),
  ])
  .join("\n");

const cssBlock = (selector: string, mode: Mode) =>
  [
    `${selector} {`,
    ...Object.entries(palette[mode]).map(([name, value]) => `  --${name}: ${value};`),
    "}\n",
  ].join("\n");

const yamlGroup = (mode: Mode) =>
  [
    `  ${mode}:`,
    ...Object.entries(palette[mode]).map(
      ([name, value]) => `    ${designNames[name] ?? name}: "${value}"`,
    ),
  ].join("\n");

const read = (path: string) => {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return "";
  }
};

type Motion = { duration: string; delay?: string; timingFunction?: string };
type Typography = { fontFamily: string; fontWeight?: number; fontSize?: string };
type FrontMatter = {
  colors: Record<Mode, Record<string, string>>;
  typography: Record<string, Typography>;
  rounded: Record<string, string>;
  spacing: Record<string, string>;
  motion: Record<string, Motion>;
};

const mapEntries = <T>(group: Record<string, T>, toText: (value: T) => string) =>
  Object.entries(group).map(([name, value]): [string, string] => [name, toText(value)]);

function valuesOf({ colors, typography, rounded, spacing, motion }: FrontMatter) {
  const entries = [
    ...Object.entries(colors).flatMap(([mode, group]) =>
      mapEntries(group, String).map(([name, value]): [string, string] => [
        `${mode}.${name}`,
        value,
      ]),
    ),
    ...mapEntries(typography, ({ fontFamily, fontWeight, fontSize }) =>
      [fontFamily, fontWeight, fontSize].filter(Boolean).join(" "),
    ),
    ...mapEntries(rounded, String),
    ...mapEntries(spacing, String),
    ...mapEntries(motion, ({ duration, delay, timingFunction }) =>
      [duration, timingFunction, delay && `delay ${delay}`].filter(Boolean).join(" "),
    ),
  ];
  const values = new Map(entries);
  if (values.size !== entries.length) throw new Error("トークン名が重複している");
  return values;
}

async function buildDesign(current: string) {
  const updated = [
    ["colors", `${yamlGroup("light")}\n${yamlGroup("dark")}`],
    ["motion", motionYaml],
  ].reduce((text, [key, lines]) => {
    const block = new RegExp(`^${key}:\\n(?: .*\\n)+`, "m");
    if (!block.test(text)) throw new Error(`${DESIGN} に ${key} がない`);
    return text.replace(block, `${key}:\n${lines}\n`);
  }, current);
  const [, frontMatter, body] = updated.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
  if (!frontMatter) throw new Error(`${DESIGN} に front matter がない`);

  const values = valuesOf(parse(frontMatter));
  const filled = body.replace(/`([\w.-]+)`（(?:[^（）]|\([^()]*\))*）/g, (_, name: string) => {
    const value = values.get(name);
    if (!value) throw new Error(`${DESIGN} の本文に未定義のトークンがある: ${name}`);
    return `\`${name}\`（${value}）`;
  });
  return format(`---\n${frontMatter}\n---\n${filled}`, {
    ...(await resolveConfig(DESIGN)),
    parser: "markdown",
  });
}

async function main() {
  const outputs = {
    [CSS]: `${cssBlock(":root", "light")}\n${cssBlock(".dark", "dark")}\n${motionCss}`,
    [DESIGN]: await buildDesign(read(DESIGN)),
  };

  const stale = Object.entries(outputs).filter(([path, content]) => read(path) !== content);

  if (process.argv.includes("--check")) {
    if (stale.length > 0) {
      console.error(`トークンとずれている: ${stale.map(([path]) => path).join(", ")}`);
      console.error("bun run tokens で作り直す");
      process.exit(1);
    }
  } else {
    stale.forEach(([path, content]) => writeFileSync(path, content));
  }
}

main();
