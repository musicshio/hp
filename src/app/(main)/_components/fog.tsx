"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform float uDark;
uniform float uFigure;
uniform float uEdgeFade;
uniform vec3 uCutX;
uniform vec3 uCutY;
uniform vec3 uCutOrigin;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + vec2(17.0, 9.0);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 frag = gl_FragCoord.xy / uDpr;
  vec2 screen = vec2(frag.x, uRes.y - frag.y);
  vec2 world = screen - 0.5 * uRes + vec2(uTime * 7.0, uTime * 3.0);

  vec2 p = world * 0.0011 * clamp(900.0 / uRes.x, 1.0, 2.2) + vec2(31.7, 12.4);
  float tt = uTime * 0.03;
  vec2 q = vec2(
    fbm(p + vec2(0.0, tt * 0.7)),
    fbm(p + vec2(5.2, 1.3) - vec2(tt * 0.5, 0.0))
  );
  float f = fbm(p + 1.6 * q + vec2(tt * 0.2, -tt * 0.15));
  float fog = 1.0 - smoothstep(0.28, 0.66, f);

  float fromEdge = min(screen.y, uRes.y - screen.y) / uRes.y;
  fog *= mix(1.0, smoothstep(0.0, 0.1, fromEdge), uEdgeFade);

  float alpha = fog * mix(0.07, 0.09, uDark);
  alpha += (hash(gl_FragCoord.xy) - 0.5) / 255.0;

  bool narrow = uRes.x < 900.0;
  vec2 center = uRes * (narrow ? vec2(0.62, 0.5) : vec2(0.67, 0.5));
  float scale = narrow ? uRes.x * 0.19 : min(uRes.y * 0.23, uRes.x * 0.15);
  vec2 local = (screen - center) / scale;
  vec3 body = abs(uCutOrigin + local.x * uCutX + local.y * uCutY);
  float outside = max(body.x, max(body.y, body.z)) - 1.0;
  float drift = 2.4 + 0.5 * sin(uTime * 0.05);
  float depth = dot(local, vec2(cos(drift), sin(drift)));
  float veil = smoothstep(-0.5, 0.95, depth + 2.2 * (fbm(p * 2.0 + q + vec2(8.3, 2.1)) - 0.47));
  float edge = 1.2 / scale;
  float ink = 1.0 - smoothstep(-mix(edge, 0.5, veil), edge, outside);
  ink *= (1.0 - veil) * uFigure;
  alpha = mix(max(alpha, 0.0), 1.0, ink);
  gl_FragColor = vec4(vec3(uDark) * alpha, alpha);
}
`;

function cutAt(time: number) {
  const a = 0.6 + time * 0.043;
  const b = 0.5 + time * 0.031;
  const [sa, ca, sb, cb] = [Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b)];
  const normal = [sb, -sa * cb, ca * cb];
  const reach = normal.reduce((sum, n) => sum + Math.abs(n), 0);
  const depth = 0.6 * reach * Math.sin(0.9 + time * 0.057);
  return {
    x: [cb, sa * sb, -ca * sb],
    y: [0, ca, sa],
    origin: normal.map((n) => n * depth),
  };
}

export default function Fog() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isTop = usePathname() === "/";
  const figureRef = useRef(isTop ? 1 : 0);
  const redrawRef = useRef(() => {});

  useEffect(() => {
    figureRef.current = isTop ? 1 : 0;
    redrawRef.current();
  }, [isTop]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", { antialias: false });
    if (!canvas || !gl) return;

    const program = gl.createProgram();
    const shaders = [[gl.VERTEX_SHADER, VERT] as const, [gl.FRAGMENT_SHADER, FRAG] as const].map(
      ([type, source]) => {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        return shader;
      },
    );
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(
        "[fog]",
        gl.getProgramInfoLog(program),
        ...shaders.map((s) => gl.getShaderInfoLog(s)),
      );
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const uRes = uniform("uRes");
    const uDpr = uniform("uDpr");
    const uTime = uniform("uTime");
    const uDark = uniform("uDark");
    const uFigure = uniform("uFigure");
    const uEdgeFade = uniform("uEdgeFade");
    const uCutX = uniform("uCutX");
    const uCutY = uniform("uCutY");
    const uCutOrigin = uniform("uCutOrigin");

    const touchScreen = window.matchMedia("(pointer: coarse)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    const targetDark = () => (root.classList.contains("dark") ? 1 : 0);

    let dark = targetDark();
    let figure = figureRef.current;
    let time = 0;
    let last = performance.now();
    let raf = 0;

    const draw = () => {
      gl.uniform2f(uRes, window.innerWidth, window.innerHeight);
      gl.uniform1f(uDpr, canvas.width / window.innerWidth);
      gl.uniform1f(uTime, time);
      gl.uniform1f(uDark, dark);
      gl.uniform1f(uFigure, figure);
      gl.uniform1f(uEdgeFade, touchScreen.matches ? 1 : 0);
      const cut = cutAt(time);
      gl.uniform3fv(uCutX, cut.x);
      gl.uniform3fv(uCutY, cut.y);
      gl.uniform3fv(uCutOrigin, cut.origin);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.5);
      last = now;
      time += dt;
      dark += (targetDark() - dark) * Math.min(1, dt * 3);
      figure += (figureRef.current - figure) * Math.min(1, dt * 5);
      draw();
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      last = performance.now();
      if (reducedMotion.matches) {
        dark = targetDark();
        figure = figureRef.current;
        draw();
      } else {
        raf = requestAnimationFrame(frame);
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw();
    };

    const redraw = () => {
      if (reducedMotion.matches) start();
    };
    redrawRef.current = redraw;
    const modeObserver = new MutationObserver(redraw);

    resize();
    start();
    modeObserver.observe(root, { attributes: true, attributeFilter: ["class"] });
    reducedMotion.addEventListener("change", start);
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(raf);
      redrawRef.current = () => {};
      modeObserver.disconnect();
      reducedMotion.removeEventListener("change", start);
      window.removeEventListener("resize", resize);
      shaders.forEach((shader) => gl.deleteShader(shader));
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="site-enter"
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        zIndex: -1,
        pointerEvents: "none",
      }}
    />
  );
}
