// Moving hero artwork for the styles that need it, and the "Moving artwork" choices in the
// style panel. themes.js downloads this file the first time an effect is needed.
// Every effect is drawn in a 200 × 200 space with the page's own colours.
const liveArt = (() => {
  const host = document.querySelector("#poster");
  const TAU = Math.PI * 2;
  const pointer = { x: 0.5, y: 0.4, sx: 0.5, sy: 0.4, seen: -9 };
  let ink = {},
    now = null,
    name = null,
    screen = null,
    clock = 0,
    last = 0,
    running = 0,
    visible = false;

  /* ---------- Drawn in 2D: each returns draw(pen, time, step) ---------- */
  const line = (pen, points, close) => {
    pen.beginPath();
    for (const [x, y] of points) pen.lineTo(x, y);
    if (close) pen.closePath();
    pen.stroke();
  };
  const effects2d = {
    // The pixel scene in miniature, in the colours of the page
    pixels() {
      const wide = 50,
        paper = document.createElement("canvas");
      paper.width = paper.height = wide;
      const small = paper.getContext("2d", { willReadFrequently: true });
      const alien = [
        "..#....#..",
        "...#..#...",
        "..######..",
        ".##.##.##.",
        "##########",
        "#.######.#",
        "#.#....#.#",
        "...##.##..",
      ];
      const order = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
      return (pen, t) => {
        const picture = small.createImageData(wide, wide);
        const cells = new Uint32Array(picture.data.buffer);
        const solid = ([r, g, b]) =>
          (255 << 24) |
          (Math.round(b) << 16) |
          (Math.round(g) << 8) |
          Math.round(r);
        const [a, b, c] = ink.rgb;
        const dark = ink.light ? white : ink.bgRgb;
        const skies = [0.06, 0.16, 0.3, 0.5]
          .map((k) => mixColors(dark, a, k))
          .concat([mixColors(a, b, 0.5), b])
          .map(solid);
        const far = solid(mixColors(ink.bgRgb, a, 0.42)),
          near = solid(mixColors(ink.bgRgb, c, 0.28)),
          grass = solid(c),
          star = solid(ink.textRgb);
        const lean = (pointer.sx - 0.5) * 14;
        for (let x = 0; x < wide; x++) {
          const back =
              30 -
              outlines.ridge((x + t * 0.6 + lean * 0.5) * 2.4 + 900, 1) * 5,
            front =
              40 - outlines.ridge((x + t * 1.6 + lean) * 1.8 + 900, 4) * 3;
          for (let y = 0; y < wide; y++) {
            const grain = order[(y % 4) * 4 + (x % 4)] / 16;
            const twinkle =
              chance(x * 3 + y * 71) > 0.985 &&
              y < 22 &&
              Math.sin(t * 2 + x) > -0.4;
            cells[y * wide + x] =
              y > front + 1
                ? near
                : y > front
                  ? grass
                  : y > back
                    ? far
                    : twinkle
                      ? star
                      : skies[
                          Math.max(
                            0,
                            Math.min(5, Math.floor((y / 32) * 5 + grain)),
                          )
                        ];
          }
        }
        small.putImageData(picture, 0, 0);
        small.fillStyle = ink.text;
        const ax = 20 + Math.round(Math.sin(t * 0.7) * 12),
          ay = 31 + (Math.floor(t * 5) % 2);
        alien.forEach((row, j) =>
          [...row].forEach(
            (dot, i) => dot === "#" && small.fillRect(ax + i, ay + j, 1, 1),
          ),
        );
        pen.imageSmoothingEnabled = false;
        pen.drawImage(paper, 0, 0, 200, 200);
      };
    },
    // A spinning ring, shaded with characters from light to dark
    ascii() {
      const wide = 50,
        high = 30,
        shades = ".,-~:;=!*#$@";
      let a = 1,
        b = 0.4;
      return (pen, t, dt) => {
        a += dt * (0.5 + (pointer.sy - 0.5));
        b += dt * (0.35 + (pointer.sx - 0.5) * 0.8);
        const depth = new Float32Array(wide * high),
          cells = new Int8Array(wide * high).fill(-1);
        const [ca, sa, cb, sb] = [
          Math.cos(a),
          Math.sin(a),
          Math.cos(b),
          Math.sin(b),
        ];
        for (let u = 0; u < TAU; u += 0.09)
          for (let v = 0; v < TAU; v += 0.03) {
            const cu = Math.cos(u),
              su = Math.sin(u),
              cv = Math.cos(v),
              sv = Math.sin(v);
            const ring = 2 + cu;
            const x = ring * (cb * cv + sa * sb * sv) - su * ca * sb,
              y = ring * (sb * cv - sa * cb * sv) + su * ca * cb,
              z = 1 / (6 + ca * ring * sv + su * sa);
            const i = Math.floor(wide / 2 + wide * 0.7 * z * x),
              j = Math.floor(high / 2 - high * 0.7 * z * y);
            const at = j * wide + i;
            if (i < 0 || j < 0 || i >= wide || j >= high || z < depth[at])
              continue;
            const glow =
              cv * cu * sb -
              ca * cu * sv -
              sa * su +
              cb * (ca * su - cu * sa * sv);
            depth[at] = z;
            cells[at] = Math.max(0, Math.min(11, Math.floor(glow * 8)));
          }
        pen.font = "700 6.7px Mono, monospace";
        pen.textBaseline = "top";
        // One pass per colour keeps this to a few long strings per row.
        [ink.faint, ink.a, ink.b].forEach((color, level) => {
          pen.fillStyle = color;
          for (let j = 0; j < high; j++) {
            let row = "";
            for (let i = 0; i < wide; i++) {
              const v = cells[j * wide + i];
              const mine = v < 0 ? 0 : v < 7 ? 1 : 2;
              row +=
                mine !== level
                  ? " "
                  : v < 0
                    ? (i * 7 + j * 13 + Math.floor(t * 2)) % 23 === 0
                      ? "."
                      : " "
                    : shades[v];
            }
            if (row.trim()) pen.fillText(row, 0, j * 6.67);
          }
        });
      };
    },
    // A small space game that plays itself. The ship aims at your pointer.
    vectors() {
      const rock = (x, y, size) => ({
        x,
        y,
        size,
        dx: (Math.random() - 0.5) * 26,
        dy: (Math.random() - 0.5) * 26,
        turn: Math.random() * 6,
        spin: Math.random() - 0.5,
        edge: Array.from({ length: 10 }, () => 0.7 + Math.random() * 0.4),
      });
      let rocks = Array.from({ length: 5 }, (_, i) =>
          rock(20 + i * 37, i % 2 ? 30 : 170, 17),
        ),
        shots = [],
        bits = [],
        aim = 0,
        wait = 0,
        score = 0;
      return (pen, t, dt) => {
        pen.lineWidth = 1.3;
        pen.lineJoin = "round";
        pen.shadowBlur = 9;
        const paint = (color) =>
          (pen.strokeStyle = pen.fillStyle = pen.shadowColor = color);
        let target = rocks[0];
        for (const r of rocks)
          if (
            Math.hypot(r.x - 100, r.y - 105) <
            Math.hypot(target.x - 100, target.y - 105)
          )
            target = r;
        const live = t - pointer.seen < 3;
        const want = Math.atan2(
          (live ? pointer.y * 200 : target.y) - 105,
          (live ? pointer.x * 200 : target.x) - 100,
        );
        aim +=
          Math.atan2(Math.sin(want - aim), Math.cos(want - aim)) *
          Math.min(1, dt * 6);
        if ((wait -= dt) < 0) {
          wait = 0.42;
          shots.push({
            x: 100,
            y: 105,
            dx: Math.cos(aim) * 170,
            dy: Math.sin(aim) * 170,
            life: 1,
          });
        }
        paint(ink.b);
        shots = shots.filter((s) => (s.life -= dt) > 0);
        for (const s of shots) {
          s.x += s.dx * dt;
          s.y += s.dy * dt;
          line(pen, [
            [s.x, s.y],
            [s.x - s.dx * 0.04, s.y - s.dy * 0.04],
          ]);
        }
        paint(ink.c);
        for (const r of rocks) {
          r.x = (r.x + r.dx * dt + 220) % 220;
          r.y = (r.y + r.dy * dt + 220) % 220;
          r.turn += r.spin * dt;
          line(
            pen,
            r.edge.map((k, i) => {
              const at = r.turn + (i / 10) * TAU;
              return [
                r.x + Math.cos(at) * r.size * k,
                r.y + Math.sin(at) * r.size * k,
              ];
            }),
            true,
          );
        }
        const next = [];
        for (const r of rocks) {
          const hit = shots.find(
            (s) => Math.hypot(s.x - r.x, s.y - r.y) < r.size,
          );
          if (!hit) {
            next.push(r);
            continue;
          }
          hit.life = 0;
          score += 10;
          for (let i = 0; i < 9; i++)
            bits.push({
              x: r.x,
              y: r.y,
              dx: (Math.random() - 0.5) * 90,
              dy: (Math.random() - 0.5) * 90,
              life: 0.8,
            });
          if (r.size > 9)
            next.push(
              rock(r.x, r.y, r.size * 0.6),
              rock(r.x, r.y, r.size * 0.6),
            );
        }
        rocks = next;
        if (rocks.length < 5)
          rocks.push(
            rock(Math.random() < 0.5 ? 0 : 210, Math.random() * 200, 17),
          );
        paint(ink.b);
        bits = bits.filter((p) => (p.life -= dt) > 0);
        for (const p of bits) {
          p.x += p.dx * dt;
          p.y += p.dy * dt;
          pen.fillRect(p.x, p.y, 1.6, 1.6);
        }
        paint(ink.a);
        pen.lineWidth = 1.8;
        pen.save();
        pen.translate(100, 105);
        pen.rotate(aim);
        line(
          pen,
          [
            [13, 0],
            [-9, 8],
            [-5, 0],
            [-9, -8],
          ],
          true,
        );
        pen.restore();
        pen.font = "8px Mono, monospace";
        pen.textBaseline = "top";
        pen.fillText(String(score).padStart(5, "0"), 4, 4);
        pen.shadowBlur = 0;
      };
    },
    // Dots that form a picture, move out of the pointer's way and change into the next one
    particles() {
      const words = ["N", "</>", "UI", "♥"];
      const paper = document.createElement("canvas");
      paper.width = paper.height = 100;
      const small = paper.getContext("2d", { willReadFrequently: true });
      const shapeOf = (word) => {
        small.clearRect(0, 0, 100, 100);
        small.fillStyle = "#000";
        small.textAlign = "center";
        small.textBaseline = "middle";
        let size = 104;
        do small.font = `800 ${--size}px Inter, Arial, sans-serif`;
        while (small.measureText(word).width > 84);
        small.fillText(word, 50, 54);
        const { data } = small.getImageData(0, 0, 100, 100);
        const spots = [];
        for (let y = 0; y < 100; y += 2)
          for (let x = 0; x < 100; x += 2)
            if (data[(y * 100 + x) * 4 + 3] > 120) spots.push([x * 2, y * 2]);
        return spots;
      };
      const dots = Array.from({ length: 1000 }, (_, i) => ({
        x: Math.random() * 200,
        y: Math.random() * 200,
        dx: 0,
        dy: 0,
        k: Math.random(),
        tone: i % 7 === 0 ? 1 : i % 11 === 0 ? 2 : 0,
      }));
      let at = -1,
        spots = [];
      return (pen, t, dt) => {
        const turn = Math.floor(t / 6) % words.length;
        if (turn !== at) spots = shapeOf(words[(at = turn)]);
        const px = pointer.x * 200,
          py = pointer.y * 200;
        for (const [tone, color] of [ink.a, ink.b, ink.c].entries()) {
          pen.fillStyle = color;
          for (let i = 0; i < dots.length; i++) {
            const d = dots[i];
            if (d.tone !== tone) continue;
            // A few dots stay loose and drift around the picture.
            const free = i % 6 === 0;
            const spot = spots[Math.floor(d.k * spots.length)] ?? [100, 100];
            const hx = free
                ? 100 + Math.cos(d.k * 90 + t * 0.12) * (60 + d.k * 40)
                : spot[0],
              hy = free
                ? 100 + Math.sin(d.k * 90 + t * 0.12) * (60 + d.k * 40)
                : spot[1];
            const ox = d.x - px,
              oy = d.y - py,
              far = Math.hypot(ox, oy) + 0.1;
            const push = far < 34 ? (34 - far) * 26 : 0;
            d.dx += ((hx - d.x) * 26 + (ox / far) * push * 3) * dt;
            d.dy += ((hy - d.y) * 26 + (oy / far) * push * 3) * dt;
            d.dx *= 1 - Math.min(0.9, dt * 5);
            d.dy *= 1 - Math.min(0.9, dt * 5);
            d.x += d.dx * dt;
            d.y += d.dy * dt;
            const size = 0.9 + ((i * 7) % 5) * 0.28;
            pen.fillRect(d.x - size / 2, d.y - size / 2, size, size);
          }
        }
      };
    },
    // A knot shown as its mesh, over a floor grid
    mesh() {
      const around = 96,
        sides = 8,
        points = [];
      const knot = (u) => {
        const r = 1 + 0.38 * Math.cos(3 * u);
        return [
          r * Math.cos(2 * u),
          r * Math.sin(2 * u),
          0.5 * Math.sin(3 * u),
        ];
      };
      for (let i = 0; i < around; i++) {
        const u = (i / around) * TAU,
          p = knot(u),
          q = knot(u + 0.01);
        const d = q.map((v, k) => v - p[k]),
          len = Math.hypot(...d);
        const [x, y, z] = d.map((v) => v / len);
        const flat = Math.hypot(x, y) || 1;
        const n = [-y / flat, x / flat, 0],
          b = [-z * n[1], z * n[0], x * n[1] - y * n[0]];
        for (let j = 0; j < sides; j++) {
          const v = (j / sides) * TAU;
          points.push(
            p.map(
              (c, k) => c + (n[k] * Math.cos(v) + b[k] * Math.sin(v)) * 0.27,
            ),
          );
        }
      }
      return (pen, t) => {
        const ry = t * 0.35 + (pointer.sx - 0.5) * 2.4,
          rx = 0.5 + (pointer.sy - 0.5) * 1.6;
        const [cy, sy, cx, sx] = [
          Math.cos(ry),
          Math.sin(ry),
          Math.cos(rx),
          Math.sin(rx),
        ];
        const place = ([x, y, z], lift = 0) => {
          const x1 = x * cy + z * sy,
            z1 = z * cy - x * sy,
            y1 = y * cx - z1 * sx,
            z2 = z1 * cx + y * sx;
          const k = 176 / (z2 + 4.2);
          return [100 + x1 * k, 92 - (y1 + lift) * k, z2];
        };
        pen.lineWidth = 0.6;
        pen.strokeStyle = ink.edge;
        for (let i = -4; i <= 4; i++)
          for (const pair of [
            [
              [i * 0.5, -1.7, -2],
              [i * 0.5, -1.7, 2],
            ],
            [
              [-2, -1.7, i * 0.5],
              [2, -1.7, i * 0.5],
            ],
          ])
            line(
              pen,
              pair.map((p) => place(p)),
            );
        const seen = points.map((p) => place(p));
        for (const back of [true, false]) {
          pen.strokeStyle = back ? ink.edge : ink.a;
          pen.lineWidth = back ? 0.5 : 0.8;
          pen.beginPath();
          for (let i = 0; i < around; i++)
            for (let j = 0; j < sides; j++) {
              const p = seen[i * sides + j];
              if (p[2] > 0 !== back) continue;
              for (const q of [
                seen[i * sides + ((j + 1) % sides)],
                seen[((i + 1) % around) * sides + j],
              ]) {
                pen.moveTo(p[0], p[1]);
                pen.lineTo(q[0], q[1]);
              }
            }
          pen.stroke();
        }
        // The corners nearest the pointer are "selected".
        pen.fillStyle = ink.b;
        for (const [x, y, z] of seen)
          if (
            z < 0 &&
            Math.hypot(x - pointer.sx * 200, y - pointer.sy * 200) < 26
          )
            pen.fillRect(x - 1.5, y - 1.5, 3, 3);
        const o = [22, 182];
        [
          ["X", [0.32, 0, 0], ink.c],
          ["Y", [0, 0.32, 0], ink.a],
          ["Z", [0, 0, 0.32], ink.b],
        ].forEach(([label, p, color]) => {
          const [x, y] = place(p),
            [bx, by] = place([0, 0, 0]);
          pen.strokeStyle = pen.fillStyle = color;
          pen.lineWidth = 1.4;
          line(pen, [o, [o[0] + x - bx, o[1] + y - by]]);
          pen.font = "7px Mono, monospace";
          pen.fillText(
            label,
            o[0] + (x - bx) * 1.25 - 2,
            o[1] + (y - by) * 1.25 + 2,
          );
        });
      };
    },
    // Lines that follow an invisible current. Your pointer stirs it.
    flow() {
      let pens = [],
        seed = 0,
        age = 0;
      const start = () => {
        seed = Math.random() * 100;
        age = 0;
        pens = Array.from({ length: 170 }, (_, i) => ({
          x: Math.random() * 200,
          y: Math.random() * 200,
          tone:
            i % 9 === 0
              ? ink.a
              : i % 5 === 0
                ? ink.b
                : i % 13 === 0
                  ? ink.c
                  : ink.text,
          wide: i % 9 === 0 ? 1.5 : 0.55,
        }));
      };
      start();
      const draw = (pen, t, dt, still) => {
        if (still || age === 0) pen.clearRect(0, 0, 200, 200);
        for (let k = 0; k < (still ? 170 : 2); k++) {
          age += 1;
          for (const p of pens) {
            const turn =
              Math.sin(p.x * 0.021 + seed) * 1.5 +
              Math.cos(p.y * 0.026 - seed) * 1.5 +
              Math.sin((p.x + p.y) * 0.012 + seed * 2);
            let dx = Math.cos(turn),
              dy = Math.sin(turn);
            const ox = p.x - pointer.x * 200,
              oy = p.y - pointer.y * 200,
              far = Math.hypot(ox, oy);
            if (far < 46 && far > 1) {
              const k2 = (1 - far / 46) * 1.8;
              dx += (-oy / far) * k2;
              dy += (ox / far) * k2;
            }
            pen.strokeStyle = p.tone;
            pen.lineWidth = p.wide;
            pen.globalAlpha = 0.5;
            pen.beginPath();
            pen.moveTo(p.x, p.y);
            pen.lineTo((p.x += dx * 0.9), (p.y += dy * 0.9));
            pen.stroke();
            // Everything stays inside a circle, like a print.
            if (Math.hypot(p.x - 100, p.y - 100) > 97) {
              const at = Math.random() * TAU,
                r = Math.sqrt(Math.random()) * 95;
              p.x = 100 + Math.cos(at) * r;
              p.y = 100 + Math.sin(at) * r;
            }
          }
        }
        pen.globalAlpha = 1;
        if (age > 1500 && !still) start();
      };
      draw.keeps = true;
      return draw;
    },
    // Real numbers only: the project list and this visit
    charts() {
      const count = (values) => {
        const sums = {};
        for (const value of values) sums[value] = (sums[value] ?? 0) + 1;
        return Object.entries(sums).sort((a, b) => b[1] - a[1]);
      };
      const tools = count(projects.flatMap((p) => p.stack.split(" · "))).slice(
        0,
        6,
      );
      const kinds = count(projects.map((p) => p.category)).slice(0, 4);
      const heat = new Float32Array(12 * 6),
        speeds = new Array(40).fill(0);
      let px = 0,
        py = 0,
        wait = 0;
      return (pen, t, dt, still) => {
        const grow = still ? 1 : Math.min(1, t / 1.2);
        const ease = 1 - (1 - grow) ** 3;
        const tones = [ink.a, ink.b, ink.c, ink.muted];
        const box = (x, y, w, h) => {
          pen.fillStyle = ink.surface;
          pen.strokeStyle = ink.line;
          pen.lineWidth = 0.8;
          pen.beginPath();
          pen.roundRect(x, y, w, h, 5);
          pen.fill();
          pen.stroke();
        };
        const label = (
          text,
          x,
          y,
          color = ink.muted,
          size = 6,
          weight = 600,
        ) => {
          pen.fillStyle = color;
          pen.font = `${weight} ${size}px Inter, Arial, sans-serif`;
          pen.fillText(text, x, y);
        };
        pen.textBaseline = "alphabetic";
        box(1, 1, 92, 40);
        label("Projects", 8, 13);
        label(
          String(Math.round(projects.length * ease)),
          8,
          34,
          ink.text,
          21,
          800,
        );
        // Ring: projects by type
        box(1, 46, 92, 74);
        label("By type", 8, 57);
        let from = -TAU / 4;
        kinds.forEach(([kind, n], i) => {
          const part = (n / projects.length) * TAU * ease;
          pen.strokeStyle = tones[i];
          pen.lineWidth = 8;
          pen.beginPath();
          pen.arc(24, 88, 14, from + 0.05, from + part);
          pen.stroke();
          from += part;
          pen.fillStyle = tones[i];
          pen.fillRect(45, 71 + i * 11, 4, 4);
          label(`${kind} ${n}`, 51.5, 75.5 + i * 11, ink.text, 5.4);
        });
        // Bars: the tools used most
        box(98, 46, 101, 74);
        label("Most used tools", 105, 57);
        const most = tools[0][1];
        tools.forEach(([tool, n], i) => {
          const y = 66 + i * 8.8;
          const long = (n / most) * 40 * ease;
          const near =
            Math.abs(pointer.y * 200 - y) < 4.4 &&
            pointer.x > 0.49 &&
            pointer.x < 1;
          label(tool.slice(0, 11), 105, y + 2, ink.text, 5.4);
          pen.fillStyle = near ? ink.b : ink.a;
          pen.fillRect(142, y - 3, long, 5.4);
          label(String(n), 145 + long, y + 2, ink.muted, 5.4);
        });
        // Live: how fast the pointer moves, and where it has been
        if ((wait -= dt) < 0) {
          wait = 0.08;
          const fast = Math.hypot(pointer.x - px, pointer.y - py) * 100;
          [px, py] = [pointer.x, pointer.y];
          speeds.push(Math.min(1, speeds.at(-1) * 0.7 + fast * 0.05));
          speeds.shift();
          const i = Math.floor(((pointer.x * 200 - 105) / 87) * 12),
            j = Math.floor(((pointer.y * 200 - 143) / 48) * 6);
          for (let k = 0; k < heat.length; k++) heat[k] *= 0.985;
          if (i >= 0 && i < 12 && j >= 0 && j < 6) heat[j * 12 + i] = 1;
        }
        box(1, 125, 92, 74);
        label("Pointer speed, live", 8, 136);
        pen.beginPath();
        speeds.forEach((v, i) => pen.lineTo(8 + i * 2, 190 - v * 44));
        pen.strokeStyle = ink.b;
        pen.lineWidth = 1.8;
        pen.stroke();
        pen.lineTo(86, 192);
        pen.lineTo(8, 192);
        pen.globalAlpha = 0.16;
        pen.fillStyle = ink.b;
        pen.fill();
        pen.globalAlpha = 1;
        box(98, 125, 101, 74);
        label("Heatmap: move over me", 105, 136);
        for (let k = 0; k < heat.length; k++) {
          const i = k % 12,
            j = Math.floor(k / 12);
          const near = Math.max(
            heat[k],
            (heat[k - 1] ?? 0) * 0.55,
            (heat[k + 1] ?? 0) * 0.55,
            (heat[k - 12] ?? 0) * 0.55,
            (heat[k + 12] ?? 0) * 0.55,
          );
          pen.fillStyle = ink.line;
          pen.fillRect(105 + i * 7.3, 143 + j * 8, 6.3, 7);
          pen.globalAlpha = Math.min(1, near);
          pen.fillStyle = near > 0.75 ? ink.b : ink.a;
          pen.fillRect(105 + i * 7.3, 143 + j * 8, 6.3, 7);
          pen.globalAlpha = 1;
        }
      };
    },
    // Rows of words that slide past each other and stretch like a wave
    letters() {
      const rows = ["DESIGN ", "BUILD ", "TEST ", "SHIP ", "REPEAT ", "NITIN "];
      return (pen, t) => {
        const face = getComputedStyle(root).getPropertyValue("--display");
        const tall = rows.map((_, i) => {
          const near = Math.max(
            0,
            1 - Math.abs(pointer.sy - (i + 0.5) / 6) * 2.4,
          );
          return 1 + Math.sin(t * 1.3 + i * 0.9) * 0.4 + near * 0.9;
        });
        const sum = tall.reduce((a, b) => a + b);
        let y = 0;
        pen.textBaseline = "alphabetic";
        rows.forEach((word, i) => {
          const high = (tall[i] / sum) * 200;
          const loud = i === 2 || i === 5;
          pen.fillStyle = loud ? ink.a : i === 3 ? ink.b : "transparent";
          pen.fillRect(0, y, 200, high);
          pen.save();
          pen.beginPath();
          pen.rect(0, y, 200, high);
          pen.clip();
          pen.font = `400 40px ${face}`;
          const wide = pen.measureText(word).width;
          const slide = (((t * (18 + i * 5)) % wide) + wide) % wide;
          // Capitals are about 0.7 of the font size, so this fills the row.
          pen.translate(0, y + high * 0.93);
          pen.scale(1, (high * 0.86) / 28.5);
          pen.fillStyle = loud ? ink.onA : i === 3 ? ink.onB : ink.text;
          const from = i % 2 ? slide - wide : -slide;
          for (let x = from; x < 200; x += wide) pen.fillText(word, x, 0);
          pen.restore();
          y += high;
        });
      };
    },
    // Rings whose centres lean towards the pointer, so a flat page becomes a tunnel
    optical() {
      return (pen, t) => {
        const count = 22;
        const lean = [
          (pointer.sx - 0.5) * 80 + Math.sin(t * 0.6) * 14,
          (pointer.sy - 0.5) * 80 + Math.cos(t * 0.5) * 14,
        ];
        const shift = (t * 0.9) % 2;
        for (let i = 0; i < count + 2; i++) {
          const k = (i - shift) / count;
          const r = 100 * (1 - Math.max(0, k)) ** 1.25;
          if (k >= 1 || k < -0.1) continue;
          const pull = Math.max(0, k) ** 1.4;
          // Each ring is cut in sectors that swap colour, like a twisted chessboard.
          const cx = 100 + lean[0] * pull,
            cy = 100 + lean[1] * pull;
          pen.fillStyle = i % 2 ? ink.bg : ink.text;
          pen.beginPath();
          pen.arc(cx, cy, Math.max(0.1, r), 0, TAU);
          pen.fill();
          pen.fillStyle = i % 2 ? ink.text : ink.bg;
          for (let s = 0; s < 8; s++) {
            const at = (s / 8) * TAU + k * 2.2 + t * 0.12;
            pen.beginPath();
            pen.moveTo(cx, cy);
            pen.arc(cx, cy, Math.max(0.1, r), at, at + TAU / 16);
            pen.fill();
          }
        }
      };
    },
    // A clockwork of planets, with constellations that light up near the pointer
    // Contour lines over drifting ground, with a hill under the pointer
    contours() {
      const wide = 46,
        cell = 200 / (wide - 1),
        land = new Float32Array(wide * wide);
      const ground = (x, y, t) =>
        Math.sin(x * 0.034 + t * 0.12) * Math.cos(y * 0.03 - t * 0.09) * 0.5 +
        Math.sin((x + y) * 0.022 + t * 0.07 + 2) * 0.32 +
        Math.cos(x * 0.061 - y * 0.05 + t * 0.05) * 0.18;
      return (pen, t) => {
        const px = pointer.sx * 200,
          py = pointer.sy * 200;
        for (let j = 0; j < wide; j++)
          for (let i = 0; i < wide; i++) {
            const x = i * cell,
              y = j * cell;
            const away = ((x - px) ** 2 + (y - py) ** 2) / 1500;
            land[j * wide + i] = ground(x, y, t) + Math.exp(-away) * 0.75;
          }
        const [low, high, water] = ink.rgb;
        pen.save();
        pen.beginPath();
        pen.roundRect(0, 0, 200, 200, 14);
        pen.clip();
        // Tinted ground, then the lines
        for (let j = 0; j < wide - 1; j++)
          for (let i = 0; i < wide - 1; i++) {
            const k = Math.max(
              0,
              Math.min(1, (land[j * wide + i] + 0.85) / 2.1),
            );
            const step = Math.floor(k * 10) / 10;
            const tone =
              step < 0.3
                ? mixColors(water, low, step / 0.3)
                : mixColors(low, high, (step - 0.3) / 0.7);
            pen.fillStyle = toHex(mixColors(ink.bgRgb, tone, 0.62));
            pen.fillRect(i * cell, j * cell, cell + 0.5, cell + 0.5);
          }
        pen.strokeStyle = ink.text;
        for (let level = -8; level <= 14; level++) {
          const height = level / 10;
          pen.globalAlpha = level % 4 ? 0.34 : 0.85;
          pen.lineWidth = level % 4 ? 0.7 : 1.4;
          pen.beginPath();
          for (let j = 0; j < wide - 1; j++)
            for (let i = 0; i < wide - 1; i++) {
              const at = j * wide + i;
              const corner = [
                land[at],
                land[at + 1],
                land[at + wide + 1],
                land[at + wide],
              ];
              const crossings = [];
              for (let side = 0; side < 4; side++) {
                const a = corner[side],
                  b = corner[(side + 1) % 4];
                if (a > height === b > height) continue;
                const k = (height - a) / (b - a);
                crossings.push(
                  [
                    [i + k, j],
                    [i + 1, j + k],
                    [i + 1 - k, j + 1],
                    [i, j + 1 - k],
                  ][side],
                );
              }
              for (let n = 0; n + 1 < crossings.length; n += 2) {
                pen.moveTo(crossings[n][0] * cell, crossings[n][1] * cell);
                pen.lineTo(
                  crossings[n + 1][0] * cell,
                  crossings[n + 1][1] * cell,
                );
              }
            }
          pen.stroke();
        }
        // A marker on the hill
        pen.globalAlpha = 1;
        pen.fillStyle = ink.text;
        pen.beginPath();
        pen.moveTo(px, py - 5);
        pen.lineTo(px + 4.5, py + 3);
        pen.lineTo(px - 4.5, py + 3);
        pen.fill();
        pen.font = "7px monospace";
        pen.textAlign = px > 150 ? "right" : "left";
        pen.strokeStyle = ink.bg;
        pen.lineWidth = 3;
        const label = `${Math.round(640 + (ground(px, py, t) + 0.75) * 420)} m`;
        pen.strokeText(label, px + (px > 150 ? -8 : 8), py + 2);
        pen.fillText(
          label,
          px + (px > 150 ? -8 : 8),
          py + 2,
        );
        pen.restore();
      };
    },
    // A rose window. Each pane glows as the light behind it comes near.
    panes() {
      const panes = [];
      const ring = (inner, outer, amount, shift, turn) => {
        for (let i = 0; i < amount; i++) {
          const from = ((i + shift) / amount) * TAU,
            to = ((i + 1 + shift) / amount) * TAU,
            mid = (from + to) / 2,
            reach = (inner + outer) / 2;
          panes.push({
            x: 100 + Math.cos(mid) * reach,
            y: 100 + Math.sin(mid) * reach,
            hue: (i * turn + amount / 12) % 6,
            grain: chance(panes.length + 3),
            path: (pen) => {
              pen.arc(100, 100, outer, from, to);
              pen.arc(100, 100, inner, to, from, true);
            },
          });
        }
      };
      ring(80, 97, 24, 0, 1);
      ring(54, 80, 12, 0.5, 5);
      ring(29, 54, 12, 0, 1);
      for (let i = 0; i < 12; i++) {
        const at = ((i + 1) / 12) * TAU;
        const x = 100 + Math.cos(at) * 67,
          y = 100 + Math.sin(at) * 67;
        panes.push({
          x,
          y,
          hue: (i * 5 + 2) % 6,
          grain: chance(i + 90),
          path: (pen) => pen.arc(x, y, 9.5, 0, TAU),
        });
      }
      return (pen, t) => {
        const [a, b, c] = ink.rgb;
        const glass = [
          a,
          b,
          c,
          mixColors(a, b, 0.5),
          mixColors(b, c, 0.5),
          mixColors(c, [70, 60, 255], 0.55),
        ];
        const lx = pointer.sx * 200,
          ly = pointer.sy * 200;
        pen.fillStyle = "#0b0913";
        pen.beginPath();
        pen.arc(100, 100, 100, 0, TAU);
        pen.fill();
        pen.lineWidth = 2.6;
        pen.strokeStyle = "#0b0913";
        for (const pane of panes) {
          const near = Math.exp(
            -((pane.x - lx) ** 2 + (pane.y - ly) ** 2) / 4200,
          );
          const glow =
            0.32 +
            near * 0.75 +
            Math.sin(t * 1.3 + pane.grain * 9) * 0.06 +
            pane.grain * 0.12;
          const tone = glass[pane.hue];
          const color =
            glow < 0.75
              ? mixColors([10, 8, 24], tone, glow / 0.75)
              : mixColors(tone, white, Math.min(0.6, (glow - 0.75) * 1.3));
          pen.beginPath();
          pane.path(pen);
          pen.closePath();
          pen.fillStyle = toHex(color);
          pen.fill();
          pen.stroke();
        }
        // Light falling through
        pen.globalCompositeOperation = "lighter";
        const shine = pen.createRadialGradient(lx, ly, 0, lx, ly, 70);
        shine.addColorStop(0, "#fff3c94d");
        shine.addColorStop(1, "#fff3c900");
        pen.fillStyle = shine;
        pen.beginPath();
        pen.arc(100, 100, 97, 0, TAU);
        pen.fill();
        pen.globalCompositeOperation = "source-over";
      };
    },
    // A landscape painted with dots, which part around the pointer
    dots() {
      const all = Array.from({ length: 2100 }, (_, i) => ({
        x: ((i * 0.7548776662) % 1) * 200,
        y: ((i * 0.569840291) % 1) * 200,
        any: chance(i + 5),
        dx: 0,
        dy: 0,
      })).filter(({ x, y }) => Math.hypot(x - 100, y - 100) < 98);
      return (pen, t, dt) => {
        const [a, b, c] = ink.rgb;
        const gold = mixColors(b, [255, 215, 90], 0.65);
        const paint = ({ x, y, any }) => {
          const hill = 118 - Math.sin(x * 0.028 + 0.6) * 15,
            shore = 150 + Math.sin(x * 0.05) * 5;
          const crown = Math.hypot((x - 46) / 33, (y - 88) / 38) < 1;
          if (crown || (Math.abs(x - 46) < 4 && y > 110 && y < 156))
            return [
              c,
              mixColors(c, black, 0.45),
              mixColors(c, gold, 0.5),
              mixColors(a, black, 0.4),
            ][(any * 4) | 0];
          if (y < hill) {
            const dusk = y / 118;
            return any < 0.25
              ? mixColors(gold, white, 0.35)
              : mixColors(
                  mixColors(a, white, 0.3 + any * 0.35),
                  mixColors(b, white, 0.35),
                  any < 0.35 + dusk * 0.5 ? dusk * 0.9 : 0,
                );
          }
          if (y < shore)
            return Math.sin(y * 1.1 + x * 0.06 - t * 2) > 0.45
              ? mixColors(gold, white, 0.3)
              : mixColors(a, any < 0.4 ? black : white, 0.16 + any * 0.14);
          return [
            c,
            mixColors(c, gold, 0.55),
            gold,
            b,
            mixColors(c, black, 0.25),
          ][(any * 5) | 0];
        };
        const lx = pointer.sx * 200,
          ly = pointer.sy * 200;
        for (const dot of all) {
          const ax = dot.x - lx,
            ay = dot.y - ly,
            far = Math.hypot(ax, ay) || 1;
          const push = far < 34 ? (1 - far / 34) * 15 : 0;
          const ease = Math.min(1, dt * 6);
          dot.dx += ((ax / far) * push - dot.dx) * ease;
          dot.dy += ((ay / far) * push - dot.dy) * ease;
          pen.fillStyle = toHex(paint(dot));
          pen.beginPath();
          pen.arc(
            dot.x + dot.dx,
            dot.y + dot.dy,
            1.75 + Math.sin(t * 1.6 + dot.any * 40 + dot.x * 0.04) * 0.55,
            0,
            TAU,
          );
          pen.fill();
        }
      };
    },
    stars() {
      const sky = Array.from({ length: 46 }, (_, i) => {
        const at = i * 2.4,
          r = 20 + ((i * 37) % 76);
        return [
          100 + Math.cos(at) * r,
          100 + Math.sin(at) * r,
          0.7 + ((i * 13) % 5) * 0.28,
        ];
      });
      return (pen, t) => {
        const ring = (r, wide = 0.7) => {
          pen.lineWidth = wide;
          pen.beginPath();
          pen.arc(100, 100, r, 0, TAU);
          pen.stroke();
        };
        pen.strokeStyle = pen.fillStyle = ink.a;
        ring(97, 1.2);
        ring(89);
        for (let i = 0; i < 72; i++) {
          const at = (i / 72) * TAU + t * 0.03,
            deep = i % 6 ? 92.5 : 89;
          line(pen, [
            [100 + Math.cos(at) * deep, 100 + Math.sin(at) * deep],
            [100 + Math.cos(at) * 97, 100 + Math.sin(at) * 97],
          ]);
        }
        for (const [x, y, size] of sky) {
          const near =
            Math.hypot(x - pointer.sx * 200, y - pointer.sy * 200) < 44;
          pen.globalAlpha = near ? 1 : 0.45 + 0.35 * Math.sin(t * 2 + x);
          const s = size * (near ? 2.6 : 1.7);
          pen.beginPath();
          for (let k = 0; k < 8; k++) {
            const at = (k / 8) * TAU;
            pen.lineTo(
              x + Math.cos(at) * (k % 2 ? s * 0.28 : s),
              y + Math.sin(at) * (k % 2 ? s * 0.28 : s),
            );
          }
          pen.fill();
          if (near)
            for (const [u, v] of sky)
              if ((u !== x || v !== y) && Math.hypot(u - x, v - y) < 30) {
                pen.globalAlpha = 0.4;
                pen.lineWidth = 0.6;
                line(pen, [
                  [x, y],
                  [u, v],
                ]);
              }
        }
        pen.globalAlpha = 1;
        [
          [44, 3.6, 0.5, ink.b],
          [58, 5.5, 0.32, ink.c],
          [75, 7, 0.18, ink.a],
        ].forEach(([r, size, fast, color], i) => {
          pen.strokeStyle = ink.edge;
          ring(r);
          const at = t * fast + i * 2.1,
            x = 100 + Math.cos(at) * r,
            y = 100 + Math.sin(at) * r;
          pen.fillStyle = color;
          pen.beginPath();
          pen.arc(x, y, size, 0, TAU);
          pen.fill();
          if (i === 2) {
            pen.strokeStyle = ink.text;
            pen.lineWidth = 1.2;
            pen.beginPath();
            pen.ellipse(x, y, 12, 3.4, -0.4, 0, TAU);
            pen.stroke();
          }
        });
      };
    },
  };

  /* ---------- Drawn on the graphics card ---------- */
  const COMMON = `precision highp float;
    uniform vec2 size,ptr; uniform float t,light; uniform vec3 A,B,C,bg,txt;
    float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+7.1; a*=.5; } return s; }
    float smin(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
    float box(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return min(max(q.x,q.y),0.)+length(max(q,0.))-r; }
    vec4 paint(vec2 uv);
    void main(){ vec4 c=paint(gl_FragCoord.xy/size); gl_FragColor=vec4(clamp(c.rgb,0.,1.)*c.a,c.a); }
    `;
  const shaders = {
    aurora: `vec4 paint(vec2 uv){
      vec3 c=mix(mix(bg,A,.2),bg,uv.y);
      for(int i=0;i<3;i++){ float f=float(i);
        float x=uv.x*2.2+f*1.7+ptr.x*.35;
        float d=uv.y-(.36+.12*f+.2*noise(vec2(x,t*.16+f*9.))-.12*noise(vec2(x*2.3,t*.22)));
        float rays=.45+.55*noise(vec2(x*10.+f*20.,t*.6));
        float g=smoothstep(-.03,.03,d)*exp(-max(d,0.)*(5.5-f))*rays;
        vec3 k=i==0?A:i==1?B:C;
        c=light>.5?mix(c,k,g*.85):c+k*g*.95; }
      vec2 s=floor(uv*110.); float star=step(.988,hash(s))*(1.-light)*smoothstep(.3,.7,uv.y);
      c+=star*(.4+.6*sin(t*2.+hash(s+3.)*40.)*.5+.3);
      float hill=.13+.1*noise(vec2(uv.x*5.,2.))+.03*noise(vec2(uv.x*26.,5.));
      float back=.2+.12*noise(vec2(uv.x*4.+3.,8.));
      vec3 dark=light>.5?mix(A,txt,.45):bg*.5;
      c=mix(c,mix(dark,A,.18),smoothstep(.004,-.004,uv.y-back));
      c=mix(c,dark,smoothstep(.004,-.004,uv.y-hill));
      return vec4(c,1.); }`,
    metal: `float field(vec2 p){ float f=0.;
        for(int i=0;i<5;i++){ float k=float(i);
          vec2 q=vec2(sin(t*(.31+k*.07)+k*2.1),cos(t*(.27+k*.05)+k*1.3))*(.13+.035*k);
          float r=.155-.017*k; f+=r*r/(dot(p-q,p-q)+.001); }
        vec2 m=ptr*vec2(.5)-p; f+=.0085/(dot(m,m)+.004)*step(max(abs(ptr.x),abs(ptr.y)),1.05); return f; }
      vec4 paint(vec2 uv){ vec2 p=uv-.5; p.y+=.03; float e=.004,f=field(p);
        vec2 g=vec2(field(p+vec2(e,0))-field(p-vec2(e,0)),field(p+vec2(0,e))-field(p-vec2(0,e)))/(2.*e);
        float rim=smoothstep(.96,1.05,f);
        vec3 n=normalize(vec3(-g/(f*f)*.42,.55+min(f-1.,2.)*.5));
        vec3 r=reflect(vec3(0,0,-1),n);
        float w=r.y*3.4+r.x*1.1+fbm(r.xy*2.2+t*.09)*1.7;
        float s=.5+.5*sin(w*2.6+.6);
        vec3 c=mix(vec3(.05,.06,.08),vec3(.93,.95,.98),smoothstep(.12,.85,s));
        c=mix(c,vec3(1),smoothstep(.86,1.,s));
        c=mix(c,c*mix(vec3(1),B*1.6,.6),.45*(1.-n.z));
        c+=pow(max(dot(n,normalize(vec3(-.4,.7,.6))),0.),40.)*.8;
        float shade=smoothstep(.2,.9,field(p+vec2(-.015,.05)))*.28*(1.-rim);
        return vec4(mix(vec3(.05,.06,.1),c,rim),max(rim,shade)); }`,
    glass: `vec3 back(vec2 u){ float w=fbm(u*2.2+vec2(t*.08,-t*.06));
        vec3 c=mix(A,B,smoothstep(.2,.8,u.x+w*.6-.25)); c=mix(c,C,smoothstep(.45,.95,u.y+w*.4-.1));
        c=mix(c,vec3(1),.18+.25*light);
        float bars=smoothstep(.44,.47,abs(fract((u.x*.7+u.y)*7.)-.5)); c=mix(c,vec3(1),bars*.55);
        c=mix(c,vec3(1),smoothstep(.012,.0,abs(length(u-vec2(.66,.3))-.17))*.8);
        c=mix(c,txt,smoothstep(.004,-.004,length(u-vec2(.3,.3))-.05)*.75); return c; }
      float lens(vec2 u){ vec2 m=ptr*.5+.5; m=clamp(m,.16,.84);
        float d=box(u-vec2(.5,.62+.015*sin(t)),vec2(.34,.115),.115);
        d=smin(d,length(u-mix(vec2(.64+.12*sin(t*.5),.33+.05*cos(t*.7)),m,.55))-.135,.13);
        return smin(d,length(u-vec2(.27+.05*cos(t*.6),.3+.06*sin(t*.8)))-.09,.1); }
      vec4 paint(vec2 u){ float d=lens(u),e=.004;
        vec2 g=normalize(vec2(lens(u+vec2(e,0))-lens(u-vec2(e,0)),lens(u+vec2(0,e))-lens(u-vec2(0,e)))+1e-5);
        vec3 c=back(u); c*=1.-.3*exp(-max(lens(u+vec2(0,.025)),0.)*26.);
        float bend=pow(1.-smoothstep(0.,.1,-d),2.);
        vec2 o=-g*bend*.17+(vec2(.5)-u)*.05;
        vec3 q=vec3(back(u+o*1.12).r,back(u+o).g,back(u+o*.88).b);
        q=mix(q,vec3(1),.1+.16*bend); float lit=dot(g,normalize(vec2(-.6,.8)));
        q+=smoothstep(.012,.0,abs(d+.008))*(.35+.65*abs(lit));
        return vec4(mix(c,q,smoothstep(.003,-.003,d)),1.); }`,
    holo: `vec4 paint(vec2 u){ vec2 p=u-.5; float a=-.12+ptr.x*.07; p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;
        p.x*=1.+ptr.x*p.y*.25; p.y*=1.+ptr.y*p.x*.2;
        float d=box(p,vec2(.31,.42),.05);
        float shade=.3*exp(-max(box(p+vec2(-.01,.04),vec2(.31,.42),.05),0.)*22.);
        float h=p.x*.9+p.y*.7+fbm(p*3.2)*.75+ptr.x*.7-ptr.y*.4+t*.05;
        vec3 foil=.66+.36*cos(6.283*(h+vec3(0.,.33,.67)));
        foil=mix(foil,mix(A,mix(B,C,.5+.5*sin(h*9.)),.5+.5*cos(h*6.)),.32);
        vec2 q=vec2(p.x,p.y-.05); float burst=pow(abs(q.x),.55)+pow(abs(q.y),.55)-.52;
        foil=mix(foil,foil.gbr*1.12+.08,smoothstep(.01,-.01,burst));
        vec2 k=floor(u*90.); float glint=step(.93,hash(k))*pow(.5+.5*sin(hash(k+9.)*40.+ptr.x*9.+ptr.y*7.+t),6.); foil+=glint*.6;
        foil+=.4*smoothstep(.1,0.,abs(fract(p.x*.7+p.y*.4+t*.06+ptr.x*.5)-.5));
        foil=mix(foil,vec3(1),.8*smoothstep(.004,.0,abs(d+.028)));
        for(int i=0;i<3;i++){ float f=float(i); foil=mix(foil,txt,.65*smoothstep(.002,-.002,box(p-vec2(-.1+f*.012,-.27-f*.035),vec2(.15-f*.03,.007),.006))); }
        float on=smoothstep(.003,-.003,d);
        return vec4(mix(vec3(.2,.15,.4),foil,on),max(on,shade)); }`,
    volume: `vec4 paint(vec2 u){ vec2 L=vec2(.5,.74),q=u-L; float r=length(q),a=atan(q.x,-q.y);
        float rays=fbm(vec2(a*4.2+ptr.x*.8,t*.13))*.65+fbm(vec2(a*11.-ptr.x,t*.2))*.5;
        float fog=.55+.6*fbm(u*3.+vec2(t*.07,-t*.03));
        float g=pow(clamp(rays,0.,1.),1.9)*exp(-r*1.5)*fog*2.6;
        vec3 c=light>.5?mix(mix(bg,txt,.12),mix(A,vec3(1),.45),clamp(g*1.2+.5*exp(-r*5.),0.,1.)):bg*.75+A*g+mix(A,vec3(1),.35)*exp(-r*7.)*.7+B*.18*exp(-r*2.2);
        for(int i=0;i<3;i++){ float f=float(i); vec2 s=(u+vec2(sin(t*.1+f)*.05,-t*.012*(1.+f)))*(13.+f*8.); vec2 k=floor(s);
          float m=smoothstep(.14,.0,length(fract(s)-.5-.3*vec2(hash(k)-.5,hash(k+4.)-.5)))*step(.8,hash(k+f)); c+=m*A*(.2+g)*(1.-light*.8); }
        for(int i=0;i<3;i++){ float f=float(i); float x=abs(u.x-.5+ptr.x*.014*(f+1.));
          float gap=.2+.085*f; float arch=x-gap; float top=.42+f*.17;
          float hole=u.y<top?arch:length(vec2(x,(u.y-top)*.8))-gap;
          vec3 k=mix(bg*.3,A,.28-.12*f)*(light>.5?1.:.6+g*.4); if(light>.5) k=mix(txt,A,.6-.22*f);
          float wall=smoothstep(-.002,.002,hole)*smoothstep(gap+.075,gap+.07,x)*step(u.y,top+gap*1.25+.05);
          c=mix(c,k,wall*.95); }
        c=mix(c,light>.5?mix(txt,A,.3):bg*.25,smoothstep(.12,.05,u.y)*.95);
        return vec4(c,1.); }`,
    waves: `vec4 paint(vec2 u){ vec2 q=(u-.5)*2.; q+=ptr*.2*(1.-dot(q,q)*.4);
        q+=.13*vec2(sin(q.y*4.+t*.7),cos(q.x*4.-t*.6));
        float r=length(q),a=atan(q.y,q.x);
        float v=r*4.2-t*.45+.34*sin(a*5.+t*.4+r*3.)+fbm(q*1.8+t*.08)*1.6;
        float k=fract(v/5.)*5.;
        vec3 deep=mix(bg,A,.35);
        vec3 c=k<1.?A:k<2.?B:k<3.?C:k<4.?mix(A,vec3(.45,.2,1.),.7):mix(B,vec3(1),.55);
        c=mix(c,deep,smoothstep(.1,.04,abs(fract(v)-.5)-.4+.4*step(.92,fract(v)))*0.+smoothstep(.9,.93,fract(v)));
        return vec4(c,1.); }`,
    space: `mat2 rot(float a){ return mat2(cos(a),-sin(a),sin(a),cos(a)); }
      float thing(vec3 p,out float id){ vec3 q=p; q.xy*=rot(t*.4); q.yz*=rot(t*.55+.8);
        float d=length(vec2(length(q.xz)-.95,q.y))-.27; id=0.;
        for(int i=0;i<3;i++){ float f=float(i),s=t*(.6+f*.13)+f*2.1; vec3 o=vec3(cos(s)*1.75,sin(s*1.3)*.55,sin(s)*1.75);
          float e=length(p-o)-(.24-.04*f); if(e<d){ d=e; id=1.+mod(f,2.); } }
        float e=length(p)-.36-.03*sin(t*2.); if(e<d){ d=e; id=2.; } return d; }
      vec3 normal(vec3 p){ float k; vec2 e=vec2(.002,0.); return normalize(vec3(thing(p+e.xyy,k)-thing(p-e.xyy,k),thing(p+e.yxy,k)-thing(p-e.yxy,k),thing(p+e.yyx,k)-thing(p-e.yyx,k))); }
      vec3 sky(vec3 d){ vec3 c=mix(mix(bg,B,.4),bg,smoothstep(-.1,.7,d.y)); c+=A*.35*pow(max(dot(d,normalize(vec3(-.5,.5,.6))),0.),6.)*(1.-light*.5);
        vec2 s=vec2(atan(d.x,d.z)*26.,d.y*30.); float k=hash(floor(s)); return c+step(.93,k)*smoothstep(.14,.04,length(fract(s)-.5))*step(.06,d.y)*(1.-light)*(.5+.5*sin(t*2.+k*90.)); }
      vec3 floorAt(vec3 o,vec3 d){ if(d.y>-.01) return sky(d); float s=(-1.5-o.y)/d.y; vec3 p=o+d*s; vec2 g=abs(fract(p.xz*.9+vec2(0,t*.35))-.5);
        float w=smoothstep(.45,.5,max(g.x,g.y)); vec3 c=mix(mix(bg,A,.12),A,w*.9); c+=A*.25*exp(-dot(p.xz,p.xz)*.3); return mix(sky(vec3(d.x,.02,d.z)),c,exp(-s*.13)); }
      vec4 paint(vec2 u){ vec2 p=(u-.5)*2.; float a=ptr.x*1.1+t*.12; vec3 o=vec3(0.,.9+ptr.y*.9,4.6); vec3 d=normalize(vec3(p*.62,-1.));
        d.yz*=rot(.18+ptr.y*.17); o.xz*=rot(a); d.xz*=rot(a);
        vec3 c=vec3(0.),mul=vec3(1.); 
        for(int b=0;b<2;b++){ float s=0.,id=0.; bool hit=false;
          for(int i=0;i<44;i++){ float e=thing(o+d*s,id); if(e<.003){ hit=true; break; } s+=e; if(s>9.) break; }
          if(!hit){ c+=mul*floorAt(o,d); break; }
          vec3 q=o+d*s,n=normal(q),k=id<.5?mix(A,vec3(1),.25):id<1.5?B:C;
          float l=max(dot(n,normalize(vec3(-.5,.8,.5))),0.),f=pow(1.-max(dot(n,-d),0.),3.);
          c+=mul*k*(.16+.62*l)+mul*pow(max(dot(reflect(d,n),normalize(vec3(-.5,.8,.5))),0.),38.);
          mul*=(.2+.7*f)*mix(vec3(1),k,.35); o=q+n*.02; d=reflect(d,n); }
        return vec4(c,1.); }`,
  };
  let gl = null,
    glCanvas = null;
  const programs = {};
  function startGl() {
    if (gl) return gl;
    glCanvas = document.createElement("canvas");
    gl = glCanvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
    });
    if (!gl) return null;
    glCanvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      stop();
      hide();
    });
    glCanvas.addEventListener("webglcontextrestored", () => {
      for (const key in programs) delete programs[key];
      corners();
      if (shaders[name]) begin();
    });
    corners();
    return gl;
  }
  function corners() {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }
  function program(key) {
    if (programs[key]) return programs[key];
    const made = gl.createProgram();
    for (const [type, source] of [
      [
        gl.VERTEX_SHADER,
        "attribute vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }",
      ],
      [gl.FRAGMENT_SHADER, COMMON + shaders[key]],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(made, shader);
    }
    gl.bindAttribLocation(made, 0, "p");
    gl.linkProgram(made);
    if (!gl.getProgramParameter(made, gl.LINK_STATUS))
      throw Error(
        `${key}: ${gl
          .getAttachedShaders(made)
          .map((s) => gl.getShaderInfoLog(s))
          .join(" ")}`,
      );
    const at = {};
    for (const key2 of [
      "size",
      "ptr",
      "t",
      "light",
      "A",
      "B",
      "C",
      "bg",
      "txt",
    ])
      at[key2] = gl.getUniformLocation(made, key2);
    return (programs[key] = { made, at });
  }
  function drawGl(key) {
    const { made, at } = program(key);
    gl.viewport(0, 0, glCanvas.width, glCanvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(made);
    gl.uniform2f(at.size, glCanvas.width, glCanvas.height);
    gl.uniform2f(at.ptr, pointer.sx * 2 - 1, 1 - pointer.sy * 2);
    gl.uniform1f(at.t, clock + 20);
    gl.uniform1f(at.light, ink.light ? 1 : 0);
    for (const [key2, color] of [
      ["A", ink.rgb[0]],
      ["B", ink.rgb[1]],
      ["C", ink.rgb[2]],
      ["bg", ink.bgRgb],
      ["txt", ink.textRgb],
    ])
      gl.uniform3f(at[key2], ...color.map((v) => v / 255));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* ---------- Running them ---------- */
  const flat = document.createElement("canvas");
  const pen = flat.getContext("2d");
  function measure() {
    const side = host.clientWidth;
    if (!side || !screen) return;
    // The scene with reflections costs the most per dot, so it gets fewer of them.
    const most = name === "space" ? 400 : shaders[name] ? 640 : 960;
    const dots = Math.round(
      Math.min(most, side * Math.min(2, devicePixelRatio)),
    );
    if (screen.width !== dots) screen.width = screen.height = dots;
  }
  function colors() {
    const skin = skinNow();
    const css = getComputedStyle(root);
    const solid = (key) => {
      const color = parse(css.getPropertyValue(`--${key}`));
      return toHex(mixColors(skin.bg, color, color[3]));
    };
    const seen = skin.accents.map((color) =>
      toHex(readable(color, [skin.surface], 2.4)),
    );
    const on = (color) =>
      contrast(white, parse(color)) > contrast(black, parse(color))
        ? "#ffffff"
        : "#000000";
    ink = {
      a: seen[0],
      b: seen[1],
      c: seen[2],
      onA: on(seen[0]),
      onB: on(seen[1]),
      text: toHex(skin.text),
      muted: solid("muted"),
      line: solid("line"),
      edge: solid("edge"),
      surface: toHex(skin.surface),
      bg: toHex(skin.bg),
      faint: toHex(mixColors(skin.bg, skin.text, 0.3)),
      light: skin.light,
      rgb: skin.accents,
      bgRgb: skin.bg,
      textRgb: skin.text,
    };
  }
  function frame(dt, still) {
    clock += dt;
    const ease = still ? 1 : Math.min(1, dt * 5);
    // Without a pointer nearby, the artwork looks around by itself.
    const idle = clock - pointer.seen > 4;
    const goal = idle
      ? [
          0.5 + Math.sin(clock * 0.5) * 0.28,
          0.5 + Math.cos(clock * 0.37) * 0.24,
        ]
      : [pointer.x, pointer.y];
    if (idle)
      [pointer.x, pointer.y] =
        shaders[name] || name === "letters" || name === "stars"
          ? goal
          : [-1, -1];
    pointer.sx += (Math.min(1.2, Math.max(-0.2, goal[0])) - pointer.sx) * ease;
    pointer.sy += (Math.min(1.2, Math.max(-0.2, goal[1])) - pointer.sy) * ease;
    if (shaders[name]) return drawGl(name);
    const scale = flat.width / 200;
    pen.setTransform(scale, 0, 0, scale, 0, 0);
    if (!now.keeps) pen.clearRect(0, 0, 200, 200);
    now(pen, clock, dt, still);
  }
  function loop(stamp) {
    running = 0;
    if (!visible || document.hidden || root.classList.contains("deep")) return;
    const dt = Math.min(0.05, (stamp - last) / 1000 || 0.016);
    // Forty frames a second is plenty for this, and easier on batteries.
    if (dt >= 0.022) {
      last = stamp;
      frame(dt);
    }
    if (!calm.matches) wakeUp();
  }
  function wakeUp() {
    if (name && !running && visible) running = requestAnimationFrame(loop);
  }
  function stop() {
    cancelAnimationFrame(running);
    running = 0;
  }
  function hide() {
    delete root.dataset.live;
    screen?.remove();
    screen = null;
  }
  function begin() {
    stop();
    colors();
    try {
      screen?.remove();
      screen = shaders[name] ? startGl() && glCanvas : flat;
      if (!screen) return hide();
      screen.id = "live";
      screen.setAttribute("aria-hidden", "true");
      host.append(screen);
      root.dataset.live = name;
      measure();
      clock = 0;
      pointer.seen = -9;
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.clearRect(0, 0, flat.width, flat.height);
      now = effects2d[name]?.();
      if (calm.matches) {
        // One finished picture instead of a moving one
        if (name === "flow") frame(0.001, true);
        else
          for (let i = 0; i < (shaders[name] ? 1 : 70); i++) frame(0.03, true);
      } else frame(0.016);
    } catch (error) {
      // The drawn poster underneath takes over.
      console.warn("Moving artwork:", error.message);
      return hide();
    }
    wakeUp();
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !calm.matches) wakeUp();
  }).observe(host);
  new ResizeObserver(() => {
    if (!screen) return;
    const was = screen.width;
    measure();
    if (screen.width !== was) calm.matches || now?.keeps ? begin() : frame(0);
  }).observe(host);
  document.querySelector("#home").addEventListener("pointermove", (event) => {
    if (!screen) return;
    const box = screen.getBoundingClientRect();
    pointer.x = (event.clientX - box.left) / box.width;
    pointer.y = (event.clientY - box.top) / box.height;
    pointer.seen = clock;
  });
  document.addEventListener("visibilitychange", wakeUp);
  document.addEventListener("restyle", () => name && begin());
  calm.addEventListener("change", () => name && begin());
  document.querySelector("#deep").addEventListener("close", wakeUp);

  return (next) => {
    if (next && !effects2d[next] && !shaders[next]) next = null;
    if (next === name && (screen || !next)) return;
    name = next;
    if (name) begin();
    else {
      stop();
      hide();
    }
  };
})();
