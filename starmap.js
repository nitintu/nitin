// The project constellation in the 3D world: a chart that opens in front of the
// scenery, with a block for every tool and a picture for every project. Picking a tool
// lays its projects out as cards. Bundled into world.min.js.
import * as THREE from "three";

const { damp, clamp, lerp, smoothstep } = THREE.MathUtils;
const DISTANCE = 27;
export const CHART = { from: 0.785, to: 0.88, z: -340 - DISTANCE };
export const chartShown = (place) =>
  smoothstep(place, 0.745, 0.785) * (1 - smoothstep(place, 0.875, 0.895));

const dummy = new THREE.Object3D();
const spot = new THREE.Vector3();
const ink = new THREE.Color();
const LINKS = 80,
  BENDS = 10,
  PULSES = 48;

// Push boxes apart until none overlap, while each stays as near its home as it can.
function settle(items, halfWide, halfTall) {
  for (let pass = 0; pass < 500; pass++) {
    const ease = pass < 380 ? 0.03 : 0;
    for (const item of items) {
      item.x += (item.homeX - item.x) * ease;
      item.y += (item.homeY - item.y) * ease;
    }
    for (let i = 0; i < items.length; i++)
      for (let j = i + 1; j < items.length; j++) {
        const a = items[i],
          b = items[j];
        const dx = a.x - b.x || 0.01,
          dy = a.y - b.y || 0.01;
        const overX = a.w + b.w - Math.abs(dx),
          overY = a.h + b.h - Math.abs(dy);
        if (overX <= 0 || overY <= 0) continue;
        // Tools are heavier than projects, so the plan keeps its shape.
        const share = a.heavy === b.heavy ? 0.5 : a.heavy ? 0.15 : 0.85;
        if (overX < overY) {
          a.x += Math.sign(dx) * overX * share;
          b.x -= Math.sign(dx) * overX * (1 - share);
        } else {
          a.y += Math.sign(dy) * overY * share;
          b.y -= Math.sign(dy) * overY * (1 - share);
        }
      }
    for (const item of items) {
      item.x = clamp(item.x, -halfWide + item.w, halfWide - item.w);
      item.y = clamp(item.y, -halfTall + item.h, halfTall - item.h);
    }
  }
}

export function makeStarmap({
  look,
  shapes,
  skinMaterial,
  paintings,
  targets,
  tags,
  card,
}) {
  const { recipe } = look;
  const group = new THREE.Group();
  group.position.z = CHART.z;
  const hex = (a, b, k) => toHex(mixColors(a, b, k));
  // Everything is drawn after the scenery, on a clean depth buffer, so hills and
  // trees can't poke through. That needs every material in the transparent pass.
  const onTop = (mesh, order = 11) => {
    mesh.renderOrder = order;
    mesh.material.transparent = true;
    mesh.material.fog = false;
    mesh.frustumCulled = false;
    return mesh;
  };
  const plate = onTop(
    new THREE.Mesh(
      new THREE.PlaneGeometry(300, 200),
      new THREE.MeshBasicMaterial({
        color: toHex(look.bg),
        depthTest: false,
        depthWrite: false,
      }),
    ),
    10,
  );
  plate.position.z = -9;
  plate.onAfterRender = (renderer) => renderer.clearDepth();
  group.add(plate);

  // Faint rings in the style's own shape turn slowly behind the chart.
  const corners =
    { triangle: 3, diamond: 4, square: 4, plus: 4, hex: 6 }[recipe.node] ?? 64;
  const rings = [6, 11, 16.5, 23].map((size, i) => {
    const points = Array.from({ length: corners }, (_, n) => {
      const at =
        (n / corners) * Math.PI * 2 +
        (recipe.node === "square" ? Math.PI / 4 : Math.PI / 2);
      return new THREE.Vector3(Math.cos(at) * size, Math.sin(at) * size, 0);
    });
    const ring = onTop(
      new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(points),
        new THREE.LineBasicMaterial({
          color: hex(look.bg, parse(look.accents[i % 3]), 0.45),
          depthWrite: false,
        }),
      ),
    );
    ring.position.z = -7 + i * 0.4;
    group.add(ring);
    return ring;
  });

  const tag = (text, className, run, title) => {
    const button = make("button", { className, onclick: run }, tags);
    make("b", { textContent: text }, button);
    if (title) button.setAttribute("aria-label", title);
    return button;
  };
  let focus = null,
    lit = null,
    pointed = null,
    idle = 0,
    area = null,
    ready = false;

  const tools = hubs.map(({ tool }, i) => {
    const count = uses[tool].length;
    const mesh = onTop(
      new THREE.Mesh(
        shapes[recipe.piece](),
        look.original
          ? new THREE.MeshLambertMaterial({
              color: look.block[0],
              emissive: look.block[1],
            })
          : skinMaterial({ color: look.accents[i % 3] }),
      ),
    );
    const item = {
      tool,
      mesh,
      count,
      heavy: true,
      size: 1.5 + count * 0.09,
      at: new THREE.Vector3(),
      goal: new THREE.Vector3(),
      scale: 0,
      goalScale: 0,
      turn: 0,
    };
    mesh.userData = {
      name: tool,
      note: `${count} projects. Click to lay them out.`,
      open: () => pick(item),
      star: item,
    };
    item.label = tag(
      tool,
      "tag tool",
      () => pick(item),
      `${tool}, ${count} projects`,
    );
    make("i", { textContent: count }, item.label);
    item.label.onpointerenter = item.label.onfocus = () => (pointed = item);
    item.label.onpointerleave = item.label.onblur = () => (pointed = null);
    targets.push(mesh);
    group.add(mesh);
    return item;
  });
  const face = new THREE.PlaneGeometry(1.78, 1);
  const frame = new THREE.BoxGeometry(1.78, 1, 0.1);
  const stars = projects.map((project) => {
    const picture = onTop(
      new THREE.Mesh(
        face,
        new THREE.MeshBasicMaterial({ map: paintings(project) }),
      ),
    );
    const edge = onTop(
      new THREE.Mesh(
        frame,
        new THREE.MeshBasicMaterial({ color: hues[project.category] }),
      ),
    );
    edge.scale.set(1.07, 1.12, 1);
    edge.position.z = -0.07;
    const holder = new THREE.Group();
    holder.add(edge, picture);
    group.add(holder);
    const item = {
      project,
      holder,
      picture,
      edge,
      heavy: false,
      links: tools.filter(({ tool }) => uses[tool].includes(project)),
      at: new THREE.Vector3(),
      goal: new THREE.Vector3(),
      scale: 0,
      goalScale: 0,
    };
    const open = () => {
      earn("map");
      showProject(project);
    };
    picture.userData = {
      name: project.name,
      note: project.summary,
      open,
      star: item,
    };
    item.label = tag(project.name, "tag name", open, `Open ${project.name}`);
    item.label.onpointerenter = item.label.onfocus = () => (pointed = item);
    item.label.onpointerleave = item.label.onblur = () => (pointed = null);
    targets.push(picture);
    return item;
  });

  const links = stars.flatMap((star, i) =>
    star.links.map((tool) => ({
      star,
      tool,
      hue: new THREE.Color(hues[star.project.category]),
      seed: i * 0.37,
    })),
  );
  const count = Math.min(LINKS, links.length);
  // Three strands per thread: the outer two only spread when the thread is lit.
  const corner = new Float32Array(count * BENDS * 2 * 3 * 3);
  const tint = new Float32Array(corner.length);
  const lines = new THREE.BufferGeometry();
  lines.setAttribute("position", new THREE.BufferAttribute(corner, 3));
  lines.setAttribute("color", new THREE.BufferAttribute(tint, 3));
  const threads = onTop(
    new THREE.LineSegments(
      lines,
      new THREE.LineBasicMaterial({ vertexColors: true, depthWrite: false }),
    ),
  );
  group.add(threads);
  const pulses = onTop(
    new THREE.InstancedMesh(
      shapes[recipe.piece](),
      new THREE.MeshBasicMaterial({ color: toHex(look.text) }),
      PULSES,
    ),
    12,
  );
  group.add(pulses);
  const quiet = new THREE.Color(
    hex(look.bg, look.text, look.light ? 0.4 : 0.34),
  );
  const hushed = new THREE.Color(hex(look.bg, look.text, 0.14));

  // A point along a thread, bent the way this style bends its lines.
  const along = (from, to, k, out) => {
    const dx = to.x - from.x,
      dy = to.y - from.y;
    if (recipe.link === "elbow") {
      const first = Math.min(1, k * 2),
        then = Math.max(0, k * 2 - 1);
      return out.set(
        from.x + dx * first,
        from.y + dy * then,
        lerp(from.z, to.z, k) - 0.6,
      );
    }
    const bow = { curve: 0.2, sketch: 0.09, wave: 0.2 }[recipe.link] ?? 0;
    const lift = Math.sin(k * Math.PI) * bow;
    return out.set(
      from.x + dx * k - dy * lift,
      from.y + dy * k + dx * lift,
      lerp(from.z, to.z, k) - 0.6 - Math.sin(k * Math.PI) * 1.2,
    );
  };

  // Work out where everything goes, in world units, from the free part of the screen.
  function fit(width, height, fov) {
    const unit = (2 * DISTANCE * Math.tan((fov * Math.PI) / 360)) / height;
    const phone = width < 760;
    const free = phone
      ? { left: 14, right: 14, top: 112, foot: 190 }
      : { left: 44, right: 160, top: 84, foot: 164 };
    // Some fonts make the text card taller than usual.
    free.foot = Math.max(free.foot, card.tall() + (phone ? 72 : 64));
    area = {
      wide: ((width - free.left - free.right) * unit) / 2,
      tall: ((height - free.top - free.foot) * unit) / 2,
      x: ((free.left - free.right) * unit) / 2,
      y: ((free.foot - free.top) * unit) / 2,
      unit,
      phone,
    };
    const { wide, tall } = area;
    const room = wide * tall * 4;
    const tile = Math.min(1.75, Math.sqrt((room * 0.19) / stars.length / 1.78));
    const block = clamp(Math.sqrt(room) / 30, 0.62, 1);
    tools.forEach((item, i) => {
      // Plans with tools in the middle leave no room for the pictures here.
      const net = recipe.net === "orbit" ? "ring" : recipe.net;
      const plan = phone ? "columns" : net;
      // Push the plan outwards, so the middle is free for the pictures.
      const [x, y] = plans[plan](i / tools.length, i, tools.length).map(
        (v) => Math.sign(v) * Math.min(1, Math.abs(v)) ** 0.7,
      );
      const size =
        item.size * block * (plan === "columns" && !phone ? 0.72 : 1);
      const text = ((item.tool.length + 3) * 7.8 + 26) * unit;
      item.w = Math.max(size * 0.75, text / 2) + 0.25;
      item.h = size * 0.74 + 19 * unit + 0.25;
      item.homeX = item.x = x * (wide - item.w);
      item.homeY = item.y = -y * (tall - item.h);
      item.block = size;
    });
    stars.forEach((item, i) => {
      item.w = tile * 0.95 + 0.16;
      item.h = tile * 0.56 + 0.16;
      item.tile = tile;
      const mean = (axis) =>
        item.links.length
          ? item.links.reduce((sum, tool) => sum + tool[axis], 0) /
            item.links.length
          : 0;
      item.homeX = item.x =
        mean("homeX") * 0.72 + Math.cos(i * 2.4) * wide * 0.16;
      item.homeY = item.y =
        mean("homeY") * 0.72 + Math.sin(i * 2.4) * tall * 0.16;
    });
    settle([...tools, ...stars], wide, tall);
    arrange();
  }
  function arrange() {
    if (!area) return;
    const { x, y, unit, phone } = area;
    // Open cards sit closer to the camera, so they need a little more margin.
    const wide = area.wide * 0.95,
      tall = area.tall * 0.93;
    const mine = focus
      ? stars.filter((star) => star.links.includes(focus))
      : [];
    if (focus) {
      // Find the number of columns that gives the biggest cards.
      const labelTall = 34 * unit;
      const top = focus.block * 1.9 + labelTall;
      const roomy = tall * 2 - top;
      let best = { size: 0 };
      for (let columns = 1; columns <= mine.length; columns++) {
        const rows = Math.ceil(mine.length / columns);
        const size = Math.min(
          ((wide * 2) / columns - 0.8) / 1.9,
          roomy / rows - labelTall - 0.3,
          phone ? 5 : 6.2,
        );
        if (size > best.size) best = { size, columns, rows };
      }
      const { size, columns, rows } = best;
      const stepX = Math.min((wide * 2) / columns, size * 1.9 + 1.6),
        stepY = Math.min(roomy / rows, size + labelTall + 0.9);
      const startY = tall - top - (roomy - rows * stepY) / 2;
      mine.forEach((star, i) => {
        const row = Math.floor(i / columns);
        const inRow = Math.min(columns, mine.length - row * columns);
        star.goal.set(
          x + ((i % columns) - (inRow - 1) / 2) * stepX,
          y + startY - row * stepY - size / 2,
          1,
        );
        star.goalScale = size;
      });
      focus.goal.set(x, y + tall - focus.block * 0.85, 1);
      focus.goalScale = focus.block * 1.25;
    }
    for (const star of stars)
      if (!mine.includes(star)) {
        star.goal.set(
          x + star.x,
          y + star.y,
          focus ? -5 : (chance(star.project.name.length * 7) - 0.5) * 1.4,
        );
        star.goalScale = focus ? 0 : star.tile;
      }
    for (const tool of tools)
      if (tool !== focus) {
        tool.goal.set(x + tool.x, y + tool.y + 9 * unit, focus ? -5 : 0.4);
        tool.goalScale = focus ? 0 : tool.block;
      }
    if (!ready) {
      // The first time, everything flies in from around the edges.
      ready = true;
      for (const item of [...tools, ...stars])
        item.at.set(item.goal.x * 3.2, item.goal.y * 3.2, 14);
    }
  }
  function pick(item) {
    focus = item && item !== focus ? item : null;
    pointed = null;
    arrange();
    card.write(
      focus?.tool ?? null,
      focus ? `${focus.count} projects. Pick one to open it.` : null,
    );
    blip(...(focus ? [494, 740] : [494, 370]));
  }

  const place = (label, item, below, camera, width, height, on) => {
    label.hidden = !on;
    if (!on) return;
    spot.copy(item.at);
    spot.y -= below;
    group.localToWorld(spot).project(camera);
    label.style.transform = `translate(-50%,0) translate(${(((spot.x + 1) / 2) * width).toFixed(1)}px,${(((1 - spot.y) / 2) * height).toFixed(1)}px)`;
  };
  const joined = (a, b) =>
    !b || a === b || a.links?.includes(b) || b.links?.includes(a);

  function move({
    dt,
    clock,
    still,
    shown,
    soft,
    hovered,
    camera,
    width,
    height,
    eye,
  }) {
    group.visible = shown > 0.005;
    tags.hidden = shown < 0.6;
    if (!group.visible) {
      if (focus) pick(null);
      return;
    }
    // The camera always looks up by 0.02, which would leave the chart too low.
    group.position.y = eye + DISTANCE * 0.02;
    group.rotation.set(-soft.y * 0.08, soft.x * 0.16, 0);
    plate.material.opacity = shown * (look.light ? 0.93 : 0.9);
    rings.forEach((ring, i) => {
      ring.material.opacity = shown;
      ring.rotation.z = still ? 0 : clock * 0.03 * (i % 2 ? 1 : -1);
    });
    const over = pointed ?? hovered?.userData.star ?? null;
    idle = over ? 0 : idle + dt;
    // With nobody pointing, the chart shows off one tool after another.
    const show =
      !still && idle > 2 ? tools[Math.floor(idle / 2.6) % tools.length] : null;
    lit = focus ? (over?.project ? over : null) : (over ?? show);

    const ease = (from, to, speed) => (still ? to : damp(from, to, speed, dt));
    for (const [i, item] of tools.entries()) {
      item.at.set(
        ease(item.at.x, item.goal.x, 5),
        ease(item.at.y, item.goal.y, 5),
        ease(item.at.z, item.goal.z, 5),
      );
      const near = joined(item, lit);
      item.scale = ease(
        item.scale,
        item.goalScale * shown * (lit === item ? 1.25 : near ? 1 : 0.8),
        8,
      );
      item.mesh.position.copy(item.at);
      if (!still) item.mesh.position.y += Math.sin(clock * 1.1 + i) * 0.12;
      item.turn += still ? 0 : dt * (lit === item ? 2.4 : 0.45);
      item.mesh.rotation.set(0.35, item.turn + 0.5, 0);
      item.mesh.scale.setScalar(Math.max(0.0001, item.scale));
      item.mesh.visible = item.scale > 0.02;
      item.mesh.material.opacity =
        (near ? 1 : over ? 0.35 : 0.65) *
        (recipe.finish === "glass" ? 0.75 : 1);
      const on = !focus || focus === item;
      place(
        item.label,
        item,
        item.goalScale * 0.72 + 0.1,
        camera,
        width,
        height,
        on,
      );
      item.label.classList.toggle("lit", lit === item || focus === item);
      item.label.classList.toggle("dim", !near && Boolean(over));
    }
    for (const [i, item] of stars.entries()) {
      item.at.set(
        ease(item.at.x, item.goal.x, 5),
        ease(item.at.y, item.goal.y, 5),
        ease(item.at.z, item.goal.z + (lit === item ? 1.4 : 0), 5),
      );
      const near = joined(item, lit) || (focus && !lit?.project);
      item.scale = ease(
        item.scale,
        item.goalScale * shown * (lit === item ? (focus ? 1.06 : 1.5) : 1),
        8,
      );
      item.holder.position.copy(item.at);
      if (!still)
        item.holder.position.y += Math.sin(clock * 0.9 + i * 1.7) * 0.08;
      item.holder.rotation.set(
        0,
        still ? 0 : Math.sin(clock * 0.6 + i) * 0.14,
        0,
      );
      item.holder.scale.setScalar(Math.max(0.0001, item.scale));
      item.holder.visible = item.scale > 0.02;
      // The chart's own tour only hints at what belongs together.
      const { material } = item.picture,
        rim = item.edge.material;
      material.opacity = ease(
        material.opacity,
        near ? 1 : over ? 0.22 : 0.5,
        8,
      );
      rim.opacity = ease(rim.opacity, near ? 1 : 0.06, 8);
      place(
        item.label,
        item,
        item.goalScale * 0.56 + 0.1,
        camera,
        width,
        height,
        Boolean(focus && item.links.includes(focus)),
      );
      if (focus)
        item.label.style.maxWidth = `${((item.goalScale * 2.05) / area.unit).toFixed(0)}px`;
    }

    // Threads, then little pieces that travel along the lit ones.
    let v = 0,
      p = 0;
    links.slice(0, count).forEach(({ star, tool, hue, seed }) => {
      const on = focus
        ? tool === focus && (!lit || lit === star)
        : lit === star || lit === tool;
      const hide = focus && tool !== focus;
      ink.copy(on ? hue : lit || focus ? hushed : quiet);
      for (const strand of [-1, 0, 1])
        for (let k = 0; k < BENDS; k++)
          for (const end of [k, k + 1]) {
            along(
              tool.at,
              star.at,
              hide ? 0 : (end / BENDS) * Math.min(1, shown * 1.2),
              spot,
            );
            const spread =
              on || recipe.link === "double" ? strand * (on ? 0.05 : 0.09) : 0;
            // Dashed styles skip every other piece.
            const gap =
              ["dash", "dots"].includes(recipe.link) && k % 2 && end > k;
            if (gap && !on) along(tool.at, star.at, k / BENDS, spot);
            corner[v] = spot.x + spread;
            corner[v + 1] = spot.y + spread;
            corner[v + 2] = spot.z;
            ink.toArray(tint, v);
            v += 3;
          }
      if (!on || still) return;
      for (let n = 0; n < 3 && p < PULSES; n++) {
        const k = (clock * 0.45 + seed + n / 3) % 1;
        along(tool.at, star.at, k, dummy.position);
        dummy.rotation.set(clock * 2, clock * 3, 0);
        dummy.scale.setScalar(0.26 * Math.sin(k * Math.PI));
        dummy.updateMatrix();
        pulses.setMatrixAt(p++, dummy.matrix);
      }
    });
    lines.attributes.position.needsUpdate = true;
    lines.attributes.color.needsUpdate = true;
    pulses.count = p;
    pulses.visible = p > 0;
    pulses.instanceMatrix.needsUpdate = true;
  }
  return {
    group,
    fit,
    move,
    pick,
    back() {
      if (!focus) return false;
      pick(null);
      return true;
    },
    focused: () => focus?.tool ?? null,
    where(name, camera) {
      const star = stars.find(({ project }) => project.name === name);
      return star.holder.getWorldPosition(new THREE.Vector3()).project(camera);
    },
  };
}
