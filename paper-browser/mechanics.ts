import { random } from "./pages";

const sat = (x: number) => Math.max(0, Math.min(x, 1));
const ease = (x: number) => {
  x = sat(x);
  return x * x * (3 - 2 * x);
};
// Six oblique creases bend separate flaps over the grip, in three beats.
// Each squeeze starts from the settled geometry of the previous one.
export class Crush {
  lines: { x: number; y: number; angle: number; reach: number }[] = [];
  shell: Float32Array;
  creases: Float32Array;
  source = new Float32Array();
  private radii: number[] = [];
  private gather = 0;
  private pinch = 0;
  private settle = 0;
  private twist = 0;
  constructor(cols: number, rows: number, seed: number) {
    const rng = random(seed * 13007);
    for (let i = 0; i < 6; i++) {
      const angle = [0, 3, 1.65, 4.72, 0.83, 3.94][i] + rng() * 0.81 - 0.405;
      this.lines.push({
        x: Math.cos(angle),
        y: Math.sin(angle),
        reach: 0.68 + rng() * 0.56,
        angle: 0,
      });
    }
    // Unequal intersecting planes pinch the skin into valleys and
    // overhanging lips. Use direction-space so the longitudinal seam closes.
    const planes = Array.from({ length: 16 }, () => {
      const az = rng() * 2 * Math.PI,
        sy = rng() * 2 - 1,
        r = Math.sqrt(1 - sy * sy);
      return {
        x: Math.cos(az) * r,
        y: sy,
        z: Math.sin(az) * r,
        offset: (rng() - 0.5) * 1.42,
        depth: 0.095 + rng() * 0.16,
        lean: rng() > 0.5 ? 1 : -1,
      };
    });
    const count = (cols + 1) * (rows + 1);
    this.shell = new Float32Array(count * 3);
    this.creases = new Float32Array(count * 2);
    for (let j = 0; j < count; j++) {
      const lon = ((j % (cols + 1)) / cols) * 2 * Math.PI;
      const lat = (Math.floor(j / (cols + 1)) / rows - 0.5) * Math.PI;
      const x = Math.cos(lon) * Math.cos(lat),
        y = Math.sin(lat),
        z = -Math.sin(lon) * Math.cos(lat);
      let dx = 0,
        dy = 0,
        dz = 0,
        valley = 0,
        lip = 0,
        turn = 0;
      for (const plane of planes) {
        const d = plane.x * x + plane.y * y + plane.z * z - plane.offset;
        const width = 0.165 + plane.depth * 0.21;
        const fold = sat(1 - Math.abs(d) / width);
        if (!fold) continue;
        const sharp = fold * fold;
        const shear = plane.lean * sharp * plane.depth * 0.86;
        dx += shear * plane.x;
        dy += shear * plane.y;
        dz += shear * plane.z;
        valley += sharp * plane.depth;
        lip +=
          sat(1 - Math.abs(d * plane.lean - 0.11) / 0.078) * plane.depth * 0.41;
        turn += fold * plane.lean;
      }
      const broad =
        0.077 * Math.sin(4 * x + 2 * y) * Math.cos(5 * z) +
        0.047 * Math.sin(y * 7 - z * 3);
      const r =
        (0.068 * (1 + broad - Math.min(0.31, valley) + Math.min(0.15, lip))) /
        Math.hypot(x + dx, y + dy, z + dz);
      this.shell.set(
        [(x + dx) * r * 1.04, (y + dy) * r * 0.975, (z + dz) * r],
        3 * j,
      );
      this.creases.set([sat(valley * 3.8), turn], 2 * j);
    }
  }
  // Freeze the actual lifted surface when the hand closes. Retain each
  // vertex's material coordinates across the folds, even for a corner grip.
  begin(positions: Float32Array, w: number, px: number, py: number) {
    const a = (this.source = new Float32Array(positions.length));
    for (let i = 0; i < a.length; i += 3) {
      a[i] = (positions[i] - px) / w;
      a[i + 1] = (-positions[i + 1] - py) / w;
      a[i + 2] = positions[i + 2] / w;
    }
    // Place each hinge relative to the paper available on that side.
    this.radii = this.lines.map((axis, i) => {
      let extent = 0;
      for (let j = 0; j < a.length; j += 3)
        extent = Math.max(extent, a[j] * axis.x + a[j + 1] * axis.y);
      return Math.max(
        0.064,
        Math.min(i < 2 ? 0.31 : i < 4 ? 0.177 : 0.11, extent * 0.46) *
          (0.78 + 0.22 * axis.reach),
      );
    });
  }
  prepare(k: number) {
    this.pinch = ease(k / 0.23);
    this.gather = ease((k - 0.49) / 0.44);
    this.twist =
      0.14 * ease(k / 0.32) -
      0.22 * ease((k - 0.29) / 0.34) +
      0.08 * ease((k - 0.62) / 0.38);
    this.settle = 1 - 0.061 * Math.sin(Math.PI * sat((k - 0.86) / 0.14));
    const starts = [0.018, 0.096, 0.26, 0.347, 0.51, 0.592];
    for (let i = 0; i < 6; i++) {
      this.lines[i].angle =
        ease((k - starts[i]) / (i < 2 ? 0.332 : 0.3)) * (i % 2 ? 2.23 : 2.46);
    }
  }
  fold(j: number, w: number, k: number) {
    const q = j * 3;
    const sx = this.shell[q],
      sy = this.shell[q + 1],
      sz = this.shell[q + 2];
    if (k === 1) return [sx * w, sy * w, sz * w];
    let x = this.source[q],
      y = this.source[q + 1],
      z = this.source[q + 2];
    const dist = Math.hypot(x, y);
    const phi = Math.atan2(y, x);
    // Gather into a fan of uneven ridges around the pinch. Leave the
    // extreme tips trailing so each overhang rolls across the printed face.
    const pleat = Math.abs(
      Math.sin(phi * 4 + dist * 3 + 0.64 * Math.sin(phi * 3 + dist * 4)),
    );
    const pinch = this.pinch * sat(dist * 8);
    const pull = 1 - pinch * (0.12 + 0.12 * pleat);
    x *= pull;
    y *= pull;
    z = z * (1 - 0.6 * this.pinch) + pinch * (0.09 * pleat - 0.027);
    for (let i = 0; i < 6; i++) {
      const axis = this.lines[i];
      if (!axis.angle) continue;
      const along = y * axis.x - x * axis.y;
      const across =
        x * axis.x +
        y * axis.y -
        this.radii[i] +
        0.012 * Math.sin(13 * along + i);
      if (across <= 0) continue;
      // Wrap along a rounded hinge rather than multiplying each vertex
      // by a different angle. The straight section keeps its length.
      const radius = 0.024;
      const angle = Math.min(axis.angle, across / radius);
      const tail = across - radius * angle;
      const c = Math.cos(angle),
        s = Math.sin(angle);
      const shift = radius * s + tail * c - across - z * s;
      x += axis.x * shift;
      y += axis.y * shift;
      z = Math.max(-0.025, radius * (1 - c) + tail * s + z * c);
    }
    // Close around a solid core. Sweep each flap onto its destination
    // along an arc instead of shrinking through the center and growing back.
    const t = this.gather;
    const a = this.twist;
    const scale = 1 - 0.15 * this.pinch - 0.16 * ease((k - 0.3) / 0.32);
    const rx = (x * Math.cos(a) - y * Math.sin(a)) * scale;
    const ry = (y * Math.cos(a) + x * Math.sin(a)) * scale;
    const rz = z * scale;
    const length = Math.hypot(rx, ry, rz);
    const end = Math.hypot(sx, sy, sz);
    const radius = (length * (1 - t) + end * t) * this.settle;
    const mix = t * (1 + 0.16 * (1 - t) * Math.sin(phi * 3));
    const start = (1 - mix) / Math.max(0.00001, length);
    const finish = mix / end;
    x = rx * start + sx * finish;
    y = ry * start + sy * finish;
    z = rz * start + sz * finish;
    const norm = (radius * w) / Math.max(0.18, Math.hypot(x, y, z));
    return [x * norm, y * norm, z * norm];
  }
}

// Project structural, shear and long-range bend constraints onto the
// cylindrical target. Hold the seam and the material around the grip fixed.
export class SheetSolver {
  last: Float32Array;
  velocity: Float32Array;
  weights: Float32Array;
  links: Int32Array;
  lengths: Float32Array;
  active = false;
  constructor(
    public cols: number,
    public rows: number,
  ) {
    const count = (cols + 1) * (rows + 1);
    this.last = new Float32Array(count * 3);
    this.velocity = new Float32Array(count * 3);
    this.weights = new Float32Array(count);
    const edges = [],
      rest = [];
    for (let y = 0; y <= rows; y++)
      for (let x = 0; x <= cols; x++) {
        const j = y * (cols + 1) + x;
        for (const [dx, dy] of [
          [1, 0],
          [0, 1],
          [1, 1],
          [-1, 1],
          [3, 0],
          [0, 3],
        ]) {
          if (x + dx > cols || x + dx < 0 || y + dy > rows) continue;
          edges.push(j * 3, (j + dy * (cols + 1) + dx) * 3);
          rest.push(Math.hypot(dx / cols, ((dy / rows) * 546) / 900));
        }
      }
    this.links = new Int32Array(edges);
    this.lengths = new Float32Array(rest);
  }
  solve(a: Float32Array, w: number, dt: number) {
    const { weights, links, lengths, last, velocity } = this;
    if (!this.active) {
      last.set(a);
      velocity.fill(0);
      this.active = true;
    }
    const f = Math.min(3, dt * 60);
    for (let j = 0; j < a.length; j++) {
      const difference = last[j] - a[j];
      const lag = Math.max(
        -w * 0.043,
        Math.min(w * 0.043, difference + velocity[j] * f),
      );
      a[j] += lag * weights[Math.floor(j / 3)] * Math.exp(-0.53 * f);
    }
    for (let pass = 0; pass < 3; pass++) {
      for (let q = 0; q < lengths.length; q++) {
        const e = pass === 1 ? lengths.length - 1 - q : q;
        const i = links[e * 2],
          j = links[e * 2 + 1];
        const x = a[j] - a[i],
          y = a[j + 1] - a[i + 1],
          z = a[j + 2] - a[i + 2];
        const len = Math.sqrt(x * x + y * y + z * z) || 1;
        const pull = 1 - (lengths[e] * w) / len;
        const factor =
          pull * (lengths[e] > 0.025 ? 0.13 : pull > 0 ? 0.415 : 0.24);
        const left = factor * weights[i / 3],
          right = factor * weights[j / 3];
        a[i] += x * left;
        a[i + 1] += y * left;
        a[i + 2] += z * left;
        a[j] -= x * right;
        a[j + 1] -= y * right;
        a[j + 2] -= z * right;
      }
    }
    // Damp grid-scale kinks along a compressed edge while preserving the
    // broader bend. Boundary vertices smooth only along their own edge.
    const stride = (this.cols + 1) * 3;
    for (let pass = 0; pass < 2; pass++) {
      for (let y = 0; y <= this.rows; y++) {
        for (let x = 0; x <= this.cols; x++) {
          const i = y * stride + x * 3;
          const strength = weights[i / 3] * 0.19;
          for (let j = i; j < i + 3; j++) {
            const horizontal =
              x && x < this.cols ? a[j - 3] + a[j + 3] - 2 * a[j] : 0;
            const vertical =
              y && y < this.rows ? a[j - stride] + a[j + stride] - 2 * a[j] : 0;
            a[j] += strength * (horizontal + vertical);
          }
        }
      }
    }
    for (let j = 0; j < a.length; j++) {
      velocity[j] = ((a[j] - last[j]) * 0.63) / Math.max(0.5, f);
      last[j] = a[j];
    }
  }
}
