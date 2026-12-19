Pacific.addAccessories = function (tools) {
  const { TAU, V, use, put, rod, pin, wire, block, black, rim, gold, bottle, bottleCap, metal, smallLogo, print } =
    tools;

  // Bottle and cage follow the slope of the down tube. Side stand stows near rear triangle.
  use("bottle");
  const A = V(-157, 632, 0),
    B = V(41, 456, 0),
    D = B.clone().sub(A).normalize();
  function along(t) {
    return A.clone().addScaledVector(D, t).toArray();
  }
  const bottleProfile = [
    [0, 0],
    [17, 0],
    [24, 3],
    [26, 8],
    [26, 25],
    [29, 32],
    [32, 41],
    [33, 54],
    [33, 66],
    [31.6, 70],
    [31.6, 76],
    [33, 81],
    [33, 89],
    [33, 135],
    [33, 188],
    [32, 201],
    [30, 212],
    [25, 216],
    [0, 218],
  ];
  function latheAlong(profile, material, offset = 0) {
    const g = new T.LatheGeometry(
      profile.map(([r, y]) => new T.Vector2(r, y)),
      64,
    );
    g.applyQuaternion(new T.Object3D().quaternion.setFromUnitVectors(V(0, 1, 0), D));
    g.translate(...along(offset));
    put(g, material);
  }
  latheAlong(bottleProfile, bottle, 17);
  latheAlong(
    [
      [0, 0],
      [19, 0],
      [24, 2],
      [26, 6],
      [26, 20],
      [24, 24],
      [0, 24],
    ],
    bottleCap,
    0,
  );
  latheAlong(
    [
      [0, -7],
      [13, -7],
      [15, -4],
      [15, 2],
      [0, 2],
    ],
    rim,
  );
  latheAlong(
    [
      [19, 21],
      [27, 21],
      [27, 24],
      [19, 24],
    ],
    rim,
  );
  latheAlong(
    [
      [22, 26],
      [26.5, 26],
      [26.5, 28],
      [22, 28],
    ],
    gold,
  );
  latheAlong(
    [
      [26, 31],
      [27, 32],
      [28.2, 35],
      [26, 35],
    ],
    gold,
  );
  latheAlong(
    [
      [30, 199],
      [33.2, 199],
      [33.2, 205],
      [30, 206],
    ],
    gold,
  );
  for (const s of [-1, 1]) {
    const p = along(159);
    p[2] = s * 33.5;
    print(p, 64, 12, Math.atan2(D.y, D.x), smallLogo, s);
  }
  for (let i = 0; i < 34; i++) {
    const a = (TAU * i) / 34,
      rad = V()
        .crossVectors(D, V(0, 0, 1))
        .normalize(),
      p = V(...along(5))
        .addScaledVector(rad, 26.15 * Math.cos(a))
        .addScaledVector(V(0, 0, 1), 26.15 * Math.sin(a)),
      q = p.clone().addScaledVector(D, 13);
    rod(p.toArray(), q.toArray(), 0.65, bottleCap, 0.65, 6);
  }
  use("cage");
  // Coordinates along the bottle axis, perpendicular to the tube, and across the bike.
  const normal = V(-D.y, D.x, 0);
  const point = (t, out, z) =>
    V(...along(t))
      .addScaledVector(normal, out)
      .add(V(0, 0, z))
      .toArray();
  wire([point(205, -36, 0), point(235, -30, 0), point(239, 0, 0), point(231, 20, 0)], 4.2, black, 20, 12);
  for (const side of [-1, 1]) {
    wire(
      [
        point(226, -35, 0),
        point(215, -30, side * 18),
        point(188, -8, side * 35),
        point(113, 5, side * 36),
        point(91, 21, side * 29),
        point(105, 36, side * 10),
        point(113, 36, 0),
      ],
      4.3,
      black,
      40,
      12,
    );
    wire(
      [point(97, 15, side * 32), point(86, -7, side * 35), point(86, -31, side * 17), point(98, -36, 0)],
      3.8,
      rim,
      20,
      12,
    );
  }
  rod(point(80, -36, 0), point(225, -36, 0), 7, black, 7, 16);
  for (const t of [107, 186]) {
    use("frame");
    rod(point(t, -58, 0), point(t, -41, 0), 6.2, rim, 5.5, 24);
    rod(point(t, -42, 0), point(t, -40, 0), 3.8, metal, 3.8, 6);
    use("cage");
    rod(point(t, -49, 0), point(t, -28, 0), 5.3, rim, 5.3, 20);
    rod(point(t, -31, 0), point(t, -26, 0), 4, metal, 4, 6);
  }
  use("stand");
  rod([328, 331, -67], [384, 335, -69], 12, black, 12, 18);
  for (const x of [334, 377]) pin(x, 333, -78, 6, 6, metal, 6);
  pin(355, 333, -76, 15, 28, black);
  pin(355, 333, -91, 8, 4, metal, 6);
  rod([355, 333, -80], [362, 148, -110], 12, black, 9, 16);
  rod([362, 154, -110], [365, 350 - tools.wheelRadius + 10, -130], 7, black, 6.5, 16);
  rod([361, 166, -107], [362, 148, -110], 12, rim, 12, 18);
  pin(362, 157, -124, 5, 6, metal, 6);
  block([365, 350 - tools.wheelRadius + 6, -130], [30, 12, 20], black);
};
