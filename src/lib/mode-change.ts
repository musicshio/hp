import { modeChange, type Mode } from "./design-tokens";

const COLUMN_WIDTH = 96;
/** 前の列が下まで届く前に、次の列が始まる。同時に動く列の数 */
const OVERLAP = 5;

/** 切り替えの途中か、終わった直後は true */
export const modeChanging = () => "modeChange" in document.documentElement.dataset;

/** 右の列から順に、上から下へ伸びる範囲 */
function columnsAt(progress: number, width: number, height: number) {
  const count = Math.ceil(width / COLUMN_WIDTH);
  const steps = Array.from({ length: count }, (_, index) => {
    const reached = (progress * (count - 1 + OVERLAP) - index) / OVERLAP;
    const y = (Math.min(1, Math.max(0, reached)) * height).toFixed(1);
    const [right, left] = [index, index + 1].map((at) => (width * (1 - at / count)).toFixed(1));
    return `${right}px ${y}px, ${left}px ${y}px`;
  });
  return `polygon(${width}px 0px, ${steps.join(", ")}, 0px 0px)`;
}

let running: { animation: Animation; from: Mode; to: Mode } | null = null;

/** 切り替えの途中なら、向かっている先のモードを返す */
export const headingMode = () => running?.to ?? null;

/**
 * 画面の上に重ねた差の合成で白黒を反転させ、全体が反転したところでモードを入れ替える。
 * 下の画面は動き続ける。途中でもう一度押すと、そこから逆に戻る。
 */
export function changeMode(next: Mode, apply: (mode: Mode) => void) {
  const { dataset } = document.documentElement;
  if (running) {
    running.to = next;
    dataset.modeChange = next;
    running.animation.reverse();
    return;
  }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    apply(next);
    return;
  }

  const veil = document.createElement("div");
  veil.className = "mode-veil";
  veil.setAttribute("aria-hidden", "true");
  veil.style.clipPath = "inset(0 0 100%)";
  document.body.append(veil);

  const animation = veil.animate(null, { ...modeChange, fill: "both" });
  const from: Mode = next === "dark" ? "light" : "dark";
  const current = { animation, from, to: next };
  running = current;
  dataset.modeChange = next;

  const frame = () => {
    if (running !== current) return;
    const progress = animation.effect?.getComputedTiming().progress ?? 0;
    veil.style.clipPath = columnsAt(progress, veil.clientWidth, veil.clientHeight);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  // finish イベントは描画の直前に届くので、同じ1枚の中で背景も立体も入れ替わる
  animation.onfinish = () => {
    running = null;
    dataset.modeSettling = "";
    if (current.to !== current.from) apply(current.to);
    veil.remove();
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        delete dataset.modeSettling;
        if (!running) delete dataset.modeChange;
      }),
    );
  };
}
