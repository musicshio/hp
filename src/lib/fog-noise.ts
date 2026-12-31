/** 霧の濃さを決めるノイズ。値が小さいところほど霧が濃い */
export const FOG_NOISE = `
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

float fogAt(vec2 screen, vec2 res, float time, out vec2 p, out vec2 q) {
  vec2 world = screen - 0.5 * res + vec2(time * 7.0, time * 3.0);

  p = world * 0.0011 * clamp(900.0 / res.x, 1.0, 2.2) + vec2(31.7, 12.4);
  float tt = time * 0.03;
  q = vec2(
    fbm(p + vec2(0.0, tt * 0.7)),
    fbm(p + vec2(5.2, 1.3) - vec2(tt * 0.5, 0.0))
  );
  return fbm(p + 1.6 * q + vec2(tt * 0.2, -tt * 0.15));
}
`;
