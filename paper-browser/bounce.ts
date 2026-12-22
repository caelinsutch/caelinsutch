// CSS pixels and seconds. The simulation tracks the ground point separately
// from the projected center so throws can arc without changing aim.
export const rise = 0.62;
export const radius = 0.063;
export const gravity = 2380;
export function launch(speed: number, width: number) {
  if (speed < 125) return 0;
  return Math.min(Math.sqrt(2 * gravity * width * 0.167), 180 + speed * 0.34);
}
export function magnification(z: number, width: number) {
  return 1 + Math.min(0.19, (z / width) * 1.06);
}
type Body = {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  spin: number;
  bounce: number;
  impactX: number;
  impactY: number;
};
export function bounce(
  p: Body,
  dt: number,
  width: number,
  left: number,
  top: number,
  right: number,
  bottom: number,
  impact: (speed: number, wall: boolean) => void,
) {
  const r = radius * width;
  const airborne = p.z > 0 || p.vz > 0;
  const drag = Math.exp(-dt * (airborne ? 0.26 : 1.98));
  p.vx *= drag;
  p.vy *= drag;
  p.spin *= drag;
  const lastY = p.y;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.z += (p.vz - gravity * dt * 0.5) * dt;
  p.vz -= gravity * dt;
  if (p.z <= 0) {
    const speed = -p.vz;
    p.z = 0;
    p.vz = speed > 112 ? speed * 0.64 : 0;
    if (speed > 95) {
      impact(speed, false);
      p.bounce = Math.min(0.16, speed * 0.00021);
      p.impactX = 0;
      p.impactY = 1;
      p.vx *= 0.945;
      p.vy *= 0.945;
    }
  }
  const reach = r * magnification(p.z, width);
  const minX = left + reach,
    maxX = right - reach;
  const minY = top + reach + p.z * rise,
    maxY = bottom - reach + p.z * rise;
  const wallX = p.x < minX ? -1 : p.x > maxX ? 1 : 0;
  const wallY = p.y < minY ? -1 : p.y > maxY ? 1 : 0;
  if (wallX) p.x = wallX < 0 ? minX : maxX;
  if (wallY) p.y = wallY < 0 ? minY : maxY;
  // Reflect the screen-space velocity at the ceiling, including the climb.
  const speedX = Math.max(0, p.vx * wallX);
  const speedY = Math.max(0, (p.vy - p.vz * rise) * wallY);
  const speed = Math.hypot(speedX, speedY);
  if (speed > 0) {
    if (speedX) p.vx *= -0.84;
    if (speedY) {
      if (wallY < 0 && p.vz > 0) p.vz *= -0.38;
      p.vy = -wallY * Math.min(speedY * 0.81, Math.abs(p.vy) * 0.84 + 140);
    }
    if (speed > 55) {
      p.bounce = Math.min(0.19, speed * 0.00015);
      p.impactX = speedX > speedY ? 1 : 0;
      p.impactY = 1 - p.impactX;
      if (wallY >= 0 && p.z < 8 && speed > 380)
        p.vz = Math.max(p.vz, Math.min(510, speed * 0.245));
      p.spin *= -0.68;
      impact(speed, true);
    }
  }
  if (p.z < 15 && p.x > 0 && p.x < width && lastY >= r && p.y < r) {
    p.y = r;
    p.vy = Math.abs(p.vy) * 0.74;
    if (p.vy > 120) p.vz = Math.max(p.vz, Math.min(310, p.vy * 0.36));
    impact(p.vy, true);
  }
  if (p.z === 0 && p.vz === 0 && Math.hypot(p.vx, p.vy) < 8)
    p.vx = p.vy = p.spin = 0;
}
