export function distance(x1, y1, x2 = 0, y2 = 0) {
  return Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2);
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function mapRange(value, inMin, inMax, outMin, outMax) {
  return outMin + ((value - inMin) / (inMax - inMin)) * (outMax - outMin);
}
