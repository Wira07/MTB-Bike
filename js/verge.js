// One reusable strip of mountain wildflowers, scree and timber rails per bend.
Pacific.roadside = function (random, paint, surface, block) {
  const materials = paint(0xffffff, { side: T.DoubleSide, vertexColors: true });
  function landscape(seed) {
    const vertices = [],
      colors = [];
    function point(x, y, z, shade) {
      vertices.push(x, y, z);
      colors.push(shade.r, shade.g, shade.b);
    }
    function stem(x, y, z, dx, dy, r, shade) {
      point(x - r, y, z, shade);
      point(x + r, y, z, shade);
      point(x + dx, y + dy, z, shade);
    }
    const palette = [0xffc13b, 0xffeacf, 0xab80e7, 0xf48047].map((c) => new T.Color(c));
    const leaves = [0x6e812c, 0x4d632a, 0x82933b].map((c) => new T.Color(c));
    const core = new T.Color(0xe08b15);
    // Clusters of flowers at different heights, each seen against the distant valley.
    for (let patch = 0; patch < 19; patch++) {
      const center = (random() - 0.5) * (block - 500);
      const tint = palette[(patch + seed) % palette.length];
      const spread = 86 + random() * 132;
      const ht = 94 + random() * 155;
      for (let i = 0; i < 15; i++) {
        const x = center + (2 * random() - 1) * spread,
          z = -1965 + random() * 222;
        const h = ht * (0.58 + 0.65 * random()),
          sway = (random() - 0.8) * h * 0.32;
        const green = leaves[i % 3];
        stem(x, 0, z, sway, h + 62, 3, green);
        for (let k = -1; k <= 1; k += 2) {
          stem(x, h * 0.15, z, k * (21 + random() * 33), h * 0.55, 7, green);
          stem(x + sway * 0.5, h * 0.47, z, k * 29, h * 0.22, 5, green);
        }
        const r = 6 + random() * 11;
        for (let petal = 0; petal < 6; petal++) {
          const a = (petal * Math.PI) / 3,
            b = a + Math.PI / 3;
          point(x + sway, h, z + 4, core);
          point(x + sway + r * Math.cos(a), h + r * Math.sin(a), z, tint);
          point(x + sway + r * Math.cos(b), h + r * Math.sin(b), z, tint);
        }
      }
    }
    // Flat, sunlit facets on little stones alongside the shoulder.
    for (let i = 0; i < 98; i++) {
      const x = (random() - 0.5) * block,
        z = -1780 + random() * 230;
      const r = 4 + random() ** 3 * 41;
      const hue = new T.Color([0x6b6052, 0x967f64, 0x706c63, 0x474c48][i % 4]);
      const peak = r * (0.27 + random() * 0.33);
      for (let j = 0; j < 5; j++) {
        const a = (j * 2 * Math.PI) / 5,
          b = ((j + 1) * 2 * Math.PI) / 5;
        point(x + r * Math.cos(a), 0, z + r * 0.6 * Math.sin(a), hue);
        point(x + r * Math.cos(b), 0, z + r * 0.6 * Math.sin(b), hue);
        point(x - r * 0.28, peak, z, hue.clone().multiplyScalar(1.6));
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return new T.Mesh(geo, materials);
  }
  const foliage = [landscape(0), landscape(1)];
  const timber = surface(512, 64, (ctx, w, h) => {
    ctx.fillStyle = "#98613b";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 425; i++) {
      ctx.fillStyle = random() < 0.5 ? "#351b1145" : "#efc68741";
      ctx.fillRect(random() * w, random() * h, random() * 121, random() * 2);
    }
  });
  const wood = paint(0xd8d0c7, { map: timber }),
    iron = paint(0x353637);
  const upright = timber.clone();
  upright.center.set(0.5, 0.5);
  upright.rotation = Math.PI / 2;
  upright.needsUpdate = true;
  const oak = paint(0xc1b8ac, { map: upright });
  const amber = paint(0xffb444, { emissive: 0x742d04 });
  function beam(w, h, d) {
    const geometry = new T.CylinderGeometry(1, 1, h, 4);
    geometry.rotateY(Math.PI / 4);
    geometry.scale(w / Math.SQRT2, 1, d / Math.SQRT2);
    return geometry;
  }
  const rail = beam(block, 76, 49),
    post = beam(108, 482, 104);
  const cap = beam(117, 35, 113),
    tab = beam(68, 42, 9);
  const fence = new T.Group();
  function piece(geo, m, x, y, z) {
    const obj = new T.Mesh(geo, m);
    obj.position.set(x, y, z);
    fence.add(obj);
  }
  for (const x of [-block / 2 + 58, 0, block / 2 - 58]) {
    piece(post, oak, x, 241, -1910);
    piece(cap, iron, x, 484, -1910);
    piece(tab, amber, x, 422, -1855);
  }
  piece(rail, wood, 0, 362, -1968);
  piece(rail, wood, 0, 164, -1968);
  return (verge, n) => {
    verge.add(foliage[Math.abs(n) % 2].clone());
    if ((n + 6) % 3 !== 1) verge.add(fence.clone());
  };
};
