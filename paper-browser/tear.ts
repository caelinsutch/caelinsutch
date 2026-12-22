// Measure each grip from its own starting point. A released sheet relaxes
// visually, but that relaxation must never put broken tabs back in the way.
export function seamProgress(
  initial: number,
  side: number,
  dx: number,
  dy: number,
  width: number,
  height: number,
  below: number,
) {
  const across = Math.max(0, -side * dx) / width;
  const up = Math.max(0, -dy) / height;
  // A downward pull has only the desk margin to work with. Reserve the
  // last fifth for follow-through and cap travel on unusually tall screens.
  const downRange = Math.max(12, Math.min(height * 0.32, below * 0.78));
  const slack = Math.min(12, downRange * 0.18);
  const down = Math.max(0, dy - slack) / (downRange - slack);
  const pull = Math.max(
    across + 0.33 * up,
    0.86 * up + 0.34 * across,
    0.71 * down + 0.42 * across,
  );
  if (initial > 0) {
    const remaining = 48 - initial;
    const reach = Math.min(0.39, remaining * 0.011 + 0.055);
    return initial + Math.floor(remaining * Math.min(1, pull / reach));
  }
  if (pull < 0.185) return 0;
  const stress = (pull - 0.185) * 94;
  let next = 0;
  while (next < 48 && stress >= next + 0.35 * Math.sin(next * 7.52)) next++;
  return next;
}
