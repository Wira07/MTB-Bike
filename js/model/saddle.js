// The cushion is one continuous cross-section. Its UV map follows the upholstery,
// including the side wordmarks, so they never separate when viewed from above.
Pacific.addSeat = function (tools) {
  const {
    use,
    V,
    TAU,
    put,
    wire,
    rod,
    pin,
    ell,
    loft,
    mat,
    rubber,
    rim,
    metal,
    bolt,
    black,
    gold,
    darkSide,
    saddleMat,
  } = tools;
  const anodized = mat(0x33393e, 0.65, 0.29);
  use("seat");
  const cover = document.createElement("canvas");
  cover.width = 2048;
  cover.height = 1024;
  const ctx = cover.getContext("2d");
  ctx.fillStyle = "#171b20";
  ctx.fillRect(0, 0, 2048, 1024);
  for (const side of [1, -1]) {
    ctx.save();
    if (side < 0) {
      ctx.translate(2048, 1024);
      ctx.rotate(Math.PI);
    }
    ctx.fillStyle = "#272d32";
    ctx.fillRect(0, 0, 2048, 170);
    // Perforations on the top panel and twin rows of stitching around the edge.
    for (let j = 0; j < 13; j++) {
      for (let i = 0; i < 118; i++) {
        const x = 130 + 15 * i + (j % 2) * 7;
        const y = 16 + j * 11;
        ctx.fillStyle = "#111417";
        ctx.beginPath();
        ctx.arc(x, y, 2.3, 0, TAU);
        ctx.fill();
      }
    }
    ctx.fillStyle = "#464b50";
    ctx.fillRect(0, 168, 2048, 3);
    for (let x = 0; x < 2048; x += 20) {
      ctx.fillStyle = "#62666a";
      ctx.fillRect(x, 181, 12, 2.6);
    }
    ctx.fillStyle = "#0b0e10";
    ctx.fillRect(0, 337, 2048, 175);
    ctx.fillStyle = "#aa8548";
    ctx.fillRect(0, 328, 2048, 4);
    const x = side > 0 ? 1356 : 2048 - 1726;
    Pacific.graphics.type(ctx, "PACIFIC", x, 221, 370, 66, "#e7bf78", 12);
    ctx.restore();
  }
  const leather = new T.CanvasTexture(cover);
  leather.colorSpace = T.SRGBColorSpace;
  leather.anisotropy = 8;
  saddleMat.color.set(0xffffff);
  saddleMat.map = leather;
  saddleMat.roughness = 0.67;
  const profile = new T.CatmullRomCurve3(
    [
      [154, 931, 0.1],
      [156, 931, 10],
      [166, 932, 18],
      [190, 932, 20],
      [233, 930, 21],
      [266, 930, 27],
      [299, 931, 44],
      [330, 934, 65],
      [352, 936, 72],
      [371, 937, 71],
      [396, 938, 61],
      [410, 938, 43],
      [416, 938, 24],
      [417, 938, 0.1],
    ].map((p) => V(...p)),
  );
  const cross = 64,
    steps = 130;
  const pos = [],
    uv = [],
    idx = [];
  const f = (x) => Math.sign(x) * Math.pow(Math.abs(x), 0.78);
  const bell = (x) => Math.exp(-x * x);
  for (let i = 0; i <= steps; i++) {
    const { x, y, z: width } = profile.getPoint(i / steps);
    const u = (x - 154) / 263;
    const pad = Math.min(1, width / 16) * Math.min(1, Math.sqrt((417.001 - x) / 8));
    const gain = Pacific.ease(223, 362, x);
    for (let j = 0; j <= cross; j++) {
      const a = (TAU * j) / cross,
        up = f(Math.cos(a)),
        lateral = f(Math.sin(a));
      const z = lateral * width;
      const notch = 9 * Pacific.ease(371, 417, x) * bell(z / 17);
      const groove = (4 + 11 * gain) * bell(z / (8.4 + 7 * gain)) * Pacific.ease(177, 251, x);
      const cushion =
        up > 0 ? up * (13 + 6 * gain - groove + 2.5 * gain * bell((Math.abs(z) - 33) / 17)) : up * (11 + 5 * gain);
      pos.push(x - notch, y + pad * cushion, z);
      uv.push(u, 1 - j / cross);
      if (i < steps && j < cross) {
        const k = i * (cross + 1) + j;
        idx.push(k, k + 1, k + cross + 1, k + 1, k + cross + 2, k + cross + 1);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const normals = geo.attributes.normal;
  for (let i = 0; i <= steps; i++) {
    const k = i * (cross + 1);
    const n = V()
      .fromBufferAttribute(normals, k)
      .add(V().fromBufferAttribute(normals, k + cross))
      .normalize();
    for (const v of [k, k + cross]) normals.setXYZ(v, n.x, n.y, n.z);
  }
  put(geo, saddleMat);
  // Injection-moulded base and protective rail sockets.
  loft(
    [
      [167, 924, 0, 2, 10],
      [196, 921, 0, 4, 17],
      [252, 919, 0, 4, 20],
      [297, 918, 0, 5, 34],
      [348, 919, 0, 5, 55],
      [385, 921, 0, 5, 54],
      [403, 925, 0, 2, 29],
    ],
    black,
    0.7,
    6,
    40,
  );
  for (const side of [-1, 1]) {
    const z = side * 21;
    wire(
      [
        [191, 919, side * 9],
        [206, 913, side * 12],
        [235, 898, z],
        [264, 897, z],
        [305, 897, z],
        [321, 898, side * 24],
        [348, 910, side * 41],
        [379, 919, side * 46],
      ],
      3.6,
      bolt,
      48,
      16,
    );
    ell([194, 918, side * 9], [19, 6, 8], rubber);
    ell([373, 917, side * 45], [19, 7, 9], rubber);
    for (let j = -5; j <= 5; j++) pin(271 + 6 * j, 898, z + side * 3.1, 0.65, 1.3, darkSide, 8);
  }

  use("post");
  rod([219, 682, 0], [227, 708, 0], 22, anodized, 22, 36);
  rod([224, 697, 0], [225, 701, 0], 22.6, gold, 22.6, 36);
  pin(241, 692, 0, 6, 39, black);
  pin(241, 692, 0, 4, 42, bolt, 6);
  rod([226, 704, 0], [249, 780, 0], 18, black, 18, 36);
  rod([248, 777, 0], [251, 786, 0], 20, bolt, 19, 36);
  rod([250, 784, 0], [282, 889, 0], 14, anodized, 14, 36);
  rod([277, 876, 0], [283, 892, 0], 15, black, 21, 32);
  pin(284, 890, 0, 11, 43, anodized, 32);
  for (const s of [-1, 1]) {
    loft(
      [
        [261, 893, s * 21, 3, 5],
        [272, 890, s * 21, 6, 6],
        [298, 890, s * 21, 6, 6],
        [307, 893, s * 21, 3, 5],
      ],
      anodized,
      0.6,
      4,
      16,
    );
    rod([266, 902, s * 21], [303, 902, s * 21], 4, black, 4, 16);
    pin(284, 890, s * 26, 6, 4, metal, 24);
    pin(284, 890, s * 28, 3.2, 2, darkSide, 6);
    for (const x of [269, 300]) rod([x, 892, s * 21], [x, 906, s * 21], 2.4, bolt, 2.4, 8);
  }
  use("reflector");
  rod([255, 785, 0], [284, 793, 0], 5, black, 5, 12);
  rod([246, 778, 0], [250, 791, 0], 18.5, black, 18.5, 28);
  loft(
    [
      [278, 793, 0, 8, 14],
      [283, 793, 0, 16, 21],
      [290, 793, 0, 17, 22],
      [292, 793, 0, 16, 21],
    ],
    black,
    0.38,
    4,
    36,
  );
  const lens = mat(0xc50e18, 0.29, 0.21, { emissive: 0x440106 });
  loft(
    [
      [291, 793, 0, 15, 20],
      [295, 793, 0, 15, 20],
      [297, 793, 0, 13, 18],
    ],
    lens,
    0.32,
    4,
    40,
  );
  for (let i = -5; i <= 5; i++)
    for (let j = -7; j <= 7; j++) {
      const prism = new T.CylinderGeometry(0.28, 1.58, 1.2, 6);
      prism.rotateZ(-Math.PI / 2);
      prism.translate(297.1, 793 + i * 2.18, j * 2.36 + (i % 2) * 1.18);
      put(prism, lens);
    }
};
