import { rise, magnification } from "./bounce";
import { paperStock } from "./stock";
import { SheetSolver, Crush } from "./mechanics";
import { lightUniforms, shadows, project } from "./light";
import * as T from "three";
import { random } from "./pages";
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const scene = new T.Scene(),
  camera = new T.OrthographicCamera(0, 1, 0, -1, 0.1, 20000);
camera.position.z = 10000;
export const renderer = new T.WebGLRenderer({
  alpha: true,
  antialias: true,
  preserveDrawingBuffer: location.search.includes("film"),
});
renderer.setClearColor(0x000000, 0);
document.body.append(renderer.domElement);
export let W = 900,
  H = 546,
  X = 0,
  Y = 0;
export function layout() {
  const r = document.querySelector("section")!.getBoundingClientRect();
  W = r.width;
  H = r.height;
  X = r.x;
  Y = r.y;
  camera.right = innerWidth;
  camera.bottom = -innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.setSize(innerWidth, innerHeight);
}
const cols = 96,
  rows = 60;
export class Paper {
  geo = new T.PlaneGeometry(1, 1, cols, rows);
  mesh: T.Mesh<T.PlaneGeometry, T.ShaderMaterial>;
  damage = 0;
  loose = false;
  ball = 0;
  crushing = false;
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  z = 0;
  vz = 0;

  spin = 0;
  dx = 0;
  dy = 0;
  tx = 0;
  ty = 0;
  gx = 0;
  gy = 0;
  wave = 0;
  pivotX = 0;
  pivotY = 0;
  frozen = false;
  solver = new SheetSolver(cols, rows);
  crunch: Crush;
  lift = 0;
  liftSpeed = 0;
  dragX = 0;
  dragY = 0;
  anchorX = 0;
  anchorY = 0;
  impulse = 0;
  phase = 0;
  bounce = 0;
  impactX = 0;
  impactY = 1;
  roll = new T.Quaternion();
  tumble(vx: number, vy: number, dt: number) {
    const axis = new T.Vector3(vy, vx, this.spin * W * 0.038);
    const rate = axis.length() / (W * 0.064);
    if (rate > 0.01)
      this.roll.premultiply(
        new T.Quaternion().setFromAxisAngle(axis.normalize(), dt * rate),
      );
  }
  edge: number[] = [];
  constructor(
    public side: number,
    image: HTMLImageElement,
    offset: number,
    seed: number,
  ) {
    const rng = random(seed);
    const map = new T.Texture(image);
    map.needsUpdate = true;
    map.anisotropy = 4;
    map.repeat.y = 1092 / image.height;
    map.offset.y = 1 - map.repeat.y - (offset * 2) / image.height;
    const mat = new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: {
        ...lightUniforms,
        paperLayer: { value: 0 },
        map: { value: map },
        stock: { value: paperStock },
        crop: { value: new T.Vector2(map.repeat.y, map.offset.y) },
        crush: { value: 0 },
      },
      vertexShader:
        project +
        `
 varying vec2 crease; varying vec2 v; varying vec3 p; varying vec3 normalSmooth;
 attribute vec2 foldMask;
 void main(){
 crease=foldMask;v=uv;
 normalSmooth=mat3(modelViewMatrix)*normal;
 p=worldPosition(position);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
      fragmentShader:
        shadows +
        `
 varying vec2 crease; varying vec2 v;varying vec3 p;varying vec3 normalSmooth;
 uniform sampler2D stock;uniform sampler2D map;uniform vec2 crop;uniform float crush;
 void main(){
 vec3 facet=normalize(cross(dFdx(p),dFdy(p)));
 vec3 n=normalize(mix(normalize(normalSmooth)*(gl_FrontFacing?1.:-1.),facet,.05+.95*crush));
 vec3 col=texture2D(map,vec2(v.x,v.y*crop.x+crop.y)).rgb;
 vec2 stockUV=vec2(v.x,1.-(1.-v.y)*546./900.);
 vec3 paper=texture2D(stock,stockUV).rgb;
 float pressed=smoothstep(.48,.94,crush);
 float back=gl_FrontFacing?0.:1.;
 // Pale reverse on tucked flaps, with bits of ink left on convex faces.
 float tuck=smoothstep(.25,.7,abs(crease.y))*pressed;
 col=mix(col,vec3(.99,.973,.926),tuck*.88);
 // Thin, cool reverse with softly transmitted ink.
 if(!gl_FrontFacing){
   vec3 ink=1.-col;
   col=vec3(.995,.989,.967)-mix(ink,vec3(dot(ink,vec3(.21,.72,.07))),.35)*.105;
 }
 col*=mix(vec3(1.),paper,.41+.11*back);
 vec3 L=normalize(vec3(-.53,.62,1.));
 float light=dot(n,L);
 float shade=(light-L.z)*(.38+.14*crush);
 float glint=pow(max(0.,dot(normalize(L+vec3(0.,0.,1.)),n)),32.);
 vec2 edge=min(v,1.-v)*vec2(900.,546.);
 float rim=1.-smoothstep(.05,.86,min(edge.x,edge.y));
 col=mix(col,vec3(1.,.987,.96),rim*.6);
 float grazing=pow(1.-clamp(n.z,0.,1.),4.);
 col=col*(1.+shade)+glint*.028+max(0.,shade)*.19;
 col+=vec3(.16,.151,.138)*grazing*(1.-pressed);
 col*=1.-.31*occlusion(p);
 col*=1.-.29*crease.x*pressed;
 col+=.033*pressed*(1.-crease.x);
 gl_FragColor=vec4(col,1.);
 }`,
    });
    this.mesh = new T.Mesh(this.geo, mat);
    this.mesh.frustumCulled = false;
    scene.add(this.mesh);
    for (let j = 0; j <= cols; j++) this.edge.push(rng() * 3);
    this.crunch = new Crush(cols, rows, seed);
    this.geo.setAttribute(
      "foldMask",
      new T.BufferAttribute(this.crunch.creases, 2),
    );
  }
  dispose() {
    this.mesh.removeFromParent();
    this.mesh.material.uniforms.map.value.dispose();
    this.mesh.material.dispose();
    this.geo.dispose();
  }
  update(layer: number, dt: number) {
    this.mesh.material.uniforms.paperLayer.value = layer;
    const stretch = this.bounce;
    const scale = magnification(this.z, W);
    this.mesh.scale.set(
      scale * (1 + stretch * (0.5 - this.impactX * 1.5)),
      scale * (1 + stretch * (0.5 - this.impactY * 1.5)),
      scale * (1 + stretch * 0.32),
    );
    if (this.ball === 1 && this.frozen) {
      this.mesh.position.set(
        X + this.x,
        -Y - this.y + this.z * rise,
        layer * 900 + this.z + W * 0.064 * this.ball,
      );
      this.mesh.quaternion.copy(this.roll);
      return;
    }
    this.frozen = this.ball === 1;
    const a = this.geo.attributes.position;
    // Outward motion tensions the grasped corner without flipping the entire mesh.
    const inward = Math.min(0, this.dx * this.side) * this.side;
    const upward = Math.min(0, this.dy);
    const down = Math.max(0, this.dy);
    const len = Math.hypot(inward, upward) || 0.001,
      nx = inward / len,
      ny = upward / len;
    const baseRadius = Math.min(len / Math.PI, W * 0.061);
    const k = this.ball;
    this.mesh.material.uniforms.crush.value = k;
    this.mesh.position.set(
      X + this.x,
      -Y - this.y + this.z * rise,
      layer * 900 + this.z + W * 0.064 * this.ball,
    );
    if (k === 1) this.mesh.quaternion.copy(this.roll);
    if (k) {
      this.crunch.prepare(k);
      const ox = k === 1 ? 0 : this.pivotX,
        oy = k === 1 ? 0 : this.pivotY;
      for (let j = 0; j < a.count; j++) {
        const [x, y, z] = this.crunch.fold(j, W, k);
        a.setXYZ(j, x + ox, -y - oy, z);
      }
      this.finishMesh();
      return;
    }
    const frac = this.damage / 48;
    const flex = clamp(len / (W * 0.28));
    const bow = flex * W * 0.021;
    const pos = (u: number, v: number, edge: number) => {
      let x = u * W,
        y = v * H,
        z = 0;
      const dist = (x - this.gx) * nx + (y - this.gy) * ny;
      const tangent = ((x - this.gx) * ny - (y - this.gy) * nx) / W;
      const radius =
        baseRadius * (0.83 + 0.22 * Math.sin(2.8 * tangent * this.side + 0.38));
      const d = len * 0.5 - dist + bow * tangent * tangent;
      const arc = clamp(d / radius, -Math.PI / 2, Math.PI / 2);
      const move =
        d > (radius * Math.PI) / 2
          ? 2 * d
          : d < (-radius * Math.PI) / 2
            ? 0
            : d + radius * (Math.PI / 2 - Math.cos(arc));
      const across = this.side > 0 ? 1 - u : u;
      const released = clamp((frac - across) * 3.7);
      const free = this.loose ? 1 : released * released * (3 - 2 * released);
      const pin = free + (1 - free) * clamp(v * 2.1);
      const tension = free * (1 - v) ** 2.25;
      const ridge =
        Math.exp(-((across - frac + 0.075) ** 2) * 105) * (1 - v) ** 3;
      const flutter =
        this.wave * Math.sin(9 * u + 3 * v - this.phase) * (1 - v);
      x += nx * move * pin + this.dx * 0.073 * tension + flutter * 0.37;
      y +=
        ny * move * pin +
        (-upward * 0.114 + Math.abs(this.dx) * 0.038) * tension +
        (v === 0 ? (4 - edge) * free : 0) +
        flutter * 0.47;
      z =
        radius * (1 + Math.sin(arc)) * pin +
        Math.min(len * 0.16, 68) * tension +
        bow *
          pin *
          (Math.sin(Math.PI * v) * 0.86 + 0.42 * Math.sin(u * 5 + v * 2) * v) +
        flutter;
      if (!this.loose) {
        if (down > 0) {
          // Fan away from the moving last pin. Keep the held edge nearly
          // straight and let the unbound part of the seam tilt and lift.
          const fan = clamp(1 - across / Math.max(0.08, frac));
          const load = fan * (1 - v) + v * (1 - across) ** 1.7;
          y += down * load;
          x += this.side * down * (1 - v) * free * 0.34;
          z += down * pin * (0.18 * load + 0.33 * Math.sin(Math.PI * v) * fan);
        }
        z += ridge * (this.impulse + bow * 0.6) * pin;
        y += ridge * pin * this.impulse * 0.49;
      } else {
        const r2 =
          ((x - this.anchorX) ** 2 + (y - this.anchorY) ** 2) / (W * W);
        const tent = Math.exp(-r2 * 7);
        x -= this.dragX * (1 - tent);
        y -= this.dragY * (1 - tent);
        z +=
          this.lift * (0.09 + 0.91 * tent) +
          Math.sin(this.phase + u * 4 + v * 6) *
            Math.hypot(this.dragX, this.dragY) *
            0.32;
      }
      z = Math.max(0, z);
      return [x, y, z];
    };
    const [px, py] = pos(this.gx / W, this.gy / H, 0);
    const ex = this.loose ? 0 : this.gx + this.dx - px,
      ey = this.loose ? 0 : this.gy + this.dy - py;
    for (let j = 0; j < a.count; j++) {
      const col = j % (cols + 1),
        row = Math.floor(j / (cols + 1)),
        u = col / cols,
        v = row / rows;
      let [x, y, z] = pos(u, v, this.edge[col]);
      const influence =
        clamp(v * 2) *
        Math.exp(-5 * ((u - this.gx / W) ** 2 + (v - this.gy / H) ** 2));
      x += ex * influence;
      y += ey * influence;
      const grip = clamp(
        (this.loose
          ? Math.hypot(x - this.anchorX, y - this.anchorY)
          : Math.hypot(u * W - this.gx, v * H - this.gy)) /
          (W * 0.12) -
          0.2,
      );
      const pin =
        row === 0 && !this.loose && (this.side > 0 ? 1 - u : u) >= frac;
      this.solver.weights[j] = pin ? 0 : grip;
      a.setXYZ(j, x, -y, z);
    }
    this.solver.solve(a.array as Float32Array, W, dt);
    this.finishMesh();
  }
  private finishMesh() {
    const a = this.geo.attributes.position;
    this.geo.computeVertexNormals();
    a.needsUpdate = true;
    this.geo.computeBoundingSphere();
  }
}
