// The optional 3D world. Bundled with Three.js and downloaded only when switched on.
// Shares projects, showProject, uses, hubs and other globals with the page scripts.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import art from "project-art";
import { CHART, chartShown, makeStarmap } from "./starmap.js";

const room = document.querySelector("#deep");
const stage = room.querySelector(".stage");
const canvas = stage.querySelector("canvas");
const tip = stage.querySelector(".tip");
const captions = stage.querySelector(".captions");
const tags = stage.querySelector(".tags");
const dots = stage.querySelector(".dots");
const { damp, lerp, smoothstep, clamp } = THREE.MathUtils;

// Camera stops: scroll position, x, y, z.
const path = [
  [0, 0, 15, 40],
  [0.1, 0, 17, -8],
  [0.16, 0, 17, -42],
  [0.5, 0, 17, -218],
  [0.56, -4, 18, -232],
  [0.64, 4, 18, -262],
  [0.72, -4, 18, -292],
  [0.78, 0, 21, -338],
  [0.885, 0, 21, -341],
  [1, 0, 15, -402],
];
function along(t) {
  const i = Math.max(
    1,
    path.findIndex((stop) => stop[0] >= t),
  );
  const a = path[i - 1],
    b = path[i];
  const k = clamp((t - a[0]) / (b[0] - a[0]), 0, 1);
  return [1, 2, 3].map((n) => lerp(a[n], b[n], k));
}
// 0 is sunset or dawn, 1 is deep night.
// A visitor who picked a mode keeps the sun or the moon for the whole trip.
const nightAt = (t) =>
  ({ dark: 1, light: 0 })[root.dataset.mode] ??
  smoothstep(t, 0.14, 0.4) * (1 - smoothstep(t, 0.76, 1));

const bumps = (x, z) =>
  Math.sin(x * 0.11 + z * 0.05) * 0.5 +
  Math.sin(x * 0.23 - z * 0.13 + 2) * 0.3 +
  Math.sin(z * 0.31 + x * 0.07) * 0.2;
const ground = (x, z) => {
  const side = Math.max(0, Math.abs(x + Math.sin(z * 0.03) * 7) - 11);
  return -2 + Math.pow(side, 1.25) * 0.34 + bumps(x, z) * Math.min(9, side);
};

let renderer, composer, bloom, warp, finish, scene, camera;
let textures = {};
let sky, water, sun, hemisphere, fog;
let glow = 0;
let title, gallery, islands, starmap, alien, ship, dust, sparksPool;
let flats, gates, gems, dawnFog, darkFog;
let look3d = null,
  stale = true,
  touring = false;
let running = 0,
  before = 0,
  place = 0,
  velocity = 0,
  clock = 0,
  hovered = null,
  slow = 0,
  lean = false;
const pointer = new THREE.Vector2(0, 0),
  soft = new THREE.Vector2(0, 0),
  // Extra turn from dragging. It eases back once released.
  gaze = { x: 0, y: 0, goalX: 0, goalY: 0 },
  mouse = { x: 0, y: 0, active: false };
const ray = new THREE.Raycaster();
const dummy = new THREE.Object3D();
const colour = new THREE.Color();
const cube = new THREE.BoxGeometry(1, 1, 1);
let targets = [];
// The ground swells under the pointer and ripples outwards from a click.
const swell = {
  at: { value: new THREE.Vector3(0, 0, 999) },
  ring: { value: new THREE.Vector4(0, 0, 0, 99) },
};
const rippling = (material) => {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.swellAt = swell.at;
    shader.uniforms.swellRing = swell.ring;
    shader.vertexShader =
      "uniform vec3 swellAt; uniform vec4 swellRing;\n" +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        `vec4 mvPosition=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          mvPosition=instanceMatrix*mvPosition;
          vec2 middle=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xz;
        #else
          vec2 middle=(modelMatrix*mvPosition).xz;
        #endif
        float near=length(middle-swellAt.xz)/11.;
        float out_=length(middle-swellRing.xy)-swellRing.w*46.;
        mvPosition.y+=exp(-near*near)*3.4+exp(-out_*out_*.018)*5.*max(0.,1.-swellRing.w*.55);
        mvPosition=modelViewMatrix*mvPosition;
        gl_Position=projectionMatrix*mvPosition;`,
      );
  };
  return material;
};

// Building pieces, all about one unit wide.
const shapes = {
  cube: () => cube,
  round: () => new RoundedBoxGeometry(1, 1, 1, 3, 0.22),
  ball: () => new THREE.IcosahedronGeometry(0.62, 2),
  hex: () => new THREE.CylinderGeometry(0.58, 0.58, 1, 6),
  gem: () => new THREE.OctahedronGeometry(0.72),
  cone: () => new THREE.ConeGeometry(0.6, 1, 14),
  pyramid: () => new THREE.ConeGeometry(0.7, 1, 4),
  ring: () => new THREE.TorusGeometry(0.42, 0.16, 8, 18),
  torus: () => new THREE.TorusKnotGeometry(0.36, 0.13, 40, 7),
  plate: () => new THREE.CylinderGeometry(0.6, 0.6, 0.35, 20).rotateX(1.571),
  tube: () => new THREE.CylinderGeometry(0.5, 0.5, 1, 14),
  capsule: () => new THREE.CapsuleGeometry(0.34, 0.42, 4, 12),
  paper: () => new THREE.BoxGeometry(1, 1, 0.12),
};

// Surface for solid things. "Basic" kinds ignore the lights.
function skinMaterial(options = {}) {
  const { finish: kind } = look3d.recipe;
  const glow = options.glow;
  delete options.glow;
  if (kind === "flat") return new THREE.MeshBasicMaterial(options);
  if (kind === "wire")
    return new THREE.MeshBasicMaterial({ ...options, wireframe: true });
  const lit = glow ? { emissive: glow, emissiveIntensity: 0.4 } : {};
  if (kind === "toon")
    return new THREE.MeshToonMaterial({ ...options, ...lit });
  if (kind === "neon")
    return new THREE.MeshLambertMaterial({
      ...options,
      emissive: glow ?? look3d.accents[0],
      emissiveIntensity: glow ? 0.9 : 0.16,
      flatShading: true,
    });
  if (kind === "matte")
    return new THREE.MeshLambertMaterial({ ...options, ...lit });
  const phong = {
    gloss: { shininess: 90, specular: "#ffffff" },
    metal: { shininess: 45, specular: look3d.accents[1] },
    clay: { shininess: 12, specular: "#555555" },
    glass: {
      shininess: 120,
      specular: "#ffffff",
      transparent: true,
      opacity: 0.62,
    },
  }[kind];
  return new THREE.MeshPhongMaterial({ ...phong, ...options, ...lit });
}

// Turn the page's colours into a world. The pixel style keeps its painted palette.
function readLook() {
  const skin = skinNow();
  const { light, bg, surface, text, recipe } = skin;
  const [one, two, three] = skin.accents;
  const mix = (a, b, k) => toHex(mixColors(a, b, k));
  if (skin.original)
    return {
      ...skin,
      accents: ["#b69aff", "#ffbc86", "#64e4b0"],
      warm: ["#1a1238", "#4a2467", "#a84a7c", "#ff8f73", "#ffd39a"],
      cold: ["#05060f", "#0a1026", "#101b3f", "#1b2f60", "#31518a"],
      sunTop: "#ffe68c",
      sunFoot: "#ff5c33",
      fog: ["#c9607c", "#14224a"],
      beams: ["#ffb08a", "#7fb2ff"],
      bounce: ["#ffd0c0", "#35205f"],
      fill: "#9a86ff",
      land: ["#33275f", "#a56a9d"],
      plants: ["#2a3f63", "#2a3f63", "#2a3f63"],
      water: ["#241a4d", "#ff9a78", "#4a78c0"],
      name: ["#b69aff", "#ffffff"],
      label: ["#0d0e1dcc", "#faf9ff"],
      rock: ["#5b4688", "#5fae8d"],
      block: ["#7c5fd6", "#4a2f9c", "#c79bff"],
      dust: palette,
    };
  const dark = mixColors(bg, black, 0.45);
  const pale = mixColors(bg, white, 0.6);
  // Bright worlds stay bright and drift towards a second colour half way along.
  const warm = light
    ? [
        mix(bg, one, 0.42),
        mix(bg, one, 0.26),
        mix(bg, two, 0.16),
        mix(pale, two, 0.12),
        toHex(pale),
      ]
    : [
        toHex(dark),
        mix(bg, one, 0.14),
        mix(bg, one, 0.42),
        mix(one, two, 0.55),
        mix(two, white, 0.25),
      ];
  const cold = light
    ? [
        mix(bg, three, 0.5),
        mix(bg, three, 0.34),
        mix(bg, three, 0.2),
        mix(bg, three, 0.1),
        toHex(pale),
      ]
    : [
        mix(dark, black, 0.4),
        toHex(dark),
        mix(dark, three, 0.1),
        mix(dark, three, 0.24),
        mix(dark, three, 0.42),
      ];
  return {
    ...skin,
    accents: skin.accents.map(toHex),
    warm,
    cold,
    sunTop: mix(two, white, light ? 0.15 : 0.55),
    sunFoot: toHex(light ? one : two),
    fog: [light ? warm[3] : mix(bg, one, 0.35), light ? cold[3] : cold[3]],
    beams: [mix(two, white, light ? 0.75 : 0.6), mix(three, white, 0.55)],
    bounce: [
      mix(one, white, light ? 0.85 : 0.5),
      mix(bg, light ? white : one, 0.35),
    ],
    fill: mix(one, white, 0.55),
    land: light
      ? [mix(bg, one, 0.34), mix(surface, two, 0.2)]
      : [mix(bg, one, 0.2), mix(bg, two, 0.5)],
    plants: [mix(text, one, light ? 0.45 : 0.75), toHex(three), toHex(one)],
    water: [
      light ? mix(bg, three, 0.32) : toHex(dark),
      light ? mix(white, three, 0.1) : toHex(two),
      light ? toHex(pale) : toHex(three),
    ],
    name: light
      ? [
          toHex(one),
          toHex(readable(mixColors(one, text, 0.5), [parse(warm[2])], 4)),
        ]
      : [toHex(one), mix(two, white, 0.6)],
    label: [toHex(bg) + "e6", toHex(text)],
    rock: [mix(bg, one, 0.45), toHex(three)],
    block: [toHex(one), mix(one, black, 0.4), toHex(two)],
    dust: [...skin.accents.map(toHex), toHex(light ? text : white)],
  };
}
const suns = [
  "disc",
  "stripes",
  "square",
  "ring",
  "diamond",
  "burst",
  "half",
  "sphere",
];
const airs = [
  "plain",
  "dither",
  "bands",
  "grid",
  "dots",
  "lines",
  "rays",
  "checks",
  "stars",
  "glow",
  "paper",
];

function makeSky() {
  const uniforms = {
    night: { value: 0 },
    moonDrop: { value: 0.7 },
    moonAt: { value: new THREE.Vector2(-0.42, 0.38) },
    height: { value: 0.1 },
    time: { value: 0 },
    warm: {
      value: look3d.warm.map((c) => new THREE.Color(c)),
    },
    cold: {
      value: look3d.cold.map((c) => new THREE.Color(c)),
    },
    sunTop: { value: new THREE.Color(look3d.sunTop) },
    sunFoot: { value: new THREE.Color(look3d.sunFoot) },
    moonInk: {
      value: new THREE.Color(look3d.light ? "#ffffff" : look3d.cold[4]).lerp(
        colour.set("#dcefff"),
        look3d.light ? 0 : 0.75,
      ),
    },
    ink: { value: new THREE.Color(look3d.accents[0]) },
    air: { value: airs.indexOf(look3d.recipe.air) },
    disc: { value: suns.indexOf(look3d.recipe.sun) },
    dark: { value: look3d.light ? 0 : 1 },
  };
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(500, 32, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms,
      vertexShader: `varying vec3 way;
        void main(){ way=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `varying vec3 way;
        uniform float night,height,time,dark,moonDrop; uniform int air,disc; uniform vec3 warm[5]; uniform vec3 cold[5]; uniform vec2 moonAt; uniform vec3 sunTop,sunFoot,moonInk,ink;
        float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
        float grain(vec2 p){ p=mod(floor(p),4.); return fract((p.x*2.+p.y*3.+mod(p.x*p.y,3.))*.26); }
        vec3 pick(vec3 list[5],float v){
          return v<1.?list[0]:v<2.?list[1]:v<3.?list[2]:v<4.?list[3]:list[4]; }
        vec3 blendList(vec3 list[5],float v){
          v=clamp(v-.5,0.,3.999); float f=fract(v);
          return v<1.?mix(list[0],list[1],f):v<2.?mix(list[1],list[2],f):v<3.?mix(list[2],list[3],f):mix(list[3],list[4],f); }
        float body(vec2 q){
          float near=length(q),stripe=mod((q.y+.4)*95.,3.4); vec2 a=abs(q);
          if(disc==1) return near<.13&&!(q.y<.01&&stripe<clamp((.02-q.y)*16.,0.,2.2))?1.:0.;
          if(disc==2) return step(max(a.x,a.y),.11);
          if(disc==3) return near<.14&&(near>.115||near<.075)?1.:0.;
          if(disc==4) return step(a.x+a.y,.16);
          if(disc==5) return step(near,.115+.035*step(0.,sin(atan(q.y,q.x)*14.+time*.4)));
          if(disc==6) return near<.17&&q.y>0.?1.:0.;
          return step(near,.13);
        }
        float moonBody(vec2 q){ return disc==6||disc==3?step(length(q),.13):body(q); }
        void main(){
          vec3 d=normalize(way);
          float up=max(d.y,0.);
          vec2 q=vec2(d.x,d.y-height);
          float near=d.z<0.?length(q):9.;
          bool grainy=air==1||air==8;
          float level=5.1-up*8.5+max(0.,.5-near)*2.2+(grainy?grain(gl_FragCoord.xy)*.8-.6:-.2);
          vec3 c=grainy||air==2
            ? mix(pick(warm,level),pick(cold,level-night*.8),night)
            : mix(blendList(warm,level),blendList(cold,level-night*.8),night);
          vec2 turn=vec2(atan(d.x,-d.z),d.y);
          vec3 line=mix(sunTop,ink,.5);
          if(air==3){ vec2 g=abs(fract(turn*9.)-.5); c=mix(c,line,.4*step(.485,max(g.x,g.y))); }
          if(air==4){ vec2 g=fract(turn*26.)-.5; c=mix(c,line,.45*step(length(g),.1+up*.3)); }
          if(air==5) c=mix(c,line,.16*step(.6,fract(d.y*46.)));
          if(air==6&&d.z<0.) c=mix(c,line,.3*step(.5,fract(atan(q.y,q.x)*2.865+time*.02)));
          if(air==7){ vec2 g=floor(turn*9.); c=mix(c,line,.2*mod(g.x+g.y,2.)); }
          if(air==9) c=mix(c,sunTop,.55*exp(-near*4.));
          if(air==10) c=mix(c,line,.35*step(.93,fract(d.y*22.)));
          vec2 cell=floor(turn*150.);
          float star=step(air==8?.99:.9965,hash(cell))*smoothstep(.06,.4,up)*dark;
          c+=star*(.35+.65*night)*(.6+.4*sin(time*2.+hash(cell+3.)*40.));
          vec3 star_=mix(sunFoot,sunTop,smoothstep(-.12,.1,q.y));
          if(disc==7) star_=mix(sunFoot*.75,vec3(1.),smoothstep(.17,0.,length(q-vec2(-.045,.05))));
          if(d.z<0.&&body(q)>0.) c=star_*.95;
          // The moon is the same shape, smaller, with a bite taken out.
          vec2 m=vec2(d.x-moonAt.x,d.y-moonAt.y+moonDrop);
          if(d.z<0.){
            c+=moonInk*.22*exp(-length(m)*9.)*dark*step(moonDrop,.69);
            if(moonBody(m*1.75)>0.&&length(m-vec2(.03,.022))>.058) c=moonInk;
          }
          gl_FragColor=vec4(c,1.);
        }`,
    }),
  );
  mesh.renderOrder = -1;
  mesh.frustumCulled = false;
  scene.add(mesh);
  return uniforms;
}

// Everything that repeats is one instanced mesh per shape.
function scatter(shape, material, spots) {
  const mesh = new THREE.InstancedMesh(shape, material, spots.length);
  spots.forEach(({ at, size, turn = 0, tint }, i) => {
    dummy.position.set(...at);
    dummy.rotation.set(0, turn, 0);
    dummy.scale.set(...size);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    if (tint) mesh.setColorAt(i, tint);
  });
  mesh.frustumCulled = false;
  scene.add(mesh);
  return mesh;
}

// Ground kinds: step size, height of each terrace, share of the step that is filled.
const grounds = {
  blocks: [4, 1.5, 1, "cube"],
  slabs: [8, 3, 0.94, "cube"],
  tiles: [7, 2, 0.86, "round"],
  hexes: [5, 1.5, 0.98, "hex"],
  terraces: [5, 5, 1, "cube"],
  domes: [9, 0, 1.5, "ball"],
  city: [7, 0, 0.8, "cube"],
  checks: [6, 6, 1, "cube"],
};
function makeGround(small) {
  const { land: kind } = look3d.recipe;
  const low = new THREE.Color(look3d.land[0]),
    high = new THREE.Color(look3d.land[1]);
  const shade = (x, z, top) =>
    new THREE.Color()
      .copy(low)
      .lerp(high, clamp(top / 40 + bumps(z, x) * 0.12, 0, 1));
  const plan = grounds[kind];
  if (!plan) {
    // One continuous surface: soft dunes, folded paper or glowing wires.
    const across = small ? 34 : 52,
      deep = small ? 90 : 140;
    let sheet = new THREE.PlaneGeometry(200, 560, across, deep);
    sheet.rotateX(-Math.PI / 2);
    sheet.translate(0, 0, -220);
    const spots = sheet.attributes.position;
    const rough = kind === "lowpoly" ? 1.6 : 0;
    const tints = new Float32Array(spots.count * 3);
    for (let i = 0; i < spots.count; i++) {
      const x = spots.getX(i) + (chance(i) - 0.5) * rough * 2,
        z = spots.getZ(i) + (chance(i + 9) - 0.5) * rough * 2;
      const top = ground(x, z) + (chance(i + 5) - 0.5) * rough;
      spots.setXYZ(i, x, top, z);
      shade(x, z, top).toArray(tints, i * 3);
    }
    sheet.setAttribute("color", new THREE.BufferAttribute(tints, 3));
    if (kind === "lowpoly") sheet = sheet.toNonIndexed();
    sheet.computeVertexNormals();
    const wires = kind === "wires";
    const mesh = new THREE.Mesh(
      sheet,
      rippling(
        wires
          ? new THREE.MeshBasicMaterial({ color: look3d.warm[0] })
          : new THREE.MeshLambertMaterial({
              vertexColors: true,
              flatShading: kind === "lowpoly",
            }),
      ),
    );
    mesh.frustumCulled = false;
    scene.add(mesh);
    if (wires) {
      const lines = new THREE.Mesh(
        sheet,
        rippling(
          new THREE.MeshBasicMaterial({
            color: look3d.accents[0],
            wireframe: true,
          }),
        ),
      );
      lines.position.y = 0.12;
      lines.frustumCulled = false;
      scene.add(lines);
    }
    return;
  }
  const [base, rise, fill, shape] = plan;
  const step = base + (small && base < 6 ? 1 : 0);
  const spots = [];
  for (let i = 0; i < Math.floor(190 / step); i++)
    for (let j = 0; j < Math.floor(560 / step); j++) {
      const x = (i - 95 / step + (kind === "hexes" && j % 2 ? 0.5 : 0)) * step,
        z = 60 - j * step;
      let top = ground(x, z);
      if (rise) top = Math.round(top / rise) * rise;
      const n = i * 131 + j;
      if (kind === "city" && top > 0) top += chance(n) ** 3 * 24;
      const tint =
        kind === "checks" && (i + j) % 2
          ? new THREE.Color(look3d.light ? "#ffffff" : look3d.land[1])
          : shade(x, z, kind === "city" ? chance(n) * 30 : top);
      const tall = kind === "domes" ? step * 1.2 : 30;
      spots.push({
        at: [x, kind === "domes" ? top - step * 0.45 : top - 15, z],
        size: [step * fill, tall, step * fill],
        tint,
      });
    }
  const wire = look3d.recipe.finish === "wire";
  scatter(
    shapes[shape](),
    rippling(
      look3d.recipe.finish === "flat"
        ? new THREE.MeshLambertMaterial({
            emissive: "#ffffff",
            emissiveIntensity: 0.05,
          })
        : wire
          ? new THREE.MeshBasicMaterial({ wireframe: true })
          : new THREE.MeshLambertMaterial(),
    ),
    spots,
  );
}

// Plants and landmarks beside the water: [shape, width, height, depth, y, colour].
const flora = {
  pine: [
    ["cube", 3.4, 2.4, 3.4, 1.6, 0],
    ["cube", 2.4, 2.4, 2.4, 3.8, 0],
    ["cube", 1.2, 2.4, 1.2, 6, 0],
  ],
  cone: [
    ["tube", 0.6, 2, 0.6, 1, 0],
    ["cone", 4, 6, 4, 5, 1],
  ],
  lollipop: [
    ["tube", 0.5, 4, 0.5, 2, 0],
    ["ball", 3.6, 3.6, 3.6, 5.2, 1],
  ],
  orb: [["ball", 4, 4, 4, 6, 2]],
  slab: [["cube", 3.4, 11, 1, 5, 0]],
  totem: [
    ["cube", 2.8, 2.8, 2.8, 1.4, 1],
    ["ball", 2.6, 2.6, 2.6, 4.2, 2],
    ["cone", 2.6, 3, 2.6, 7, 0],
  ],
  barrel: [
    ["tube", 3, 3.6, 3, 1.8, 0],
    ["tube", 3.3, 0.5, 3.3, 2.6, 2],
  ],
  card: [
    ["paper", 4, 5.4, 3, 4, 1],
    ["paper", 3, 0.6, 5, 5, 2],
  ],
  leaf: [
    ["tube", 0.35, 5, 0.35, 2.5, 0],
    ["ball", 1.3, 5, 3, 5.6, 1],
  ],
  antenna: [
    ["cube", 0.5, 12, 0.5, 6, 0],
    ["cube", 3.4, 0.4, 0.4, 9, 0],
    ["ball", 1.2, 1.2, 1.2, 12.4, 2],
  ],
  ufo: [
    ["ball", 5, 1.4, 5, 8, 2],
    ["ball", 2.2, 2, 2.2, 8.9, 1],
  ],
  pyramid: [["pyramid", 7, 7, 7, 3, 2]],
  column: [
    ["cube", 3.2, 0.9, 3.2, 0.4, 1],
    ["tube", 2, 9, 2, 5, 1],
    ["cube", 3.2, 0.9, 3.2, 9.8, 1],
  ],
  beacon: [
    ["tube", 0.5, 8, 0.5, 4, 0],
    ["ring", 3.4, 3.4, 3.4, 9.4, 2],
  ],
  cypress: [["ball", 2, 11, 2, 5, 0]],
  obelisk: [
    ["cube", 1.8, 10, 1.8, 5, 0],
    ["pyramid", 1.9, 2, 1.9, 11, 2],
  ],
  crate: [
    ["cube", 3, 3, 3, 1.5, 1],
    ["cube", 2, 2, 2, 4, 2],
  ],
  coin: [["plate", 3, 3, 3, 5, 2]],
  bubble: [
    ["ball", 3.4, 3.4, 3.4, 4, 2],
    ["ball", 1.6, 1.6, 1.6, 7.6, 1],
  ],
  monitor: [
    ["cube", 2.2, 0.6, 2.2, 0.3, 0],
    ["cube", 0.7, 2.4, 0.7, 1.6, 0],
    ["cube", 5, 3.8, 1.4, 4.6, 0],
    ["cube", 4.2, 3, 1.6, 4.6, 2],
  ],
  mushroom: [
    ["tube", 1, 3.4, 1, 1.7, 1],
    ["ball", 4.6, 3, 4.6, 4, 2],
  ],
  bamboo: [
    ["tube", 0.5, 11, 0.5, 5.5, 0],
    ["ball", 4, 0.5, 1.2, 8, 1],
    ["ball", 1.2, 0.5, 4.4, 10, 1],
  ],
  turbine: [
    ["tube", 0.5, 12, 0.5, 6, 1],
    ["ball", 1, 1, 1, 12, 2],
    ["cube", 0.5, 9, 0.2, 12, 1],
    ["cube", 9, 0.5, 0.2, 12, 1],
  ],
  bars: [
    ["cube", 2, 4, 2, 2, 0],
    ["cube", 1.4, 8, 1.4, 4, 2],
    ["cube", 1, 11, 1, 5.5, 1],
  ],
  flower: [
    ["tube", 0.3, 4.6, 0.3, 2.3, 0],
    ["ball", 4, 0.9, 1.3, 4.8, 1],
    ["ball", 1.3, 0.9, 4, 4.8, 1],
    ["ball", 1.3, 1.2, 1.3, 5.1, 2],
  ],
  coral: [
    ["ball", 1, 7, 1, 3.5, 2],
    ["ball", 3.6, 0.9, 0.9, 3.6, 2],
    ["ball", 0.9, 4, 3, 2.6, 1],
  ],
  spire: [
    ["cube", 2.6, 7, 2.6, 3.5, 0],
    ["cone", 2.9, 7, 2.9, 10.5, 0],
    ["ball", 0.9, 1.6, 0.9, 6, 2],
  ],
  lantern: [
    ["tube", 0.35, 7, 0.35, 3.5, 0],
    ["ball", 2.4, 3.2, 2.4, 7.6, 2],
    ["cube", 1.6, 0.4, 1.6, 9.2, 0],
  ],
  crystal: [
    ["gem", 2, 8, 2, 3.6, 2],
    ["gem", 1.4, 4.4, 1.4, 1.8, 1],
  ],
};
function makePlants(small) {
  const count = small ? 150 : 280;
  const spots = Array.from({ length: count }, (_, i) => {
    const x = (i % 2 ? 1 : -1) * (17 + Math.random() * 42),
      z = 40 - Math.random() * 480;
    return [x, ground(x, z), z, 0.8 + Math.random() * 1.1, Math.random() * 6];
  });
  for (const [shape, wide, tall, deep, y, tint] of flora[look3d.recipe.flora])
    scatter(
      shapes[shape](),
      skinMaterial({
        color: look3d.plants[tint],
        ...(tint === 2 && !look3d.original ? { glow: look3d.plants[2] } : {}),
      }),
      spots.map(([x, base, z, size, turn]) => ({
        at: [x, base + y * size, z],
        size: [wide * size, tall * size, deep * size],
        turn: look3d.original ? 0 : turn,
      })),
    );
}

const waters = ["lanes", "calm", "grid", "stripes", "dots"];
function makeWater() {
  const uniforms = {
    time: { value: 0 },
    night: { value: 0 },
    glow: { value: new THREE.Color(look3d.water[1]) },
    dark: { value: new THREE.Color(look3d.water[0]) },
    moonlit: { value: new THREE.Color(look3d.water[2]) },
    kind: { value: waters.indexOf(look3d.recipe.water) },
    ring: swell.ring,
    eye: { value: new THREE.Vector3() },
  };
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(190, 560),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: `varying vec3 spot;
        void main(){ vec4 w=modelMatrix*vec4(position,1.); spot=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `varying vec3 spot; uniform float time,night; uniform int kind; uniform vec4 ring; uniform vec3 glow,dark,moonlit,eye;
        void main(){
          vec2 p=floor(spot.xz*vec2(.7,1.4));
          float wave=sin(p.y*1.7+time*1.5+sin(p.x*.8+time)*1.6)*.5+.5;
          float lane=exp(-abs(spot.x-eye.x)*.13);
          float shine=step(.62,wave)*(.18+lane*.8);
          if(kind==1) shine=(sin(spot.z*.35+time+sin(spot.x*.2+time*.6)*2.)*.5+.5)*(.12+lane*.6);
          if(kind==2){ vec2 g=abs(fract(vec2(spot.x*.2,spot.z*.2+time*.25))-.5); shine=smoothstep(.44,.49,max(g.x,g.y)); }
          if(kind==3) shine=step(.55,fract(spot.z*.12+sin(spot.x*.25)*.12+time*.12))*(.25+lane*.6);
          if(kind==4){ vec2 g=fract(vec2(spot.x*.45,spot.z*.45+time*.3))-.5; shine=step(length(g),.12+lane*.24); }
          float out_=length(spot.xz-ring.xy)-ring.w*46.;
          shine+=exp(-out_*out_*.05)*max(0.,1.-ring.w*.55);
          vec3 c=mix(dark,mix(glow,moonlit,night),min(1.,shine));
          gl_FragColor=vec4(c,1.);
        }`,
    }),
  );
  plane.rotation.x = -Math.PI / 2;
  plane.position.set(0, -0.6, -220);
  scene.add(plane);
  return uniforms;
}

// The name, built from cubes that gather, scatter from the pointer and burst as you pass.
function makeTitle() {
  const paper = document.createElement("canvas");
  paper.width = 240;
  paper.height = 44;
  const pen = paper.getContext("2d", { willReadFrequently: true });
  // Shrink wide lettering until the whole name fits.
  let size = 36;
  do pen.font = `700 ${size--}px ${look3d.font}`;
  while (size > 12 && pen.measureText("NITIN T.U.").width > 228);
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  pen.fillText("NITIN T.U.", 120, 23);
  const { data } = pen.getImageData(0, 0, 240, 44);
  const bits = [];
  for (let y = 0; y < 44; y++)
    for (let x = 0; x < 240; x++)
      if (data[(y * 240 + x) * 4 + 3] > 120) {
        const angle = Math.random() * Math.PI * 2,
          far = 30 + Math.random() * 50;
        bits.push({
          home: new THREE.Vector3((x - 120) * 0.3, (22 - y) * 0.3, 0),
          at: new THREE.Vector3(
            Math.cos(angle) * far,
            Math.sin(angle) * far,
            Math.random() * 50 - 20,
          ),
          away: new THREE.Vector3(
            Math.cos(angle),
            Math.sin(angle),
            Math.random() - 0.5,
          ),
          spin: Math.random() * 6,
        });
      }
  const mesh = new THREE.InstancedMesh(
    shapes[look3d.recipe.piece](),
    look3d.light || look3d.original || look3d.recipe.finish === "wire"
      ? new THREE.MeshBasicMaterial()
      : skinMaterial({ glow: look3d.accents[0] }),
    bits.length,
  );
  const top = new THREE.Color(look3d.name[1]),
    foot = new THREE.Color(look3d.name[0]);
  bits.forEach(({ home }, i) =>
    mesh.setColorAt(
      i,
      colour.copy(foot).lerp(top, clamp(home.y / 6 + 0.6, 0, 1)),
    ),
  );
  const wideness = look3d.recipe.piece === "cube" ? 1 : 1.12;
  mesh.position.set(0, 30, -18);
  mesh.frustumCulled = false;
  scene.add(mesh);
  return {
    mesh,
    bits,
    wideness,
    touch: new THREE.Vector3(),
    plane: new THREE.Plane(),
  };
}
function moveTitle(dt, still) {
  const { mesh, bits, touch, plane } = title;
  mesh.visible = camera.position.z > -60;
  if (!mesh.visible) return;
  plane.setFromNormalAndCoplanarPoint(
    camera.getWorldDirection(touch),
    mesh.position,
  );
  ray.setFromCamera(pointer, camera);
  const hit = mouse.active && !still && ray.ray.intersectPlane(plane, touch);
  if (hit) mesh.worldToLocal(touch);
  const blast = smoothstep(18 - camera.position.z, 0, 34) * 46;
  const ease = still ? 1 : 1 - Math.exp(-dt * 5);
  bits.forEach(({ home, at, away, spin }, i) => {
    let x = home.x + away.x * blast,
      y = home.y + away.y * blast,
      z = home.z + away.z * blast;
    let turn = blast * 0.06 * spin;
    if (hit) {
      const dx = home.x - touch.x,
        dy = home.y - touch.y;
      const push = Math.max(0, 1 - Math.hypot(dx, dy) / 5.5);
      x += dx * push * 0.9;
      y += dy * push * 0.9;
      z += push * push * 9;
      turn += push * 2;
    }
    at.x += (x - at.x) * ease;
    at.y += (y - at.y) * ease;
    at.z += (z - at.z) * ease;
    dummy.position.copy(at);
    dummy.rotation.set(turn, turn, 0);
    dummy.scale.setScalar(0.29 * title.wideness);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
}

function makeGallery() {
  const group = new THREE.Group();
  const shape = new THREE.PlaneGeometry(9.6, 5.4);
  // A longer list of projects hangs closer together, so the last one stays in this part.
  const gap = Math.min(4.9, 162 / (projects.length - 1));
  const panels = projects.map((project, i) => {
    const map = paintings(project);
    const face = new THREE.Mesh(
      shape,
      new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide }),
    );
    const edge = new THREE.Mesh(
      shapes[
        ["clay", "gloss", "glass", "toon"].includes(look3d.recipe.finish)
          ? "round"
          : "cube"
      ](),
      new THREE.MeshBasicMaterial({ color: hues[project.category] }),
    );
    edge.scale.set(10.1, 5.9, 0.3);
    edge.position.z = -0.22;
    const panel = new THREE.Group();
    panel.add(edge, face);
    face.userData = {
      name: project.name,
      note: project.summary,
      open: () => showProject(project),
      panel,
    };
    targets.push(face);
    group.add(panel);
    return {
      panel,
      face,
      edge,
      angle: i * 1.18 + 0.4,
      z: -62 - i * gap,
      lift: 0,
    };
  });
  scene.add(group);
  return { group, panels };
}
// How the projects hang around the flight path. The rest spiral around it.
const hangings = {
  hall: (i, turn, r) => [(i % 2 ? 1 : -1) * r, Math.sin(turn * 0.7) * 1.6],
  arc: (i, turn, r) => {
    const at = 0.25 + (i % 5) * 0.66;
    return [Math.cos(at) * r * 1.05, Math.sin(at) * r * 0.85 - 3];
  },
  zigzag: (i, turn, r) => [
    (i % 2 ? 1 : -1) * r * 0.95,
    ((i % 4) - 1.5) * r * 0.36,
  ],
  stairs: (i, turn, r) => [(i % 2 ? 1 : -1) * r, ((i % 6) / 5 - 0.5) * r * 1.1],
  grid: (i, turn, r) => [
    [-1, 1, -1, 1][i % 4] * r,
    (i % 4 < 2 ? -0.42 : 0.42) * r,
  ],
  spiral: (i, turn, r) => {
    const reach = r * (0.86 + 0.3 * Math.sin(i * 0.8));
    return [Math.cos(turn * 1.6) * reach, Math.sin(turn * 1.6) * reach * 0.8];
  },
};
function moveGallery(dt, still) {
  gallery.group.visible = camera.position.z < 20 && camera.position.z > -240;
  if (!gallery.group.visible) return;
  const narrow = clamp(camera.aspect / 1.3, 0.55, 1);
  for (const item of gallery.panels) {
    const { panel, face, edge, angle, z } = item;
    const on = hovered === face;
    item.lift = still ? +on : damp(item.lift, +on, 9, dt);
    const turn =
      angle + (still ? 0 : clock * 0.035) + place * 2.2 + velocity * 0.16;
    // Panels already close to the camera shouldn't jump in its face.
    const pull = item.lift * clamp((camera.position.z - z - 12) / 24, 0, 1);
    const radius = (13.5 - pull * 3.5) * lerp(narrow, 1, 0.25);
    const hang = hangings[look3d.recipe.hang];
    const [px, py] = hang
      ? hang(gallery.panels.indexOf(item), turn, radius)
      : [Math.cos(turn) * radius, Math.sin(turn) * radius * 0.78];
    panel.position.set(
      px,
      18 + py + Math.sin(clock + angle) * 0.4,
      z + pull * 2,
    );
    // Turn towards the traveller, and tilt with the pointer while hovered.
    panel.lookAt(camera.position.x, camera.position.y, z + 26);
    panel.rotateY(item.lift * soft.x * 0.35);
    panel.rotateX(-item.lift * soft.y * 0.35);
    panel.scale.setScalar((0.86 + pull * 0.28) * lerp(narrow, 1, 0.3));
    face.material.color.setScalar(
      (on || !hovered?.userData.panel ? 1 : 0.45) *
        (look3d.light || look3d.original ? 1 : 0.74),
    );
    edge.material.color
      .set(hues[projects[gallery.panels.indexOf(item)].category])
      .multiplyScalar(0.55 + item.lift * 1.3);
  }
}

// One floating island for each job.
function makeIslands() {
  const list = [
    [9, -258, look3d.accents[0]],
    [-9, -288, look3d.accents[1]],
    [9, -316, look3d.accents[2]],
  ].map(([x, z, tint], n) => {
    const group = new THREE.Group();
    const blocks = [];
    for (let y = 0; y < 6; y++)
      for (let i = -5; i <= 5; i++)
        for (let j = -5; j <= 5; j++)
          if (Math.hypot(i, j) < 5.4 - y + bumps(i * 5 + n, j * 5) * 0.8)
            blocks.push([i, -y, j]);
    const rock = new THREE.InstancedMesh(
      shapes[look3d.recipe.piece](),
      look3d.original ? new THREE.MeshLambertMaterial() : skinMaterial(),
      blocks.length,
    );
    blocks.forEach(([i, y, j], k) => {
      dummy.position.set(i, y, j);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      rock.setMatrixAt(k, dummy.matrix);
      rock.setColorAt(k, colour.set(look3d.rock[y ? 0 : 1]));
    });
    const gem = new THREE.Mesh(
      look3d.original
        ? new THREE.OctahedronGeometry(1.7)
        : shapes[look3d.recipe.piece]().clone().scale(2.6, 2.6, 2.6),
      new THREE.MeshLambertMaterial({
        color: tint,
        emissive: tint,
        emissiveIntensity: 0.35,
        flatShading: true,
      }),
    );
    gem.position.y = 4.4;
    const job = document.querySelectorAll("article")[n];
    gem.userData = {
      name: job.querySelector("h3").textContent,
      note: job.querySelector("strong").textContent,
      open: () => {
        gem.userData.kick = 1;
        explode(gem.getWorldPosition(new THREE.Vector3()), 30);
      },
      kick: 0,
    };
    targets.push(gem);
    group.add(rock, gem);
    group.position.set(x, 15, z);
    scene.add(group);
    return { group, gem };
  });
  return list;
}

function voxels(rows, size, depth, inkFor) {
  const cells = [];
  rows.forEach((row, y) =>
    [...row].forEach(
      (ink, x) => inkFor(ink) && cells.push([x, y, inkFor(ink)]),
    ),
  );
  const mesh = new THREE.InstancedMesh(
    shapes[look3d.original || size < 1 ? "cube" : look3d.recipe.piece](),
    look3d.original || size < 1
      ? new THREE.MeshLambertMaterial({ emissive: "#2c2050" })
      : skinMaterial(),
    cells.length,
  );
  cells.forEach(([x, y, ink], i) => {
    dummy.position.set(
      (x - (rows[0].length - 1) / 2) * size,
      ((rows.length - 1) / 2 - y) * size,
      0,
    );
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(size * 0.96, size * 0.96, size * depth);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, colour.set(ink));
  });
  return mesh;
}
function makeAlien() {
  const group = new THREE.Group();
  const body = voxels(
    alienArt,
    1.25,
    3,
    (ink) => ink === "#" && look3d.accents[0],
  );
  const eyes = [-1, 1].map((side) => {
    const eye = new THREE.Mesh(
      cube,
      new THREE.MeshBasicMaterial({
        color: look3d.light ? "#ffffff" : "#ffe9b8",
      }),
    );
    eye.scale.set(1.5, 1.9, 0.5);
    eye.position.set(side * 3.1, -0.6, 0.6);
    group.add(eye);
    return eye;
  });
  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(17, 14, 5),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hit.userData = {
    name: "The alien",
    note: "Go on, say hi.",
    open: () => {
      alien.jump = 1;
      say(`★ ${lines[Math.floor(Math.random() * lines.length)]}`);
      explode(group.position.clone().setZ(group.position.z + 5), 60);
      blip(587, 784, 1047);
    },
  };
  targets.push(hit);
  group.add(body, hit);
  group.position.set(0, 19, -436);
  scene.add(group);
  return { group, eyes, jump: 0 };
}
function makeShip() {
  const mesh = voxels(saucer, 0.085, 3, (ink) => inks[ink]);
  mesh.position.set(0, -1.5, -9);
  camera.add(mesh);
  return mesh;
}

function makeDust(small) {
  const count = small ? 350 : 900;
  const spots = new Float32Array(count * 3),
    tints = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    spots.set(
      [
        (Math.random() - 0.5) * 90,
        Math.random() * 46,
        50 - Math.random() * 500,
      ],
      i * 3,
    );
    colour.set(look3d.dust[i % look3d.dust.length]).toArray(tints, i * 3);
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute("position", new THREE.BufferAttribute(spots, 3));
  shape.setAttribute("color", new THREE.BufferAttribute(tints, 3));
  const cloud = new THREE.Points(
    shape,
    new THREE.PointsMaterial({
      size: 0.24,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    }),
  );
  scene.add(cloud);
  return cloud;
}

// A shared pool of cubes for every burst.
function makePool() {
  const mesh = new THREE.InstancedMesh(
    shapes[look3d.recipe.piece](),
    new THREE.MeshBasicMaterial(),
    180,
  );
  const bits = Array.from({ length: 180 }, (_, i) => {
    mesh.setColorAt(i, colour.set(look3d.dust[i % look3d.dust.length]));
    return { at: new THREE.Vector3(), go: new THREE.Vector3(), life: 0 };
  });
  mesh.frustumCulled = false;
  mesh.visible = false;
  // Bursts also show over the constellation.
  mesh.material.transparent = true;
  mesh.renderOrder = 20;
  scene.add(mesh);
  return { mesh, bits, next: 0 };
}
function explode(spot, count) {
  if (calm.matches) return;
  for (let i = 0; i < count; i++) {
    const bit = sparksPool.bits[sparksPool.next++ % 180];
    bit.at.copy(spot);
    bit.go.randomDirection().multiplyScalar(6 + Math.random() * 13);
    bit.life = 0.7 + Math.random() * 0.5;
  }
  sparksPool.mesh.visible = true;
}
function moveBursts(dt) {
  const { mesh, bits } = sparksPool;
  if (!mesh.visible) return;
  let alive = false;
  bits.forEach((bit, i) => {
    bit.life = Math.max(0, bit.life - dt);
    alive ||= bit.life > 0;
    bit.go.y -= 16 * dt;
    bit.at.addScaledVector(bit.go, dt);
    dummy.position.copy(bit.at);
    dummy.rotation.set(bit.life * 5, bit.life * 4, 0);
    dummy.scale.setScalar(bit.life * 0.5);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.visible = alive;
}

// Three rows of far scenery that follow the traveller at different speeds.
function makeFlats() {
  const { hill } = look3d.recipe;
  const form = {
    peaks: ["pyramid", 60, 70, 60],
    facets: ["gem", 60, 60, 40],
    arches: ["ring", 60, 90, 60],
    waves: ["ball", 80, 50, 60],
    flat: ["tube", 14, 60, 14],
    steps: ["cube", 40, 50, 30],
    blocks: ["cube", 46, 60, 30],
    city: ["cube", 20, 90, 20],
    ridge: ["pyramid", 90, 50, 60],
    spires: ["cone", 26, 120, 26],
    karst: ["ball", 34, 130, 34],
    bars: ["cube", 13, 80, 13],
    zigzag: ["pyramid", 44, 80, 12],
  }[hill];
  const [shape, wide, tall, deep] = form;
  return [0.94, 0.86, 0.74].map((follow, row) => {
    const tint = new THREE.Color(look3d.fog[0]).lerp(
      colour.set(look3d.land[0]),
      0.25 + row * 0.25,
    );
    const spots = [];
    for (let i = 0; i < 12; i++) {
      const side = i % 2 ? 1 : -1;
      const size = (0.6 + chance(i + row * 20) * 0.7) * (1 - row * 0.18);
      spots.push({
        at: [
          side *
            (75 - row * 8 + Math.floor(i / 2) * 24 + chance(i * 3 + row) * 14),
          tall * size * 0.28,
          -190 + row * 45 - chance(i + row) * 20,
        ],
        size: [wide * size, tall * size, deep * size],
        turn: shape === "pyramid" ? 0.785 : 0,
      });
    }
    const mesh = scatter(
      shapes[shape](),
      new THREE.MeshBasicMaterial({ color: tint, fog: false }),
      spots,
    );
    return { mesh, follow };
  });
}

// Gates over the path. They light up and spin as the ship goes through.
function makeGates() {
  const sides = Number(look3d.recipe.gate);
  return [-46, -228, -326, -398].map((z, i) => {
    const mesh = new THREE.Mesh(
      new THREE.TorusGeometry(19, 0.55, sides > 8 ? 8 : 4, sides),
      new THREE.MeshBasicMaterial({
        color: look3d.accents[i % 3],
        transparent: true,
        opacity: 0.5,
      }),
    );
    mesh.position.set(0, 18, z);
    mesh.rotation.z = sides === 4 ? Math.PI / 4 : sides === 3 ? Math.PI / 2 : 0;
    mesh.userData = { rest: mesh.rotation.z, lit: 0, passed: false };
    scene.add(mesh);
    return mesh;
  });
}

// Twelve gems to pick up along the way, by pointing at them or tapping them.
const GEMS = 12;
const purse = stage.querySelector(".purse");
let found3d = 0;
function countGems() {
  purse.textContent = `Gems ${found3d}/${GEMS}`;
}
function makeGems() {
  found3d = 0;
  countGems();
  const shape = shapes[look3d.recipe.piece]();
  return Array.from({ length: GEMS }, (_, i) => {
    // Leave the constellation clear.
    const at = i < 10 ? 0.04 + i * 0.07 : 0.915 + (i - 10) * 0.03;
    const [x, y, z] = along(at);
    const mesh = new THREE.Mesh(
      shape,
      new THREE.MeshBasicMaterial({ color: look3d.sunTop }),
    );
    mesh.position.set(
      x + (i % 2 ? 1 : -1) * (3 + chance(i) * 3),
      y + (chance(i + 7) - 0.5) * 5,
      z - 24,
    );
    const holder = new THREE.Group();
    // A larger unseen target is kinder to fingers and fast flights.
    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(1.8, 8, 6),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    hit.position.copy(mesh.position);
    const take = () => {
      if (!holder.visible) return;
      holder.visible = false;
      explode(mesh.position, 22);
      found3d++;
      countGems();
      blip(784 + found3d * 40, 1047 + found3d * 40);
      if (found3d === GEMS) {
        say("★ Every gem found!");
        earn("gems");
      }
    };
    hit.userData = { name: "A gem", note: "Collected!", open: take, take };
    targets.push(hit);
    holder.add(mesh, hit);
    scene.add(holder);
    return { mesh, holder };
  });
}

// Text beside the journey, taken from the page itself so it never drifts out of date.
const stops3d = [
  ["Start", 0],
  ["Work", 0.17],
  ["Experience", 0.56],
  ["Tools", 0.83],
  ["Contact", 1],
];
const range = () => room.scrollHeight - room.clientHeight;
function travel(to) {
  tour(false);
  room.scrollTo({
    top: to * range(),
    behavior: calm.matches ? "instant" : "smooth",
  });
}
const cards = [];
const toolCard = {};
function addCard(from, to, heading, kicker, text, ...buttons) {
  const card = make("div", { className: "caption" }, captions);
  if (kicker) make("strong", { textContent: kicker }, card);
  make("h3", { textContent: heading }, card);
  make("p", { textContent: text }, card);
  if (buttons.length) {
    const row = make("div", { className: "row" }, card);
    for (const [name, run] of buttons)
      make(
        "button",
        { className: "btn", textContent: name, onclick: run },
        row,
      );
  }
  cards.push({ card, from, to });
  return card;
}
function makeCaptions() {
  const tidy = (node) => node.textContent.replace(/\s+/g, " ").trim();
  addCard(
    -1,
    0.07,
    "Scroll to fly",
    "Frontend Developer",
    tidy(document.querySelector(".intro p")),
  );
  addCard(
    0.13,
    0.51,
    `${projects.length} projects`,
    "Work",
    "Point at one to pull it closer. Click to open it.",
  );
  document
    .querySelectorAll("article")
    .forEach((job, i) =>
      addCard(
        0.53 + i * 0.08,
        0.605 + i * 0.08,
        tidy(job.querySelector("h3")),
        `${tidy(job.querySelector("time"))} · ${tidy(job.querySelector("strong"))}`,
        tidy(job.querySelector("p")),
      ),
    );
  const intro =
    "Threads join tools to projects. Click a tool to lay its projects out.";
  const card = addCard(
    CHART.from,
    CHART.to,
    `${projects.length} projects, ${hubs.length} main tools`,
    "",
    intro,
    ["All tools", () => starmap.back()],
    ["Show on the page", () => showTool(starmap.focused())],
  );
  card.classList.add("wide");
  const [heading, text, row] = card.children;
  const usual = heading.textContent;
  row.hidden = true;
  toolCard.tall = () => card.offsetHeight;
  toolCard.write = (name, note) => {
    heading.textContent = name ?? usual;
    text.textContent = note ?? intro;
    row.hidden = !name;
  };
  addCard(
    0.93,
    2,
    "Let's talk",
    "Contact",
    "You made it. The alien is friendly, and so am I.",
    ["Copy email", () => copy(email, "Email copied")],
    [
      "Write a postcard",
      () => {
        room.close();
        document.querySelector("#contact").scrollIntoView();
      },
    ],
    ["Fly again", () => travel(0)],
  );
  for (const [name, spot] of stops3d)
    make("button", { textContent: name, onclick: () => travel(spot) }, dots);
}

// Style changer, gem counter and automatic flight, all inside the world.
const worldName = stage.querySelector(".world-name");
const tourButton = stage.querySelector(".tour");
function tour(on) {
  touring = on && !calm.matches;
  tourButton.setAttribute("aria-pressed", String(touring));
  if (touring && place > 0.97) room.scrollTop = 0;
}
tourButton.onclick = () => tour(!touring);
tourButton.hidden = calm.matches;
stage.querySelector(".world-back").onclick = () => stepStyle(-1);
stage.querySelector(".world-next").onclick = () => stepStyle(1);
for (const type of ["wheel", "touchstart"])
  room.addEventListener(type, () => tour(false), { passive: true });

// Pictures for the gallery: the painted originals, or this style's own drawings.
const loader = new THREE.TextureLoader();
function paintings(project) {
  const key = look3d.painted ? project.image : `${look3d.id} ${project.name}`;
  if (!textures[key]) {
    const source = look3d.painted ? art[project.image] : artFor(project);
    const map = (textures[key] = loader.load(source));
    map.colorSpace = THREE.SRGBColorSpace;
    if (look3d.painted) map.magFilter = THREE.NearestFilter;
  }
  return textures[key];
}
// Empty the old world, and give its memory back to the graphics card.
function clearWorld() {
  if (!scene) return;
  const kept = new Set([cube]);
  const toss = (thing) => thing && !kept.has(thing) && thing.dispose();
  for (const top of [scene, camera])
    top.traverse((item) => {
      if (item.isInstancedMesh) item.dispose();
      if (item.geometry) toss(item.geometry);
      if (!item.material) return;
      toss(item.material.map);
      toss(item.material);
    });
  camera.clear();
  textures = {};
  targets = [];
  hovered = null;
  tip.hidden = true;
}
function makeWorld() {
  stale = false;
  clearWorld();
  look3d = readLook();
  builtMode = root.dataset.mode ?? "";
  const { recipe, light, original } = look3d;
  const small = innerWidth < 760;
  scene = new THREE.Scene();
  dawnFog = new THREE.Color(look3d.fog[0]);
  darkFog = new THREE.Color(look3d.fog[1]);
  fog = scene.fog = new THREE.Fog(look3d.fog[0], 50, light ? 270 : 240);
  scene.add(camera);
  hemisphere = new THREE.HemisphereLight(...look3d.bounce, 2);
  sun = new THREE.DirectionalLight(look3d.beams[0], 2.4);
  sun.position.set(-30, 30, -60);
  const front = new THREE.DirectionalLight(look3d.fill, light ? 1.4 : 0.9);
  front.position.set(20, 30, 60);
  scene.add(hemisphere, sun, front);
  sky = makeSky();
  makeGround(small);
  makePlants(small);
  water = makeWater();
  flats = makeFlats();
  title = makeTitle();
  gallery = makeGallery();
  islands = makeIslands();
  tags.replaceChildren();
  starmap = makeStarmap({
    look: look3d,
    shapes,
    skinMaterial,
    paintings,
    targets,
    tags,
    card: toolCard,
  });
  scene.add(starmap.group);
  alien = makeAlien();
  ship = makeShip();
  dust = makeDust(small);
  gates = makeGates();
  gems = makeGems();
  sparksPool = makePool();

  composer.passes[0].scene = scene;
  bloom.enabled = !lean && !light;
  glow = recipe.finish === "neon" || recipe.finish === "wire" ? 0.5 : 0.26;
  // White accents would wash the whole picture out.
  if (look3d.accents.some((c) => luminance(parse(c)) > 0.9)) glow *= 0.25;
  const lens = finish.uniforms;
  lens.kind.value = lenses.indexOf(recipe.lens);
  lens.ink.value.set(toHex(look3d.text)).convertLinearToSRGB();
  // Drawings are on paper by day and on a blackboard by night.
  lens.paper.value
    .set(light ? "#fffef5" : toHex(look3d.bg))
    .convertLinearToSRGB();
  lens.dark.value
    .set(
      light
        ? toHex(
            mixColors(
              look3d.accents[0] && parse(look3d.accents[0]),
              black,
              0.55,
            ),
          )
        : look3d.warm[0],
    )
    .convertLinearToSRGB();
  lens.pale.value.set(light ? "#ffffff" : look3d.warm[4]).convertLinearToSRGB();
  finish.enabled = lens.kind.value > 1;
  warp.uniforms.edge.value = light ? 0.12 : 0.55;
  canvas.style.imageRendering = recipe.lens === "pixel" ? "pixelated" : "auto";
  worldName.textContent = STYLES.find(({ id }) => id === look3d.id).name;
  room.dataset.light = light;
  fitWorld();
  // Compile everything now so the first frames don't stutter.
  renderer.compile(scene, camera);
}
const lenses = [
  "pixel",
  "crisp",
  "scan",
  "ink",
  "pencil",
  "poster",
  "mono",
  "paper",
];

function build() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  camera = new THREE.PerspectiveCamera(60, 1, 0.1, 900);
  makeCaptions();

  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(new THREE.Scene(), camera));
  bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.26, 0.4, 0.88);
  composer.addPass(bloom);
  // Speed splits the colours towards the edges.
  warp = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      speed: { value: 0 },
      edge: { value: 0.55 },
      dim: { value: 1 },
    },
    vertexShader: `varying vec2 at; void main(){ at=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform float speed,edge,dim; varying vec2 at;
      void main(){
        vec2 out_=(at-.5); vec2 off=out_*dot(out_,out_)*speed*.09;
        vec3 c=vec3(texture2D(tDiffuse,at-off).r,texture2D(tDiffuse,at).g,texture2D(tDiffuse,at+off).b);
        c*=(1.-dot(out_,out_)*edge)*dim;
        gl_FragColor=vec4(c,1.);
      }`,
  });
  composer.addPass(warp);
  composer.addPass(new OutputPass());
  // The last pass gives some styles their print, screen or drawn look.
  finish = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      kind: { value: 0 },
      size: { value: new THREE.Vector2(1, 1) },
      ink: { value: new THREE.Color() },
      dark: { value: new THREE.Color() },
      pale: { value: new THREE.Color() },
      paper: { value: new THREE.Color() },
      calm: { value: 0 },
    },
    vertexShader: `varying vec2 at; void main(){ at=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform int kind; uniform vec2 size; uniform vec3 ink,dark,pale,paper; uniform float calm; varying vec2 at;
      float lum(vec3 c){ return dot(c,vec3(.3,.59,.11)); }
      vec3 tap(vec2 off){ return texture2D(tDiffuse,at+off/size).rgb; }
      float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){
        vec3 c=tap(vec2(0.)),raw=c; vec2 p=at*size; float l=lum(c);
        if(kind==2) c*=.82+.3*step(.5,fract(p.y/3.));
        if(kind==3||kind==4){
          vec2 w=kind==4?vec2(hash(floor(p/7.)),hash(floor(p/7.)+4.))*1.6:vec2(0.);
          vec3 gx=tap(vec2(1.3,0.)+w)-tap(vec2(-1.3,0.)+w), gy=tap(vec2(0.,1.3)+w)-tap(vec2(0.,-1.3)+w);
          float edge=smoothstep(.13,.3,length(gx)+length(gy));
          if(kind==4){
            float shade=step(.62,fract((p.x+p.y)/7.))*step(l,.72)+step(.62,fract((p.x-p.y)/7.))*step(l,.45);
            c=mix(mix(c,paper,.45),ink,.28*min(1.,shade));
          }
          c=mix(c,ink,edge);
        }
        if(kind==5) c=floor(c*7.+.5)/7.;
        if(kind==6) c=mix(dark,pale,smoothstep(.05,.95,floor(l*6.+.5)/6.));
        if(kind==7) c=mix(c,vec3(l)*vec3(1.05,1.,.92),.35)+(hash(p)-.5)*.07;
        gl_FragColor=vec4(mix(c,raw,calm),1.);
      }`,
  });
  composer.addPass(finish);
}
function fitWorld() {
  const width = stage.clientWidth,
    height = stage.clientHeight;
  if (!width || !look3d) return;
  // Pixel styles draw at half size for the chunky look. The rest are nearly full size.
  const chunky = look3d.recipe.lens === "pixel";
  const ratio = chunky ? (lean ? 0.34 : 0.5) : lean ? 0.5 : 0.85;
  renderer.setPixelRatio(ratio);
  renderer.setSize(width, height, false);
  composer.setPixelRatio(ratio);
  composer.setSize(width, height);
  finish.uniforms.size.value.set(width * ratio, height * ratio);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  // Keep the moon on screen when the view is narrow.
  sky.moonAt.value.x = -Math.min(0.42, camera.aspect * 0.42);
  starmap.fit(width, height, camera.aspect < 0.8 ? 74 : 60);
  title.mesh.scale.setScalar(Math.min(1, (camera.aspect * 62) / 70));
}

function pick() {
  ray.setFromCamera(pointer, camera);
  ray.far = 95;
  const [hit] = ray.intersectObjects(
    targets.filter(
      (target) => target.parent.visible && target.parent.parent.visible,
    ),
    false,
  );
  return hit?.object ?? null;
}
function setHover(target) {
  if (target === hovered) return;
  hovered = target;
  tip.hidden = !target;
  stage.style.cursor = target ? "pointer" : "";
  if (!target) return;
  // Gems are picked up just by reaching them.
  if (target.userData.take) {
    target.userData.take();
    hovered = null;
    tip.hidden = true;
    return;
  }
  tip.replaceChildren(
    make("b", { textContent: target.userData.name }),
    make("span", { textContent: target.userData.note }),
  );
  blip(700);
}

function frame3d(now) {
  running = 0;
  if (!room.open || document.hidden) return;
  if (stale) makeWorld();
  // Changing mode: the sun or moon sets, the world is rebuilt in the dark, and the
  // other one rises.
  if (dusk) {
    dusk.at = Math.min(
      1,
      dusk.at + Math.min(0.04, (now - before) / 1000) / 1.8,
    );
    if (dusk.at >= 0.5 && !dusk.changed) {
      dusk.changed = true;
      makeWorld();
    }
  }
  const sunk = dusk ? smoothstep(1 - Math.abs(dusk.at * 2 - 1), 0, 1) : 0;
  if (dusk?.at === 1) dusk = null;
  warp.uniforms.dim.value = 1 - sunk * 0.82;
  const gap = now - before;
  const dt = Math.min(0.05, gap / 1000);
  before = now;
  const still = calm.matches;
  if (!still) clock += dt;

  if (touring) {
    room.scrollTop += dt * range() * 0.022;
    if (room.scrollTop >= range() - 2) tour(false);
  }
  const goal = range() > 0 ? room.scrollTop / range() : 0;
  const was = place;
  place = still ? goal : damp(place, goal, 4.5, dt);
  const raw = dt && !still ? (place - was) / dt : 0;
  velocity = still ? 0 : damp(velocity, clamp(raw * 9, -1.6, 1.6), 6, dt);
  soft.x = still ? 0 : damp(soft.x, pointer.x, 5, dt);
  soft.y = still ? 0 : damp(soft.y, pointer.y, 5, dt);

  gaze.x = damp(gaze.x, gaze.goalX, 7, dt);
  gaze.y = damp(gaze.y, gaze.goalY, 7, dt);
  if (!pull) {
    gaze.goalX = damp(gaze.goalX, 0, 1.1, dt);
    gaze.goalY = damp(gaze.goalY, 0, 1.1, dt);
  }
  const [x, y, z] = along(place);
  const wander =
    smoothstep(place, 0.12, 0.2) * (1 - smoothstep(place, 0.44, 0.52));
  // Hold the camera steadier at the constellation, where there are names to read.
  const steady = 1 - chartShown(place) * 0.85;
  const leanX = soft.x * steady,
    leanY = soft.y * steady;
  camera.position.set(
    x + leanX * 2.4 + Math.sin(place * 40) * wander * 1.6,
    y + leanY * 1.4 + (still ? 0 : Math.sin(clock * 0.8) * 0.25),
    z,
  );
  camera.rotation.order = "YXZ";
  camera.rotation.set(
    leanY * 0.09 + 0.02 + gaze.y,
    -leanX * 0.13 + gaze.x,
    -leanX * 0.02 - Math.sin(place * 40) * wander * 0.05,
  );
  const fov = (camera.aspect < 0.8 ? 74 : 60) + Math.abs(velocity) * 13;
  if (Math.abs(fov - camera.fov) > 0.05) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  camera.updateMatrixWorld();

  const night = nightAt(place);
  sky.night.value = water.night.value = night;
  sky.time.value = water.time.value = clock;
  sky.height.value = lerp(0.08, -0.3, night) - sunk * 0.38;
  sky.moonDrop.value = (1 - night) * 0.7 + sunk * 0.62;
  water.eye.value.copy(camera.position);
  fog.color.copy(dawnFog).lerp(darkFog, night);
  sun.color.set(look3d.beams[0]).lerp(colour.set(look3d.beams[1]), night);
  sun.intensity = lerp(2.4, look3d.light ? 2 : 1.3, night);
  hemisphere.intensity = lerp(2, look3d.light ? 2 : 1.1, night);
  scene.children.forEach((child) => {
    if (child.renderOrder === -1) child.position.copy(camera.position);
  });

  // Far scenery keeps pace with the ship, each row a little slower than the last.
  flats.forEach(({ mesh, follow }, i) => {
    mesh.position.z = camera.position.z * follow;
    mesh.position.x = camera.position.x * follow * 0.6 - soft.x * i * 3;
    mesh.material.color
      .copy(fog.color)
      .lerp(colour.set(look3d.land[0]), 0.2 + i * 0.22);
  });
  swell.ring.value.w += dt;
  if (mouse.active && !still && !pull) {
    ray.setFromCamera(pointer, camera);
    const { origin, direction } = ray.ray;
    const reach = direction.y < -0.03 ? (origin.y - 3) / -direction.y : 0;
    if (reach > 0 && reach < 140)
      swell.at.value.lerp(
        ray.ray.at(reach, dummy.position),
        1 - Math.exp(-dt * 8),
      );
  }
  for (const gate of gates) {
    const data = gate.userData;
    const inside = camera.position.z < gate.position.z;
    if (inside !== data.passed) {
      data.passed = inside;
      if (!still && Math.abs(velocity) > 0.02) {
        data.lit = 1;
        blip(inside ? 392 : 330, inside ? 587 : 262);
      }
    }
    data.lit = damp(data.lit, 0, 1.6, dt);
    gate.material.opacity = 0.45 + data.lit * 0.55;
    gate.rotation.z = data.rest + (still ? 0 : place * 3 + data.lit * 2);
    gate.scale.setScalar(1 + data.lit * 0.12);
  }
  gems.forEach(({ mesh }, i) => {
    mesh.rotation.set(clock * 0.7 + i, clock * 1.3, 0);
    mesh.scale.setScalar(1.15 + Math.sin(clock * 3 + i) * 0.12);
  });

  moveTitle(dt, still);
  moveGallery(dt, still);
  islands.forEach(({ group, gem }, i) => {
    const on = hovered === gem;
    group.position.y = 14 + Math.sin(clock * 0.7 + i * 2) * 0.7;
    group.rotation.y = still ? 0.4 : clock * 0.12 + i;
    gem.userData.kick = damp(gem.userData.kick, 0, 3, dt);
    gem.rotation.y +=
      dt * (still ? 0 : (on ? 5 : 1.2) + gem.userData.kick * 20);
    gem.scale.setScalar(
      damp(gem.scale.x, on ? 1.5 : 1, 8, dt) + gem.userData.kick * 0.05,
    );
  });
  const chartOn = chartShown(place);
  starmap.move({
    dt,
    clock,
    still,
    shown: chartOn,
    soft,
    hovered,
    camera,
    width: stage.clientWidth,
    height: stage.clientHeight,
    eye: camera.position.y,
  });
  finish.uniforms.calm.value = chartOn * 0.65;
  // Less glow here, or pale pictures lose their shape.
  bloom.strength = glow * (1 - chartOn * 0.85);
  alien.jump = Math.max(0, alien.jump - dt * 1.1);
  alien.group.position.y =
    19 + Math.sin(alien.jump * Math.PI) * 8 + Math.sin(clock * 1.4) * 0.5;
  alien.group.rotation.set(
    -soft.y * 0.35,
    soft.x * 0.7 + alien.jump * Math.PI * 2,
    0,
  );
  const blink = !still && clock % 3.6 < 0.13 ? 0.15 : 1.9;
  for (const eye of alien.eyes) eye.scale.y = blink;

  ship.visible = mouse.active && !still && place > 0.02 && chartOn < 0.3;
  const reachX = 5.2 * Math.min(1.6, camera.aspect);
  ship.position.x = damp(
    ship.position.x,
    pointer.x * reachX * 0.92 + 0.9,
    5,
    dt,
  );
  ship.position.y = damp(ship.position.y, pointer.y * 5 - 0.9, 5, dt);
  ship.rotation.set(
    0.3,
    Math.sin(clock * 1.3) * 0.35,
    (ship.position.x - pointer.x * reachX) * 0.16,
  );
  dust.position.y = Math.sin(clock * 0.3) * 1.5;
  dust.material.size = 0.24 + Math.abs(velocity) * 0.3;
  moveBursts(dt);

  if (mouse.active) setHover(pick());
  for (const { card, from, to } of cards) {
    card.classList.toggle("shown", place >= from && place < to);
    // Text slides past a little faster than the view behind it.
    const middle = (Math.max(0, from) + Math.min(1, to)) / 2;
    if (!still)
      card.style.transform = `translate(${(-soft.x * 10).toFixed(1)}px,${((middle - place) * 420 + soft.y * 6).toFixed(1)}px)`;
  }
  const spot = stops3d.findLastIndex(([, at]) => place >= at - 0.03);
  [...dots.children].forEach((dot, i) =>
    dot.setAttribute("aria-current", String(i === spot)),
  );
  stage.style.setProperty("--trip", place.toFixed(3));
  if (place > 0.97) earn("deep");

  warp.uniforms.speed.value = Math.abs(velocity);
  composer.render(dt);

  // Step down once if this device can't keep up.
  slow = gap > 34 && gap < 500 ? slow + 1 : Math.max(0, slow - 2);
  if (!lean && slow > 50) {
    lean = true;
    bloom.enabled = false;
    fitWorld();
  }
  go();
}
function go() {
  if (!running && room.open && !document.hidden)
    running = requestAnimationFrame(frame3d);
}

const aim = (event) => {
  const box = stage.getBoundingClientRect();
  mouse.x = event.clientX - box.left;
  mouse.y = event.clientY - box.top;
  pointer.set((mouse.x / box.width) * 2 - 1, 1 - (mouse.y / box.height) * 2);
  tip.style.left = `${clamp(mouse.x, 130, Math.max(130, box.width - 130))}px`;
  tip.style.top = `${mouse.y}px`;
  tip.classList.toggle("below", mouse.y < 120);
};
// Hold and drag to look around.
let pull = null,
  dragged = false;
stage.addEventListener("pointerdown", (event) => {
  dragged = false;
  if (event.pointerType === "touch" || event.button || calm.matches) return;
  if (event.target.closest("button, .caption.shown")) return;
  pull = {
    x: event.clientX,
    y: event.clientY,
    fromX: gaze.goalX,
    fromY: gaze.goalY,
  };
});
for (const ending of ["pointerup", "pointercancel"])
  addEventListener(ending, () => {
    dragged = Boolean(pull?.moved);
    pull = null;
    stage.style.cursor = "";
  });
stage.addEventListener("pointermove", (event) => {
  if (event.pointerType === "touch") return;
  if (pull) {
    const dx = event.clientX - pull.x,
      dy = event.clientY - pull.y;
    if (Math.hypot(dx, dy) > 6) pull.moved = true;
    if (pull.moved) {
      gaze.goalX = clamp(pull.fromX + dx * 0.0026, -1.1, 1.1);
      gaze.goalY = clamp(pull.fromY + dy * 0.002, -0.45, 0.5);
      stage.style.cursor = "grabbing";
      setHover(null);
      mouse.active = false;
      return;
    }
  }
  aim(event);
  mouse.active = !event.target.closest("button, .caption.shown");
  if (!mouse.active) setHover(null);
});
stage.addEventListener("pointerleave", () => {
  mouse.active = false;
  pointer.set(0, 0);
  setHover(null);
});
stage.addEventListener("click", (event) => {
  if (event.target.closest("button, .caption.shown")) return;
  if (dragged) return (dragged = false);
  // Panels drift, so a mouse click opens whatever is highlighted at that moment.
  const lit = event.pointerType === "touch" ? null : hovered;
  aim(event);
  const target = lit ?? pick();
  if (target) target.userData.open();
  else if (!starmap.back()) {
    // The sun and the moon in the sky are the light switch here too.
    const way = ray.ray.direction;
    const moon = sky.moonAt.value;
    const near = (x, y) => Math.hypot(way.x - x, way.y - y);
    const onSun = near(0, sky.height.value) < 0.15,
      onMoon = near(moon.x, moon.y - sky.moonDrop.value) < 0.1;
    if (way.z < 0 && chartShown(place) < 0.3 && (onSun || onMoon))
      return toggleMode();
    explode(ray.ray.at(24, new THREE.Vector3()), 26);
    // Send a wave through the ground from where the click lands.
    const { origin, direction } = ray.ray;
    const reach = direction.y < -0.02 ? (origin.y + 1) / -direction.y : 60;
    const spot = ray.ray.at(Math.min(reach, 160), new THREE.Vector3());
    if (!calm.matches) swell.ring.value.set(spot.x, spot.z, 0, 0);
    blip(220, 330);
  }
  if (event.pointerType === "touch") pointer.set(0, 0);
});
addEventListener("resize", fitWorld);
let dusk = null,
  builtMode;
document.addEventListener("restyle", () => {
  const mode = root.dataset.mode ?? "";
  const turned =
    look3d && look3d.id === sceneStyle() && mode !== builtMode && room.open;
  if (turned && !calm.matches) dusk = { at: 0, changed: false };
  else {
    stale = true;
    dusk = null;
  }
  go();
});
// Escape steps out of a tool first, and leaves the world on the next press.
room.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && starmap?.back()) event.preventDefault();
});
document.addEventListener("visibilitychange", go);

window.deepWorld = {
  // Used by tools/check.py
  stats: () => ({ ...renderer.info.memory, place, gaze: gaze.goalX }),
  sky: () => ({
    night: sky.night.value,
    sun: sky.height.value,
    moon: sky.moonAt.value.y - sky.moonDrop.value,
    turning: Boolean(dusk),
  }),
  gem: () =>
    gems
      .find(({ holder }) => holder.visible)
      ?.mesh.position.clone()
      .project(camera),
  // Used by tools/check.py to find a project in the constellation.
  star: (name) => starmap.where(name, camera),
  async enter() {
    if (!renderer) {
      await document.fonts.ready;
      try {
        build();
      } catch (error) {
        renderer = null;
        throw error;
      }
    }
    room.showModal();
    room.scrollTop = 0;
    place = velocity = 0;
    tour(false);
    before = performance.now();
    if (stale) await document.fonts.load(`700 34px ${skinNow().font}`);
    if (stale) makeWorld();
    fitWorld();
    go();
  },
};
