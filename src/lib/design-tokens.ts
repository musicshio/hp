import tokens from "../../tokens.json";

type ColorToken = { $value: { colorSpace: string; components: number[]; alpha?: number } };

const { light, dark } = tokens.color;

export const slideDragSeconds = tokens.motion["slide-drag"].$value.value / 1000;
export const slideChangeSeconds = tokens.motion["slide-change"].$value.value / 1000;
export const viewTurnSeconds = tokens.motion["view-turn"].$value.value / 1000;
export const sectionChangeSeconds = tokens.motion["section-change"].$value.value / 1000;
export const touchHoldSeconds = tokens.motion["touch-hold"].$value.value / 1000;
export const tiltResetSeconds = tokens.motion["tilt-reset"].$value.value / 1000;
export const pointerFollowSeconds = tokens.motion["pointer-follow"].$value.value / 1000;

const { duration, timingFunction } = tokens.motion["mode-change"].$value;
export const modeChange = {
  duration: duration.value,
  easing: `cubic-bezier(${timingFunction.join(", ")})`,
};

export type Mode = "light" | "dark";
export type ColorName = keyof typeof light & keyof typeof dark;

function toCss({ $value: { colorSpace, components, alpha = 1 } }: ColorToken) {
  if (colorSpace !== "srgb") throw new Error(`unsupported color space: ${colorSpace}`);
  const channels = components.map((component) => Math.round(component * 255));
  if (alpha < 1) return `rgba(${channels.join(", ")}, ${alpha})`;
  return `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

const toPalette = (group: Record<ColorName, ColorToken>) =>
  Object.fromEntries(Object.entries(group).map(([name, token]) => [name, toCss(token)])) as Record<
    ColorName,
    string
  >;

export const palette: Record<Mode, Record<ColorName, string>> = {
  light: toPalette(light),
  dark: toPalette(dark),
};
