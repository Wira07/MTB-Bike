Pacific.addWheels = function (tools) {
  const {
    TAU,
    V,
    F,
    R,
    xy,
    use,
    rod,
    pin,
    block,
    torus,
    ring,
    grain,
    mat,
    put,
    rubber,
    tread,
    rim,
    metal,
    black,
    bolt,
    spoke,
    reflect,
    gold,
    darkSide,
  } = tools;

  const { type, slash } = Pacific.graphics;
  const label = document.createElement("canvas");
  label.width = 4096;
  label.height = 144;
  const ctx = label.getContext("2d");
  const shading = ctx.createLinearGradient(0, 0, 0, 144);
  shading.addColorStop(0, "#1b1d1e");
  shading.addColorStop(0.48, "#252729");
  shading.addColorStop(1, "#16181a");
  ctx.fillStyle = shading;
  ctx.fillRect(0, 0, 4096, 144);
  // Embossed ribs, mould lines and a two-colour, vector sidewall print.
  for (let i = 0; i < 4096; i += 6) {
    slash(ctx, i, 36, 2, 55, "#2a2c2d", 0.52);
    slash(ctx, i, 92, 2, 28, "#1c1d1e", -0.52);
  }
  for (const y of [31, 35, 96, 102, 112]) {
    ctx.fillStyle = "#101113";
    ctx.fillRect(0, y, 4096, 2);
    ctx.fillStyle = "#38393a";
    ctx.fillRect(0, y + 2, 4096, 1);
  }
  for (const u of [0, 2048]) {
    type(ctx, "RIDGE", u + 125, 49, 288, 39, "#d4d3c8", 11);
    for (let i = 0; i < 3; i++) slash(ctx, u + 431 + i * 17, 49, 10, 39, "#e8ac51", 0.38);
    type(ctx, "MTB", u + 487, 59, 106, 21, "#bebeb5");
    type(ctx, "TRAIL", u + 1210, 59, 118, 21, "#bebeb5");
    slash(ctx, u + 1138, 54, 64, 31, "#dd9740");
    for (let i = 0; i < 5; i++) slash(ctx, u + 1343 + 10 * i, 60, 5, 19, "#888b86");
  }
  const map = new T.CanvasTexture(label);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  const casing = mat(0xffffff, 0, 0.8, { map, ...grain(20, 1, 0.09) });
  function sidewall(x, side, offset) {
    const pos = [],
      uv = [],
      idx = [];
    // Two shells share the centre seam. A wider shoulder supports the outer knobs.
    const profile = [
      [274, 13],
      [277, 17],
      [282, 20],
      [289, 23.4],
      [297, 24.5],
      [303, 24],
      [310, 21],
      [315, 17],
      [317, 12],
      [318.6, 7],
      [319, 0],
    ];
    const stride = profile.length,
      segments = 192;
    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      const a = offset - side * TAU * u;
      for (let j = 0; j < stride; j++) {
        const [r, z] = profile[j];
        pos.push(...xy(x, 350, r, a, side * z));
        uv.push(u, (r - 271) / 50);
        if (i < segments && j < stride - 1) {
          const p = i * stride + j;
          idx.push(p, p + stride, p + 1, p + 1, p + stride, p + stride + 1);
        }
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    put(geo, casing);
  }

  // Tapered, chamfered tread with alternating centre lugs.
  function knobs(x) {
    const positions = [],
      uv = [],
      indices = [];
    const blockProfile = [
      [-1, -0.54],
      [-0.58, -1],
      [0.73, -1],
      [1, -0.45],
      [1, 0.66],
      [0.65, 1],
      [-0.76, 1],
      [-1, 0.62],
    ];
    for (let i = 0; i < 72; i++) {
      for (let row = -2; row <= 2; row++) {
        const shoulder = Math.abs(row) === 2;
        const a = (TAU * (i + (Math.abs(row) === 1 ? 0.47 : 0) + (row > 0 ? 0.12 : 0))) / 72;
        const tilt = shoulder ? Math.sign(row) * 0.94 : row * 0.35;
        const across = shoulder ? 19 : row === 0 ? 0 : 10;
        const length = shoulder ? 8.5 : row === 0 ? 8 : 7;
        const width = shoulder ? 5.6 : 4.8;
        const base = shoulder ? 310 : row === 0 ? 318 : 316;
        const slant = (row === 0 ? (i % 2 ? 1 : -1) : Math.sign(row)) * 0.3;
        const start = positions.length / 3;
        for (const [height, factor] of [
          [0, 1],
          [5, 0.93],
          [tools.wheelRadius - 318, 0.76],
        ]) {
          for (const [sx, sz] of blockProfile) {
            const tx = sx * length * factor,
              tz = sz * width * factor;
            const along = tx * Math.cos(slant) - tz * Math.sin(slant);
            const lateral = tx * Math.sin(slant) + tz * Math.cos(slant);
            const r = base + height * Math.cos(tilt) - lateral * Math.sin(tilt);
            const z = Math.sign(row) * across + height * Math.sin(tilt) + lateral * Math.cos(tilt);
            positions.push(
              x + Math.cos(a) * r - Math.sin(a) * along,
              350 + Math.sin(a) * r + Math.cos(a) * along,
              z,
            );
            uv.push((sx + 1) / 2, (sz + 1) / 2);
          }
        }
        for (let j = 0; j < 8; j++) {
          for (let k = 0; k < 2; k++) {
            const p = start + k * 8 + j,
              q = start + k * 8 + ((j + 1) % 8);
            indices.push(p, q, q + 8, p, q + 8, p + 8);
          }
          if (j > 1) indices.push(start + 16, start + 15 + j, start + 16 + j);
        }
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    put(geo, tread);
  }

  function wheel(name, x) {
    use(name);
    const y = 350,
      front = name === "front";
    knobs(x);
    ring(x, y, 0, 257, 277, 26, rim, 160);
    torus(x, y, 0, 261, 6, rim, 1.85, 160);
    for (const s of [-1, 1]) {
      sidewall(x, s, (front ? 2.22 : 0.95) + s * 0.52);
      torus(x, y, s * 13.4, 272, 0.85, bolt, 1, 144);
      torus(x, y, s * 13.3, 275, 0.77, darkSide, 1, 144);
      torus(x, y, s * 13, 266, 0.68, gold, 1, 144);
      const z = s * (front ? 32 : s === 1 ? 21 : 40);
      ring(x, y, z, 17, 25, 4, rim, 48);
      torus(x, y, z + 3 * s, 17, 1.4, gold, 1, 40);
      pin(x, y, z, 22, 8, black);
      pin(x, y, z, 15, 17, metal);
      for (let i = 0; i < 16; i++) {
        const a = (TAU * (i + (s > 0 ? 0.5 : 0))) / 16,
          aa = a + (i % 2 ? 0.87 : -0.87);
        rod(xy(x, y, 21, aa, z), xy(x, y, 260, a, s * 3), 1.19, spoke, 1.12, 8);
        rod(xy(x, y, 247, a, s * 3), xy(x, y, 261, a, s * 3), 2.1, metal, 1.9, 8);
        pin(...xy(x, y, 21, aa, z + s * 4), 1.6, 2, metal, 8);
      }
      // Thin prismatic markers follow the spoke rather than floating inside the rim.
      const a = front ? 3.91 : 5.51;
      const center = xy(x, y, 204, a, s * 5);
      block(center, [12, 62, 8], reflect, a - Math.PI / 2);
      for (let j = -7; j <= 7; j++) {
        const q = V(...center).addScaledVector(V(Math.cos(a), Math.sin(a), 0), j * 3.8);
        block(q.toArray(), [12.4, 0.85, 8.6], gold, a - Math.PI / 2);
      }
      pin(...xy(x, y, 204, a, s * 10), 3, 2.3, bolt, 10);
    }
    pin(x, y, 0, 12, front ? 112 : 134, metal);
    pin(x, y, 0, 17, 54, black);
    for (const s of [-1, 1]) pin(x, y, 20 * s, 18, 5, gold);
    rod(xy(x, y, 234, 1.1, 0), xy(x, y, 261, 1.1, 0), 2.8, metal, 2.5, 10);
    rod(xy(x, y, 232, 1.1, 0), xy(x, y, 243, 1.1, 0), 3.5, rubber, 3.5, 10);
  }
  wheel("front", F[0]);
  wheel("rear", R[0]);
};
