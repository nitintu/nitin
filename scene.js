import * as THREE from "three";
import sky from "./art/sky.png";
import peaks from "./art/peaks.png";
import lake from "./art/lake.png";
import pines from "./art/pines.png";
import cliff from "./art/cliff.png";

const hero = document.querySelector("#home");
const stage = document.querySelector(".scene");
const toggle = document.querySelector("#sun");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const vertexShader = `
varying vec2 tex;
void main(){
  tex = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
}`;
const fragmentShader = `
uniform sampler2D art;
uniform float night, seconds;
uniform int layer;
varying vec2 tex;
void main(){
  vec2 p=floor(vec2(tex.x,1.-tex.y)*vec2(720.,350.));
  vec2 uv=tex;
  if(layer==2 && p.y>222. && p.y<270.){
    uv.x+=floor(1.8*sin(p.y*53.+seconds*1.6))/720.;
  }
  vec4 c=texture2D(art,uv);
  if(c.a<0.5) discard;
  vec3 moonlight=vec3(.28,.58,.93)*dot(c.rgb,vec3(.38,.4,.22));
  c.rgb=mix(c.rgb,moonlight,night*.93);
  if(layer==0){
    vec2 q=p-vec2(519.,160.);
    float radius=length(q);
    float stripe=mod(p.y-164.,8.);
    bool gap=p.y>=164. && stripe<=min(5.,floor((p.y-158.)/7.));
    vec3 sun=mix(vec3(1.,.97,.77),vec3(1.,.47,.42),smoothstep(114.,211.,p.y));
    if(radius<=46. && !gap) c.rgb=mix(sun,c.rgb,night);
    if(radius<=46. && length(q-vec2(22.,-13.))>39.) c.rgb=mix(c.rgb,vec3(.8,.95,1.),night);
    c.rgb+=vec3(.25,.17,.11)*exp(-radius*.021);
  }
  float t=clamp((p.x-160.)/290.,0.,1.);
  float fade=(.05+.95*smoothstep(0.,1.,t))*clamp((350.-p.y)/65.,0.,1.);
  c.rgb=mix(vec3(9.,10.,22.)/255.,c.rgb,fade);
  gl_FragColor=c;
}`;

async function mount() {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
  if (!gl) return;
  const renderer = new THREE.WebGLRenderer({ canvas, context: gl });
  renderer.setSize(720, 350, false);
  const camera = new THREE.OrthographicCamera(-360, 360, 175, -175, 1, 1200);
  camera.position.z = 800;
  const scene = new THREE.Scene();
  const loader = new THREE.TextureLoader();
  const textures = await Promise.all(
    [sky, peaks, lake, pines, cliff].map((src) => loader.loadAsync(src)),
  );
  const seconds = { value: 0 },
    night = { value: 0 };
  const geometry = new THREE.PlaneGeometry(720, 350);
  const planes = textures.map((art, i) => {
    art.minFilter = art.magFilter = THREE.NearestFilter;
    art.generateMipmaps = false;
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: { art: { value: art }, night, seconds, layer: { value: i } },
    });
    const plane = new THREE.Mesh(geometry, material);
    plane.position.z = i * 100;
    scene.add(plane);
    return plane;
  });

  // Small glowing pixels drift in front of the trees and scatter near the pointer.
  const sparks = new THREE.BufferGeometry();
  const count = 115;
  const points = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
  const colors = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
  sparks.setAttribute("position", points);
  sparks.setAttribute("color", colors);
  const dust = new THREE.Points(
    sparks,
    new THREE.PointsMaterial({
      vertexColors: true,
      size: 1,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  dust.frustumCulled = false;
  scene.add(dust);
  const seeds = Array.from({ length: count }, (_, i) => ({
    x: Math.random() * 720 - 360,
    y: i < 80 ? Math.random() * 118 + 57 : Math.random() * 94 - 117,
    phase: Math.random() * 10,
  }));
  const target = new THREE.Vector2(),
    offset = new THREE.Vector2();
  const pointer = new THREE.Vector2(999, 999);
  let dark = false,
    visible = false,
    frame = 0,
    last = 0;
  hero.addEventListener("pointermove", (event) => {
    const rect = stage.getBoundingClientRect();
    pointer.set(
      ((event.clientX - rect.left) / rect.width) * 720 - 360,
      175 - ((event.clientY - rect.top) / rect.height) * 350,
    );
    target.set(pointer.x / 360, pointer.y / 175).clampScalar(-1, 1);
  });
  hero.addEventListener("pointerleave", () => {
    target.set(0, 0);
    pointer.set(999, 999);
  });
  function draw(now) {
    frame = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(0.08, (now - last) / 1000);
    if (dt < 0.03 && !reduced.matches) {
      schedule();
      return;
    }
    last = now;
    if (!reduced.matches) seconds.value += dt;
    night.value = THREE.MathUtils.damp(night.value, +dark, 4, dt);
    if (reduced.matches) {
      night.value = +dark;
      offset.set(0, 0);
    } else offset.lerp(target, 1 - Math.exp(-5 * dt));
    planes.forEach((mesh, i) => {
      mesh.position.x = Math.round(-offset.x * i * i * 0.68);
      mesh.position.y = Math.round(-offset.y * i * 1.4);
      mesh.scale.set(1 + i * i * 0.0022, 1 + i * 0.009, 1);
    });
    seeds.forEach(({ x, y, phase }, i) => {
      const t = seconds.value + phase;
      const dx = x - pointer.x,
        dy = y - pointer.y;
      const scatter = reduced.matches
        ? 0
        : Math.exp(-(dx * dx + dy * dy) / 1000);
      const brightness =
        (0.34 + 0.31 * Math.sin(t * 1.6 + i)) * (x < 0 ? 0.32 : 1) + scatter;
      points.setXYZ(
        i,
        x + dx * scatter + Math.sin(t * 0.6) * 5,
        y + dy * scatter + Math.cos(t * 0.5) * 4,
        500,
      );
      colors.setXYZ(
        i,
        brightness,
        brightness * 0.7,
        brightness * (y < 0 ? 0.28 : 1),
      );
    });
    points.needsUpdate = colors.needsUpdate = true;
    renderer.render(scene, camera);
    if (!reduced.matches) schedule();
  }
  function schedule() {
    if (!frame && visible && !document.hidden)
      frame = requestAnimationFrame(draw);
  }
  toggle.onclick = () => {
    dark = !dark;
    toggle.setAttribute("aria-pressed", String(dark));
    toggle.dataset.hint = dark ? "Bring back sunset" : "Switch to night";
    schedule();
  };
  reduced.addEventListener("change", schedule);
  document.addEventListener("visibilitychange", schedule);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(hero);
  canvas.addEventListener("webglcontextlost", () => {
    canvas.hidden = true;
    toggle.hidden = true;
  });
  canvas.addEventListener("webglcontextrestored", () => {
    canvas.hidden = toggle.hidden = false;
    schedule();
  });
  stage.prepend(canvas);
  toggle.hidden = false;
}
mount().catch((error) => console.warn("Using static landscape", error));
