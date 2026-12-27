// The hero landscape in plain WebGL2: five image layers and a cloud of glowing dots.
// Runs in a background thread, so starting the graphics card never freezes the page.
import sky from "./art/sky.png";
import peaks from "./art/peaks.png";
import lake from "./art/lake.png";
import pines from "./art/pines.png";
import cliff from "./art/cliff.png";

const vertexShader = `
attribute vec2 corner;
uniform vec2 shift, stretch;
varying vec2 tex;
void main(){
  tex=corner*.5+.5;
  gl_Position=vec4(corner*stretch+shift/vec2(360.,175.),0.,1.);
}`;
const dotVertex = `
attribute vec2 place;
attribute vec3 tint;
varying vec3 glow;
void main(){
  glow=tint;
  gl_PointSize=1.;
  gl_Position=vec4(place/vec2(360.,175.),0.,1.);
}`;
const dotFragment = `
precision highp float;
varying vec3 glow;
void main(){
  vec3 c=max(glow,0.);
  gl_FragColor=vec4(mix(pow(c,vec3(.41666))*1.055-.055,c*12.92,vec3(lessThanEqual(c,vec3(.0031308)))),1.);
}`;
const fragmentShader = `
precision highp float;
uniform sampler2D art;
uniform float night, moon, scroll, seconds;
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
    float sink=floor(scroll*75.);
    vec2 q=p-vec2(519.,160.+sink);
    float sunY=p.y-sink;
    float radius=length(q);
    float stripe=mod(sunY-164.,8.);
    bool gap=sunY>=164. && stripe<=min(5.,floor((sunY-158.)/7.));
    vec3 sun=mix(vec3(1.,.97,.77),vec3(1.,.47,.42),smoothstep(114.,211.,sunY));
    if(radius<=46. && !gap) c.rgb=mix(sun,c.rgb,moon);
    if(radius<=46. && length(q-vec2(22.,-13.))>39.) c.rgb=mix(c.rgb,vec3(.8,.95,1.),moon);
    c.rgb+=vec3(.25,.17,.11)*exp(-radius*.021);
  }
  float t=clamp((p.x-160.)/290.,0.,1.);
  float fade=(.05+.95*smoothstep(0.,1.,t))*clamp((350.-p.y)/65.,0.,1.);
  c.rgb=mix(vec3(9.,10.,22.)/255.,c.rgb,fade);
  // Scrolling breaks the landscape into blocks from the bottom up.
  vec2 cell=floor(gl_FragCoord.xy/6.);
  float grain=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);
  if(scroll*.45-cell.y*6./350.+grain*.25>.25) c.rgb=vec3(9.,10.,22.)/255.;
  gl_FragColor=c;
}`;

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const COUNT = 115;

async function loadImage(src) {
  const blob = await (await fetch(src)).blob();
  // Workers ignore the texture flip setting for bitmaps, so flip while decoding.
  return createImageBitmap(blob, {
    imageOrientation: "flipY",
    premultiplyAlpha: "none",
    colorSpaceConversion: "none",
  });
}

// Compile everything first and ask for results last, so the browser can work in parallel.
async function createPrograms(gl) {
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const programs = [
    [vertexShader, fragmentShader, "corner"],
    [dotVertex, dotFragment, "place", "tint"],
  ].map(([vertex, fragment, ...attributes]) => {
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    attributes.forEach((name, i) => gl.bindAttribLocation(program, i, name));
    gl.linkProgram(program);
    return program;
  });
  if (parallel)
    while (
      !gl.isContextLost() &&
      !programs.every((program) =>
        gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR),
      )
    )
      await new Promise((resolve) => setTimeout(resolve, 16));
  for (const program of programs)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(program) || "Shader failed to link");
  return programs;
}

// Upload everything to the graphics card and return a function that draws one frame.
async function createPainter(gl, images) {
  const [layers, dots] = await createPrograms(gl);
  const at = Object.fromEntries(
    ["shift", "stretch", "night", "moon", "scroll", "seconds", "layer"].map(
      (name) => [name, gl.getUniformLocation(layers, name)],
    ),
  );
  const textures = images.map((image) => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    for (const [key, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
      [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, key, value);
    return texture;
  });
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  );
  const dust = gl.createBuffer();
  gl.enableVertexAttribArray(0);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.viewport(0, 0, 720, 350);

  return ({ planes, points, night, moon, scroll, seconds }) => {
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(layers);
    gl.uniform1f(at.night, night);
    gl.uniform1f(at.moon, moon);
    gl.uniform1f(at.scroll, scroll);
    gl.uniform1f(at.seconds, seconds);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.disableVertexAttribArray(1);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    planes.forEach(({ x, y, wide, tall }, i) => {
      gl.bindTexture(gl.TEXTURE_2D, textures[i]);
      gl.uniform1i(at.layer, i);
      gl.uniform2f(at.shift, x, y);
      gl.uniform2f(at.stretch, wide, tall);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
    gl.useProgram(dots);
    gl.enable(gl.BLEND);
    gl.bindBuffer(gl.ARRAY_BUFFER, dust);
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 20, 0);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 20, 8);
    gl.drawArrays(gl.POINTS, 0, COUNT);
    gl.disable(gl.BLEND);
  };
}

const frameSoon = self.requestAnimationFrame
  ? (run) => requestAnimationFrame(run)
  : (run) => setTimeout(() => run(performance.now()), 33);

// The page sends changes to this state: theme, scroll, pointer and visibility.
const state = {
  dark: false,
  reduced: false,
  visible: true,
  scroll: 0,
  pointer: { x: 999, y: 999 },
};
let schedule = () => {};
self.onmessage = async ({ data }) => {
  const { canvas, ...changes } = data;
  Object.assign(state, changes);
  if (canvas) await start(canvas);
  schedule();
};

async function start(canvas) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
  if (!gl) return;
  const images = await Promise.all(
    [sky, peaks, lake, pines, cliff].map(loadImage),
  );
  let paint = await createPainter(gl, images);
  let seconds = 0,
    night = 0,
    moon = 0;
  // Each dot is x, y, red, green, blue. They drift, and scatter near the pointer.
  const points = new Float32Array(COUNT * 5);
  const seeds = Array.from({ length: COUNT }, (_, i) => ({
    x: Math.random() * 720 - 360,
    y: i < 80 ? Math.random() * 118 + 57 : Math.random() * 94 - 117,
    phase: Math.random() * 10,
  }));
  const offset = { x: 0, y: 0 };
  let waiting = false,
    shown = false,
    last = 0;
  function draw(now) {
    waiting = false;
    // Always draw once, so there is a picture ready to swap in.
    if ((shown && !state.visible) || gl.isContextLost()) return;
    const dt = Math.min(0.08, (now - last) / 1000);
    if (dt < 0.03 && !state.reduced) return schedule();
    last = now;
    const { pointer } = state;
    const away = pointer.x === 999;
    const target = {
      x: away ? 0 : clamp(pointer.x / 360, -1, 1),
      y: away ? 0 : clamp(pointer.y / 175, -1, 1),
    };
    let scroll = 0;
    if (state.reduced) {
      night = moon = +state.dark;
      offset.x = offset.y = 0;
    } else {
      seconds += dt;
      // Leaving the hero sinks the sun and brings on the night.
      scroll = state.scroll;
      moon += (+state.dark - moon) * (1 - Math.exp(-4 * dt));
      night = Math.max(moon, scroll * 0.85);
      const ease = 1 - Math.exp(-5 * dt);
      offset.x += (target.x - offset.x) * ease;
      offset.y += (target.y - offset.y) * ease;
    }
    const planes = images.map((_, i) => ({
      x: Math.round(-offset.x * i * i * 0.68),
      y: Math.round(-offset.y * i * 1.4 - scroll * (4 - i) * 9),
      wide: 1 + i * i * 0.0022,
      tall: 1 + i * 0.009,
    }));
    seeds.forEach(({ x, y, phase }, i) => {
      const t = seconds + phase;
      const dx = x - pointer.x,
        dy = y - pointer.y;
      const scatter = state.reduced ? 0 : Math.exp(-(dx * dx + dy * dy) / 1000);
      const brightness =
        (0.34 + 0.31 * Math.sin(t * 1.6 + i)) * (x < 0 ? 0.32 : 1) + scatter;
      points.set(
        [
          x + dx * scatter + Math.sin(t * 0.6) * 5,
          y + dy * scatter + Math.cos(t * 0.5) * 4,
          brightness,
          brightness * 0.7,
          brightness * (y < 0 ? 0.28 : 1),
        ],
        i * 5,
      );
    });
    paint({ planes, points, night, moon, scroll, seconds });
    if (!shown) {
      shown = true;
      postMessage("ready");
    }
    if (!state.reduced) schedule();
  }
  schedule = () => {
    if (waiting) return;
    waiting = true;
    frameSoon(draw);
  };
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    postMessage("lost");
  });
  canvas.addEventListener("webglcontextrestored", async () => {
    paint = await createPainter(gl, images);
    postMessage("restored");
    schedule();
  });
}
