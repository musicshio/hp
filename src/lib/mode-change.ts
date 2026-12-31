import type { Point } from "./cube-section";
import { modeChange, type Mode } from "./design-tokens";
import { FOG_NOISE } from "./fog-noise";

export const motions = {
  section: "断面",
  fog: "霧",
  columns: "縦書きの順",
  horizon: "日の入り",
  fade: "元のフェード",
} as const;
export type MotionName = keyof typeof motions;

export const settings: { motion: MotionName; duration: number } = {
  motion: "section",
  duration: modeChange.duration,
};

export const configure = (change: Partial<typeof settings>) => Object.assign(settings, change);

type Scene = { outline: Point[]; shown: boolean; time: number };

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

/** order は、その場所が反転する順番。0 が最初で 1 が最後 */
const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform float uProgress;
uniform float uSoft;
uniform float uFromBottom;
uniform int uMotion;
uniform vec3 uEdges[8];
uniform vec2 uReach;
${FOG_NOISE}
float sectionOrder(vec2 screen) {
  float reach = -1e6;
  for (int i = 0; i < 8; i++) reach = max(reach, dot(uEdges[i], vec3(screen, 1.0)));
  return (reach - uReach.x) / (uReach.y - uReach.x);
}

float fogOrder(vec2 screen) {
  vec2 p;
  vec2 q;
  return clamp((fogAt(screen, uRes, uTime, p, q) - 0.2) / 0.5, 0.0, 1.0);
}

float columnsOrder(vec2 screen) {
  float count = ceil(uRes.x / 96.0);
  float column = floor((uRes.x - screen.x) / uRes.x * count);
  float overlap = 5.0;
  return (column + screen.y / uRes.y * overlap) / (count - 1.0 + overlap);
}

float horizonOrder(vec2 screen) {
  vec2 at = screen / uRes;
  float y = mix(at.y, 1.0 - at.y, uFromBottom);
  float bend = 4.0 * (at.x - 0.5) * (at.x - 0.5);
  return (y + 0.18 * bend) / 1.18;
}

void main() {
  vec2 frag = gl_FragCoord.xy / uDpr;
  vec2 screen = vec2(frag.x, uRes.y - frag.y);
  float order = uMotion == 0 ? sectionOrder(screen)
    : uMotion == 1 ? fogOrder(screen)
    : uMotion == 2 ? columnsOrder(screen)
    : horizonOrder(screen);
  float turned = smoothstep(order, order + uSoft, uProgress * (1.0 + uSoft));
  gl_FragColor = vec4(vec3(turned), 1.0);
}
`;

let readScene: (() => Scene) | null = null;

/** 押したときに待たせないよう、反転用の描画も先に用意しておく */
export function provideScene(read: () => Scene) {
  readScene = read;
  veil ??= createVeil();
  return () => {
    if (readScene === read) readScene = null;
  };
}

/** 切り替えの途中か、終わった直後は true */
export const modeChanging = () => "modeChange" in document.documentElement.dataset;

const EDGES = 8;

/** 点が断面の輪郭の何倍の位置にあるかを、辺ごとの一次式で表す */
function edgesOf(points: Point[]) {
  const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
  const center = { x: mean(points.map(({ x }) => x)), y: mean(points.map(({ y }) => y)) };
  return points.flatMap((a, index) => {
    const b = points[(index + 1) % points.length];
    const [nx, ny] = [b.y - a.y, a.x - b.x];
    const room = nx * (a.x - center.x) + ny * (a.y - center.y);
    if (Math.hypot(nx, ny) < 0.5 || Math.abs(room) < 1e-3) return [];
    const [x, y] = [nx / room, ny / room];
    return [[x, y, -x * center.x - y * center.y]];
  });
}

function sectionUniforms({ outline, shown }: Scene, width: number, height: number) {
  const shift = shown ? 0 : width - Math.min(...outline.map(({ x }) => x));
  const edges = edgesOf(outline.map(({ x, y }) => ({ x: x + shift, y })));
  if (edges.length < 3) return null;
  const reachAt = (x: number, y: number) =>
    Math.max(...edges.map(([a, b, c]) => a * x + b * y + c));
  const steps = Array.from({ length: 41 }, (_, index) => index / 40);
  const near = shown ? 0 : Math.min(...steps.map((at) => reachAt(width, at * height)));
  const far = Math.max(...[0, width].flatMap((x) => [0, height].map((y) => reachAt(x, y))));
  const steepest = Math.max(...edges.map(([a, b]) => Math.hypot(a, b)));
  return {
    edges: Array.from({ length: EDGES }, (_, index) => edges[index] ?? edges[0]).flat(),
    reach: [near, far],
    soft: (1.5 * steepest) / (far - near),
  };
}

type Veil = NonNullable<ReturnType<typeof createVeil>>;
let veil: Veil | null = null;

function createVeil() {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("[mode-change]", gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const uProgress = uniform("uProgress");

  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "mode-veil";

  const draw = (progress: number) => {
    gl.uniform1f(uProgress, progress);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const prepare = (motion: MotionName, next: Mode, scene: Scene) => {
    document.body.append(canvas);
    const { clientWidth: width, clientHeight: height } = canvas;
    const section = sectionUniforms(scene, width, height);
    if (motion === "section" && !section) {
      canvas.remove();
      return false;
    }
    const dpr = motion === "fog" ? 0.5 : Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniform("uRes"), width, height);
    gl.uniform1f(uniform("uDpr"), canvas.width / width);
    gl.uniform1f(uniform("uTime"), scene.time);
    gl.uniform1f(uniform("uFromBottom"), next === "light" ? 1 : 0);
    gl.uniform1i(uniform("uMotion"), Object.keys(motions).indexOf(motion));
    if (section) {
      gl.uniform3fv(uniform("uEdges"), section.edges);
      gl.uniform2fv(uniform("uReach"), section.reach);
    }
    const soft = { section: section?.soft ?? 0, fog: 0.12, columns: 0.003, horizon: 0.1, fade: 0 };
    gl.uniform1f(uniform("uSoft"), Math.max(0.0005, soft[motion]));
    draw(0);
    return true;
  };

  return { canvas, draw, prepare };
}

let running: { animation: Animation; from: Mode; to: Mode } | null = null;

/** 切り替えの途中なら、向かっている先のモードを返す */
export const headingMode = () => running?.to ?? null;

const flip = (mode: Mode): Mode => (mode === "dark" ? "light" : "dark");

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

  const scene = readScene?.();
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const { motion, duration } = settings;
  if (still || motion === "fade" || !scene || !veil?.prepare(motion, next, scene)) {
    apply(next);
    return;
  }

  const { canvas, draw } = veil;
  const animation = canvas.animate([{ opacity: 1 }, { opacity: 1 }], {
    duration,
    easing: modeChange.easing,
    fill: "both",
  });
  const change = { animation, from: flip(next), to: next };
  running = change;
  dataset.modeChange = next;

  const frame = () => {
    if (running !== change) return;
    draw(animation.effect?.getComputedTiming().progress ?? 0);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  // finish イベントは描画の直前に届くので、同じ1枚の中で背景も立体も入れ替わる
  animation.onfinish = () => {
    running = null;
    dataset.modeSettling = "";
    if (change.to !== change.from) apply(change.to);
    canvas.remove();
    animation.cancel();
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        delete dataset.modeSettling;
        if (!running) delete dataset.modeChange;
      }),
    );
  };
}
