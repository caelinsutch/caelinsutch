import * as T from "three";

// Project physical height along the light direction, independently of the
// depth bands used to keep successive discarded sheets in draw order.
const atlas = new T.WebGLRenderTarget(1, 1, {
  minFilter: T.NearestFilter,
  magFilter: T.NearestFilter,
  depthTexture: new T.DepthTexture(1, 1),
});
const size = new T.Vector2();
export const lightUniforms = {
  shadowLayer: { value: atlas.texture },
  shadowDepth: { value: atlas.depthTexture },
  viewport: { value: size },
};
const projection = `
uniform vec2 viewport;
vec2 lightUV(vec3 w){
 return vec2(0.,1.)+(w.xy+vec2(.36,-.49)*w.z)/viewport;
}
`;
export const project =
  projection +
  `
vec3 worldPosition(vec3 v){
 vec3 w=(modelMatrix*vec4(v,1.)).xyz;
 w.z-=900.*floor((modelMatrix[3].z+250.)/900.);
 return w;
}`;
const caster = new T.ShaderMaterial({
  uniforms: lightUniforms,
  side: T.DoubleSide,
  vertexShader:
    project +
    `
 varying float layer;
 void main(){
 layer=floor((modelMatrix[3].z+250.)/900.);
 vec3 w=worldPosition(position);
 gl_Position=vec4(lightUV(w)*2.-1.,-w.z/600.,1.);
 }`,
  fragmentShader:
    "varying float layer; void main(){gl_FragColor=vec4(layer/8.,0.,0.,1.);}",
});
export const shadows =
  projection +
  `
uniform sampler2D shadowDepth,shadowLayer;
uniform float paperLayer;
float blocker(vec2 uv,float h){
 // Lower sheets cannot cast onto paper resting above them.
 if(paperLayer>0. && texture2D(shadowLayer,uv).r*8.+.5<paperLayer) return 0.;
 return (0.5-texture2D(shadowDepth,uv).x)*1200.-h;
}
float occlusion(vec3 w){
 vec2 uv=lightUV(w);
 float gap=blocker(uv,w.z);
 vec2 radius=vec2(12.)/viewport;
 float height=max(0.,gap);
 height=max(height,blocker(uv+radius,w.z));
 height=max(height,blocker(uv-radius,w.z));
 height=max(height,blocker(uv+vec2(radius.x,-radius.y),w.z));
 height=max(height,blocker(uv+vec2(-radius.x,radius.y),w.z));
 if(height<1.) return 0.;
 float penumbra=clamp(height*.145,1.3,23.);
 float occ=0.;
 vec2 d=vec2(1.,0.);
 for(int i=0;i<16;i++){
  float r=(float(i)+.5)/16.;
  d=mat2(-.7374,.6755,-.6755,-.7374)*d;
  float dz=blocker(uv+d*penumbra*sqrt(r)/viewport,w.z);
  occ+=smoothstep(1.8,6.,dz)*(1.-.38*smoothstep(35.,180.,dz));
 }
 return occ/16.;
}`;
const receiver = new T.Mesh(
  new T.PlaneGeometry(2, 2),
  new T.ShaderMaterial({
    uniforms: { ...lightUniforms, paperLayer: { value: 0 } },
    transparent: true,
    depthWrite: false,
    vertexShader:
      "varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,.999,1.);}",
    fragmentShader:
      shadows +
      `
 varying vec2 coord;
 void main(){
 float a=occlusion(vec3((coord-vec2(0.,1.))*viewport,-3.));
 gl_FragColor=vec4(.108,.069,.042,a*.37);
 }`,
  }),
);
receiver.frustumCulled = false;
export function render(
  renderer: T.WebGLRenderer,
  scene: T.Scene,
  camera: T.Camera,
  fringe: T.Mesh,
) {
  if (!scene.children.length && !fringe.visible) {
    renderer.clear();
    return;
  }
  size.set(innerWidth, innerHeight);
  atlas.setSize(Math.ceil(innerWidth * 0.85), Math.ceil(innerHeight * 0.85));
  scene.overrideMaterial = caster;
  renderer.setRenderTarget(atlas);
  renderer.render(scene, camera);
  renderer.setRenderTarget(null);
  scene.overrideMaterial = null;
  scene.add(receiver, fringe);
  renderer.render(scene, camera);
  scene.remove(receiver, fringe);
}
