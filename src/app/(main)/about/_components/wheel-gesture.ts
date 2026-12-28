export function createWheelGesture() {
  const SETTLE = 300;
  const PAUSE = 150;
  const SUSTAIN = 5;

  let startedAt = -Infinity;
  let lastTime = -Infinity;
  let direction = 0;
  let smooth = 0;
  let low = 0;
  let count = 0;

  return (deltaY: number, time: number): boolean => {
    if (deltaY === 0) return false;
    const speed = Math.abs(deltaY);
    const paused = time - lastTime > PAUSE;
    const settled = time - startedAt > SETTLE;
    lastTime = time;

    smooth = paused ? speed : smooth * 0.75 + speed * 0.25;

    const turned = Math.sign(deltaY) !== direction && speed > 4;
    const pushedAgain = smooth > low * 1.5 + 8;
    count = settled && !paused && (turned || pushedAgain) ? count + 1 : 0;

    if (paused || (settled && count >= SUSTAIN)) {
      startedAt = time;
      direction = Math.sign(deltaY);
      smooth = speed;
      low = speed;
      count = 0;
      return true;
    }

    low = settled ? Math.min(low, smooth) : smooth;
    return false;
  };
}
