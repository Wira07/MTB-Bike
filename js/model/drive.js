Pacific.addDrive = function (tools) {
  const {
    TAU,
    V,
    F,
    R,
    BB,
    xy,
    use,
    put,
    rod,
    pin,
    wire,
    loft,
    block,
    ring,
    metal,
    bolt,
    black,
    rim,
    darkSide,
    reflect,
    gold,
    print,
    smallLogo,
  } = tools;

  // Perforated steel discs with real holes, swept carrier and sculpted two-piston calipers.
  function disc(x, y, z) {
    const pos = [],
      uv = [],
      idx = [],
      N = 144,
      rs = [65, 71, 79, 86];
    function point(r, a, side) {
      return [x + r * Math.cos(a), y + r * Math.sin(a), z + side * 1.3];
    }
    function quad(a, b, c, d) {
      const k = pos.length / 3;
      pos.push(...a, ...b, ...c, ...d);
      uv.push(0, 0, 1, 0, 1, 1, 0, 1);
      idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    function solid(i, j) {
      return j >= 0 && j < 3 && !(j === 1 && ((i + N) % 6 === 2 || (i + N) % 6 === 3));
    }
    for (let i = 0; i < N; i++)
      for (let j = 0; j < 3; j++) {
        if (!solid(i, j)) continue;
        const a = (TAU * i) / N,
          b = (TAU * (i + 1)) / N,
          r = rs[j],
          R = rs[j + 1],
          q = point(r, a, 1),
          w = point(R, a, 1),
          e = point(R, b, 1),
          t = point(r, b, 1),
          Q = point(r, a, -1),
          W = point(R, a, -1),
          E = point(R, b, -1),
          U = point(r, b, -1);
        quad(q, w, e, t);
        quad(U, E, W, Q);
        if (!solid(i, j - 1)) quad(q, t, U, Q);
        if (!solid(i, j + 1)) quad(e, w, W, E);
        if (!solid(i - 1, j)) quad(w, q, Q, W);
        if (!solid(i + 1, j)) quad(t, e, E, U);
      }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    put(g, metal);
  }
  for (const [x, z] of [
    [F[0], -39],
    [R[0], -46],
  ]) {
    use(x < 0 ? "rotor_f" : "rotor_r");
    disc(x, 350, z);
    ring(x, 350, z, 15, 29, 3, bolt);
    for (let i = 0; i < 6; i++) {
      const a = (TAU * i) / 6;
      wire([xy(x, 350, 24, a, z), xy(x, 350, 43, a + 0.17, z), xy(x, 350, 68, a + 0.36, z)], 4.7, metal, 12, 10);
      pin(...xy(x, 350, 23, a, z), 3.5, 5, metal, 12);
    }
    use(x < 0 ? "caliper_f" : "caliper_r");
    const q = x + (x < 0 ? 46 : -48);
    for (const side of [-1, 1]) {
      const zz = z + side * 10;
      loft(
        [
          [q - 12, 383, zz, 8, 7],
          [q - 5, 394, zz, 15, 9],
          [q - 2, 407, zz, 16, 10],
          [q + 3, 421, zz, 8, 7],
        ],
        black,
        0.55,
        5,
        24,
      );
      pin(q + 2, 403, zz + side * 8, 9, 5, bolt, 20);
      pin(q + 2, 403, zz + side * 11, 5, 2, metal, 24);
      pin(q + 2, 403, zz + side * 12, 2.7, 1, darkSide, 6);
      block([q, 382, zz], [23, 7, 10], metal, -0.18);
    }
    block([q - 8, 413, z], [14, 17, 29], black, -0.18);
    block([q + 7, 390, z], [12, 9, 28], rim, -0.18);
    for (const yy of [385, 418]) {
      pin(q + 4, yy, z - 18, 4.5, 5, metal, 16);
      pin(q + 4, yy, z + 18, 4.5, 5, bolt, 16);
      for (const s of [-1, 1]) pin(q + 4, yy, z + 21 * s, 2.5, 1.25, darkSide, 6);
    }
    rod([q - 8, 421, z - 11], [q - 13, 434, z - 11], 4, metal, 4, 12);
    wire(
      [
        [q - 13, 434, z - 11],
        [q - 17, 443, z - 11],
        [q - 19, 452, z - 12],
      ],
      2.3,
      tools.cable,
      10,
      8,
    );
  }
  // Machine both faces and the edges of a single toothed ring.
  function cog(x, y, z, r, n, m) {
    const pos = [],
      uv = [],
      idx = [];
    function quad(a, b, c, d) {
      const i = pos.length / 3;
      pos.push(...a, ...b, ...c, ...d);
      uv.push(0, 0, 1, 0, 1, 1, 0, 1);
      idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
    }
    const step = TAU / n;
    const profile = [
      [0, -3.4],
      [0.18, -2.6],
      [0.33, 1.5],
      [0.43, 2.1],
      [0.64, 2.1],
      [0.71, 1.3],
      [0.84, -2.8],
    ];
    const inner = Math.max(12, r - 11);
    const point = (i, face, root) => {
      const [phase, rise] = profile[i % profile.length];
      const a = step * (Math.floor(i / profile.length) + phase);
      return xy(x, y, root ? inner : r + rise, a, z + face * 1.05);
    };
    for (let i = 0; i < n * profile.length; i++) {
      const a = point(i, 1, true),
        b = point(i, 1, false),
        c = point(i + 1, 1, false),
        d = point(i + 1, 1, true);
      const e = point(i, -1, true),
        f = point(i, -1, false),
        g = point(i + 1, -1, false),
        h = point(i + 1, -1, true);
      quad(a, b, c, d);
      quad(e, h, g, f);
      quad(b, f, g, c);
      quad(a, d, h, e);
    }
    const gear = new T.BufferGeometry();
    gear.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    gear.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    gear.setIndex(idx);
    gear.computeVertexNormals();
    put(gear, m);
    if (r < 26) {
      ring(x, y, z, 6, inner + 0.25, 2.1, m, 40);
      return;
    }
    for (let i = 0; i < 5; i++) {
      const a = (TAU * i) / 5;
      const width = r > 40 ? 6 : 3.8;
      const reach = Math.max(5, inner - 10);
      block(xy(x, y, 11 + reach / 2, a, z), [reach, width + 1, 2.1], m, a);
      if (r > 45) {
        rod(xy(x, y, inner * 0.53, a, z), xy(x, y, inner + 1, a + 0.27, z), 1.55, m, 2, 8);
        pin(...xy(x, y, inner - 4, a, z), 2.1, 3.2, bolt, 12);
      }
    }
  }
  use("cassette");
  const cogs = [95, 80, 67, 54, 44, 38, 32, 27, 23];
  for (let i = 0; i < cogs.length; i++)
    cog(R[0], 350, 28 + i * 4.6, cogs[i], Math.round(cogs[i] / 2), i === 0 ? bolt : metal);
  ring(535, 350, 46, 8, 15, 41, bolt, 40);
  ring(535, 350, 67, 8, 16, 4, black, 48);
  ring(535, 350, 69, 8, 10, 1.5, metal, 48);
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    block(xy(535, 350, 13, a, 69.3), [3, 1.8, 1.25], metal, a);
  }
  use("crank");
  cog(BB[0], BB[1], 46.4, 81, 42, bolt);
  ring(100, 310, 49, 66, 74, 3.2, black, 128);
  ring(100, 310, 51, 72, 73, 1, gold, 128);
  ring(100, 310, 44, 10, 17, 26, bolt, 40);
  pin(100, 310, 0, 11, 124, metal, 32);
  for (let i = 0; i < 5; i++) {
    const a = (TAU * i) / 5 + 0.15;
    loft(
      [
        xy(100, 310, 16, a - 0.15, 50).concat(11, 4),
        xy(100, 310, 47, a, 50).concat(9, 4),
        xy(100, 310, 69, a, 50).concat(10, 3),
      ],
      black,
      0.76,
      5,
      14,
    );
    pin(...xy(100, 310, 56, a, 51), 5, 7, metal, 18);
    pin(...xy(100, 310, 56, a, 55), 2.8, 2, darkSide, 6);
  }
  pin(100, 310, 53, 27, 20, black);
  for (const s of [-1, 1]) {
    const a = s > 0 ? 3.62 : 3.62 + Math.PI,
      p = xy(100, 310, 170, a, s * 68);
    loft(
      [
        [100, 310, s * 58, 17, 10],
        xy(100, 310, 44, a, s * 61).concat(15, 9),
        xy(100, 310, 125, a, s * 65).concat(11, 7),
        p.concat(13, 9),
      ],
      black,
      0.67,
      4,
      20,
    );
    pin(100, 310, s * 69, 14, 5, bolt);
    pin(100, 310, s * 72, 8, 3, metal);
    pin(100, 310, s * 74, 5, 2, darkSide, 6);
    pin(...p, 12, 17, black);
    pin(p[0], p[1], s * 78, 8.5, 5, bolt, 6);
    print(xy(100, 310, 92, a, s * 74), 90, 13, 3.62 - Math.PI, smallLogo, s);
    use(s > 0 ? "pedal_a" : "pedal_b");
    rod(p, [p[0], p[1], s * 136], 7, metal, 7, 20);
    pin(p[0], p[1], s * 118, 11, 84, rim, 24);
    pin(p[0], p[1], s * 161, 7, 4, bolt, 24);
    pin(p[0], p[1], s * 163, 4, 1, darkSide, 6);
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) {
        block([p[0] + side * 32, p[1], s * 117 + end * 26], [6, 12, 21], rim);
        rod(
          [p[0] + side * 38, p[1], s * 117 + end * 19],
          [p[0] + side * 22, p[1], s * 117 + end * 33],
          4,
          rim,
          4,
          8,
        );
      }
    }
    for (const dx of [-42, 42]) block([p[0] + dx, p[1], s * 117], [10, 15, 82], black);
    for (const dz of [-37, 37]) block([p[0], p[1], s * 117 + dz], [90, 15, 10], black);
    block([p[0], p[1], s * 117], [18, 17, 72], darkSide);
    for (const t of [-1, 1]) {
      block([p[0] + t * 46, p[1], s * 117], [5, 9, 48], reflect);
      for (let j = -5; j <= 5; j++) {
        block([p[0] + t * 48.5, p[1], s * 117 + j * 4], [0.9, 8, 0.7], gold);
      }
      for (let j = 0; j < 6; j++) {
        const x = p[0] - 30 + 12 * j,
          z = s * (117 + t * 35);
        rod([x, p[1] - 10, z], [x, p[1] + 10, z], 2.4, metal, 2.4, 6);
      }
    }
    use("crank");
  }
  use("chain");
  loft(
    [
      [529, 326, 72, 10, 10],
      [543, 311, 75, 21, 16],
      [555, 285, 69, 16, 14],
      [553, 274, 66, 12, 12],
    ],
    black,
    0.6,
    5,
    24,
  );
  pin(551, 280, 76, 11, 17, rim, 24);
  pin(551, 280, 85, 6, 3, metal, 6);
  pin(535, 311, 86, 4, 4, metal, 6);
  rod([532, 321, 87], [565, 306, 88], 3.4, bolt, 3.4, 10);
  rod([535, 350, 72], [545, 299, 70], 10, rim, 9, 12);
  pin(535, 350, 82, 8, 6, bolt, 6);
  for (const z of [39, 54]) {
    loft(
      [
        [551, 274, z, 9, 3],
        [563, 254, z, 7, 3],
        [568, 231, z, 8, 3],
        [576, 222, z, 10, 3],
      ],
      rim,
      0.66,
      5,
      14,
    );
    rod([550, 299, z], [551, 274, z], 9, black, 6, 8);
  }
  for (const [x, y] of [
    [551, 274],
    [576, 222],
  ]) {
    cog(x, y, 46.4, 20, 10, black);
    pin(x, y, 49, 7, 22, metal);
    pin(x, y, 61, 4, 3, darkSide, 6);
  }
  return createChain();

  // Build a closed pitch line from the common tangents to four sprockets.
  // A signed radius switches sides on the upper derailleur pulley.
  function createChain() {
    const circles = [
      [535, 350, 44],
      [551, 274, -20],
      [576, 222, 20],
      [100, 310, 81],
    ];
    const edges = circles.map(([x, y, r], i) => {
      const [u, v, s] = circles[(i + 1) % circles.length];
      const a = Math.atan2(v - y, u - x) + Math.acos((r - s) / Math.hypot(u - x, v - y));
      const n = V(Math.cos(a), Math.sin(a), 0);
      return [V(x, y, 0).addScaledVector(n, r), V(u, v, 0).addScaledVector(n, s)];
    });
    const path = [];
    for (let i = 0; i < circles.length; i++) {
      const [x, y, r] = circles[i];
      const from = edges[(i + 3) % 4][1],
        to = edges[i][0];
      const a = Math.atan2(from.y - y, from.x - x),
        b = Math.atan2(to.y - y, to.x - x);
      const sweep = r > 0 ? -((a - b + TAU) % TAU) : (b - a + TAU) % TAU;
      for (let j = 0; j <= 48; j++) path.push(V(...xy(x, y, Math.abs(r), a + (sweep * j) / 48, 0)));
    }
    path.push(path[0]);
    const lengths = [0];
    for (let i = 1; i < path.length; i++) lengths.push(lengths[i - 1] + path[i - 1].distanceTo(path[i]));
    const length = lengths.at(-1),
      count = 2 * Math.round(length / 25.4),
      pitch = length / count;
    function sample(dst, distance) {
      const d = ((distance % length) + length) % length;
      let low = 0,
        high = lengths.length - 1;
      while (high - low > 1) {
        const mid = (low + high) >> 1;
        if (d < lengths[mid]) high = mid;
        else low = mid;
      }
      dst.lerpVectors(path[low], path[high], (d - lengths[low]) / (lengths[high] - lengths[low]));
    }

    // Animate every plate and roller in two shared buffers, without per-link draw calls.
    function mount(group, center, meshes) {
      const plates = [],
        pins = [];
      for (let i = 0; i < count; i++) {
        for (const side of [-1, 1]) {
          const plate = new T.CylinderGeometry(1, 1, 1.3, 10);
          plate.rotateX(Math.PI / 2);
          plate.scale(9.5, 3.9, 1);
          plate.translate(pitch / 2, 0, side * (i % 2 ? 3.2 : 4.4));
          plates.push(plate);
        }
        const roller = new T.CylinderGeometry(2.35, 2.35, 11.4, 8);
        roller.rotateX(Math.PI / 2);
        pins.push(roller);
      }
      const batches = [
        [plates, tools.mat(0xcebd9c, 0.66, 0.33)],
        [pins, bolt],
      ].map(([items, material]) => {
        const geometry = T.mergeGeometries(items, false);
        const mesh = new T.Mesh(geometry, material);
        mesh.frustumCulled = false;
        group.add(mesh);
        meshes.push({ mesh, k: "chain" });
        const { position, normal } = geometry.attributes;
        return {
          position,
          normal,
          pos: position.array.slice(),
          nor: normal.array.slice(),
          stride: position.array.length / count,
        };
      });
      let previous;
      const a = V(),
        b = V();
      return function update(angle) {
        if (angle === previous) return;
        previous = angle;
        const offset = (-angle * 42 * pitch) / TAU;
        sample(a, offset);
        for (let i = 0; i < count; i++) {
          sample(b, (i + 1) * pitch + offset);
          const theta = Math.atan2(b.y - a.y, b.x - a.x),
            c = Math.cos(theta),
            s = Math.sin(theta);
          for (const { position, normal, pos, nor, stride } of batches) {
            for (let j = i * stride; j < (i + 1) * stride; j += 3) {
              position.array[j] = a.x - center[0] + c * pos[j] - s * pos[j + 1];
              position.array[j + 1] = a.y - center[1] + s * pos[j] + c * pos[j + 1];
              position.array[j + 2] = 46.4 - center[2] + pos[j + 2];
              normal.array[j] = c * nor[j] - s * nor[j + 1];
              normal.array[j + 1] = s * nor[j] + c * nor[j + 1];
            }
          }
          a.copy(b);
        }
        for (const batch of batches) {
          batch.position.needsUpdate = batch.normal.needsUpdate = true;
        }
      };
    }
    return { mount, min: V(15, 198, 40), max: V(600, 399, 85) };
  }
};
