Pacific.addCockpit = function (tools) {
  const {
    V,
    TAU,
    use,
    put,
    rod,
    pin,
    wire,
    ell,
    sleeve,
    loft,
    mat,
    metal,
    bolt,
    darkSide,
    black,
    grip,
    rubber,
    gold,
    cable,
    grain,
  } = tools;
  use("cockpit");
  const alloy = mat(0x323b43, 0.75, 0.26);
  const bar = mat(0x22272d, 0.6, 0.4, grain(3, 6, 0.035));
  // Sweep an elliptical cross-section along a curved bar or brake blade.
  // The cross section stays perpendicular to the local tangent, including at the bends.
  function sweep(rows, material) {
    const path = new T.CatmullRomCurve3(rows.map((r) => V(r[0], r[1], r[2])));
    const radii = new T.CatmullRomCurve3(rows.map((r) => V(r[3], r[4], 0)));
    const pos = [],
      uv = [],
      index = [],
      count = 8 * (rows.length - 1),
      sides = 28;
    for (let i = 0; i <= count; i++) {
      const t = i / count,
        p = path.getPoint(t),
        r = radii.getPoint(t),
        dir = path.getTangent(t);
      const a = V()
          .crossVectors(V(0, 1, 0), dir)
          .normalize(),
        b = V().crossVectors(dir, a).normalize();
      for (let j = 0; j <= sides; j++) {
        const angle = (TAU * j) / sides,
          v = p
            .clone()
            .addScaledVector(a, r.x * Math.cos(angle))
            .addScaledVector(b, r.y * Math.sin(angle));
        pos.push(...v.toArray());
        uv.push(j / sides, t);
        const k = i * (sides + 1) + j;
        if (i < count && j < sides) index.push(k, k + 1, k + sides + 1, k + 1, k + sides + 2, k + sides + 1);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(index);
    geo.computeVertexNormals();
    put(geo, material);
  }
  // Steerer cap, spacers and short stem.
  const axis = [0.41, 0.912, 0];
  sleeve(
    [-365, 840, 0],
    axis,
    [
      [14, 0],
      [27, 0],
      [28, 3],
      [26, 9],
      [22, 11],
      [22, 17],
      [20, 18],
      [20, 55],
      [19, 60],
      [15, 62],
      [14, 62],
      [14, 0],
    ],
    alloy,
  );
  rod([-360, 851, 0], [-358, 855, 0], 22.2, gold, 22.2, 40);
  rod([-341, 893, 0], [-339, 898, 0], 17.8, black, 17.8, 40);
  rod([-339, 898, 0], [-338, 901, 0], 8, bolt, 8, 36);
  rod([-338, 901, 0], [-337.5, 902, 0], 4, darkSide, 4, 6);
  loft(
    [
      [-344, 880, 0, 19, 21],
      [-362, 886, 0, 17, 19],
      [-382, 892, 0, 19, 21],
      [-397, 896, 0, 22, 25],
    ],
    bar,
    0.62,
    8,
    36,
  );
  pin(-397, 896, 0, 21.5, 51, black, 48);
  pin(-405, 896, 0, 17.5, 43, alloy, 40);
  const half = [
    [-397, 896, 0, 15.9, 15.9],
    [-397, 896, 59, 15.8, 15.8],
    [-396, 897, 92, 14, 14],
    [-391, 903, 127, 12.4, 12.4],
    [-383, 914, 166, 11.6, 11.6],
    [-375, 920, 207, 11.3, 11.3],
    [-367, 923, 253, 11.3, 11.3],
    [-347, 931, 371, 11.3, 11.3],
  ];
  sweep(
    [
      ...half
        .slice(1)
        .reverse()
        .map(([x, y, z, a, b]) => [x, y, -z, a, b]),
      ...half,
    ],
    bar,
  );
  for (const s of [-1, 1]) {
    for (const y of [884, 908]) {
      rod([-408, y, 16 * s], [-420, y, 16 * s], 5.6, black, 5.6, 20);
      rod([-420, y, 16 * s], [-421.2, y, 16 * s], 4.5, metal, 4.4, 20);
      rod([-421.2, y, 16 * s], [-422, y, 16 * s], 2.6, darkSide, 2.6, 6);
    }
    for (const z of [32, 37, 42, 55]) pin(-397, 896, s * z, 16.12, z === 55 ? 3 : 1.1, z === 55 ? gold : bolt, 40);
    // Lock-on grip with a flared end, recessed ribs and clamping screws.
    const at = (d) => [-375 + (d - 207) * 0.171, 920 + (d - 207) * 0.067, s * d];
    const tangent = [0.171, 0.067, s];
    sleeve(
      at(238),
      tangent,
      [
        [11, 0],
        [15.5, 0],
        [16, 2],
        [16, 6],
        [15.5, 10],
        [16.4, 118],
        [17.7, 126],
        [17.7, 131],
        [15.2, 133],
        [11, 133],
        [11, 0],
      ],
      grip,
      36,
    );
    for (let j = 0; j < 34; j++) {
      const z = 249 + 3.14 * j,
        r = 16.1 + (0.85 * j) / 33;
      rod(at(z), at(z + 1.8), r, rubber, r + 0.14, 28);
    }
    for (const z of [233, 366]) {
      rod(at(z), at(z + 7), 17.9, alloy, 17.9, 36);
      rod(at(z + 5), at(z + 7), 18, gold, 18, 36);
      const [x, y, depth] = at(z + 3);
      rod([x - 14, y - 5, depth], [x - 18, y - 5, depth], 3.1, metal, 3.1, 16);
      rod([x - 18, y - 5, depth], [x - 18.6, y - 5, depth], 1.7, darkSide, 1.7, 6);
    }
    rod(at(373), at(376), 16.3, rubber, 13.7, 36);
    rod(at(376), at(377), 9, alloy, 9, 32);
    rod(at(377), at(378), 4.5, bolt, 4.5, 6);
    // Master cylinder, fluid reservoir, bleed port and pivot.
    rod(at(193), at(213), 16, alloy, 16, 36);
    loft(
      [
        [-375, 920, s * 204, 12, 10],
        [-390, 915, s * 202, 11, 12],
        [-403, 908, s * 204, 10, 13],
        [-411, 905, s * 210, 7, 9],
      ],
      alloy,
      0.65,
      5,
      24,
    );
    loft(
      [
        [-384, 922, s * 202, 3, 10],
        [-396, 919, s * 203, 3.5, 12],
        [-406, 915, s * 205, 3, 9],
      ],
      black,
      0.55,
      4,
      24,
    );
    rod([-395, 918, s * 203], [-396, 923, s * 203], 4, bolt, 4, 12);
    rod([-409, 897, s * 211], [-409, 915, s * 211], 6.2, black, 6.2, 32);
    rod([-409, 915, s * 211], [-409, 916, s * 211], 4.4, metal, 4.4, 24);
    rod([-409, 916, s * 211], [-409, 917, s * 211], 2.5, darkSide, 2.5, 6);
    // Two-finger blades curve back towards the fingers with a raised lip.
    sweep(
      [
        [-409, 906, s * 211, 6, 6],
        [-425, 901, s * 227, 6.3, 5.4],
        [-438, 896, s * 251, 4.7, 4.1],
        [-438, 895, s * 276, 4.1, 3.8],
        [-430, 896, s * 303, 4.1, 4],
        [-431, 896, s * 316, 4.6, 4.6],
      ],
      bolt,
    );
    ell([-431, 896, s * 316], [5, 5, 5], bolt, 20);
    rod([-398, 910, s * 199], [-413, 907, s * 181], 4.5, black, 4.5, 18);
    rod([-412, 907, s * 182], [-420, 905, s * 173], 3.9, metal, 3.9, 20);
    // Separate hydraulic lines. The front line continues down the fork.
    const hose =
      s < 0
        ? [
            [-463, 878, -134],
            [-484, 830, -87],
            [-474, 773, -59],
          ]
        : [
            [-460, 886, 129],
            [-477, 843, 68],
            [-435, 780, 54],
            [-368, 772, 46],
            [-293, 791, 21],
          ];
    wire([[-420, 905, s * 173], ...hose], 2.6, cable, 52, 10);
  }
  // Right-hand shifter with a separate thumb paddle and release trigger.
  pin(-377, 918, 182, 15, 13, black, 32);
  ell([-374, 898, 186], [22, 14, 23], black, 28);
  pin(-374, 896, 208, 8, 5, alloy, 24);
  pin(-374, 896, 211, 3, 2, metal, 6);
  loft(
    [
      [-373, 895, 195, 5, 6],
      [-354, 888, 206, 4, 9],
      [-337, 888, 216, 4, 14],
    ],
    alloy,
    0.55,
    6,
    24,
  );
  ell([-338, 889, 216], [9, 5, 15], grip, 18);
  loft(
    [
      [-377, 896, 201, 4, 4],
      [-388, 882, 214, 4, 6],
      [-401, 878, 225, 4, 11],
    ],
    black,
    0.6,
    5,
    18,
  );
  // The shift housing crosses the head tube into the opposite guide port.
  rod([-383, 895, 172], [-396, 891, 157], 4, bolt, 4, 16);
  wire(
    [
      [-396, 891, 157],
      [-448, 857, 106],
      [-469, 828, 24],
      [-448, 792, -47],
      [-381, 764, -52],
      [-293, 791, -21],
    ],
    2.45,
    cable,
    60,
    10,
  );
};
