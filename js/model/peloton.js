// Riding companions use the same contact points, rolling radius and leg solver as the lead MTB.
Pacific.companionBike = function (
  { rod, wire, ell, mat, ring, torus, pin, xy, TAU, black, metal, rubber, rim, spoke },
  joint,
  team,
) {
  const enamel = mat(team.frame, 0.35, 0.31);
  function assembly(build) {
    const g = joint(build);
    g.visible = true;
    return g;
  }
  assembly(() => {
    const crown = [-437, 708, 0],
      stem = [-362, 897, 0],
      bracket = [100, 310, 0],
      clamp = [238, 747, 0];
    rod(crown, stem, 25, enamel, 23);
    rod([-390, 844, 0], clamp, 21, enamel, 14);
    rod(crown, bracket, 32, enamel, 25);
    rod(bracket, clamp, 24, enamel, 19);
    rod(clamp, [299, 941, 0], 15, black);
    rod(stem, [-394, 916, 0], 19, rim);
    wire(
      [
        [-359, 928, -367],
        [-397, 914, -115],
        [-397, 914, 115],
        [-359, 928, 367],
      ],
      13,
      black,
      16,
      8,
    );
    wire(
      [
        [-417, 913, -210],
        [-527, 853, -72],
        [-490, 799, 38],
        [-437, 783, 35],
      ],
      3,
      black,
      14,
      5,
    );
    ell([297, 948, 0], [97, 20, 66], black, 14);
    ell([216, 940, 0], [78, 15, 33], black, 12);
    rod([-437, 708, -64], [-437, 708, 64], 24, black);
    for (const s of [-1, 1]) {
      const end = [535, 350, s * 62];
      rod(clamp, end, 11, enamel, 8);
      rod(bracket, end, 14, enamel, 11);
      rod([-437, 708, s * 61], [-492, 585, 61 * s], 15, metal);
      rod([-492, 585, 61 * s], [-615, 350, 61 * s], 24, black, 17);
      rod([-378, 925, 234 * s], [-358, 928, 365 * s], 18, rubber);
      wire(
        [
          [-398, 913, 228 * s],
          [-422, 909, 259 * s],
          [-427, 904, 318 * s],
        ],
        6,
        metal,
        8,
        6,
      );
      if (s === 1) rod([100, 391, 66], [535, 405, 66], 4, rim, 4, 5);
    }
    pin(100, 310, 0, 35, 145, rim);
    ring(100, 310, 68, 53, 84, 7, black, 36);
    pin(535, 350, 62, 54, 21, metal);
    pin(535, 350, 77, 43, 10, rim);
    pin(535, 350, 85, 28, 10, black);
    for (let i = 0; i < 5; i++) rod([100, 310, 65], xy(100, 310, 65, (i * TAU) / 5, 65), 6, rim, 6, 6);
    wire(
      [
        [535, 405, 72],
        [586, 366, 72],
        [579, 282, 72],
        [561, 233, 72],
      ],
      4,
      rim,
      12,
      6,
    );
    wire(
      [
        [149, 291, 0],
        [81, 406, 0],
        [48, 455, 0],
        [-12, 451, 0],
      ],
      5,
      black,
      9,
      6,
    );
    rod([534, 350, 72], [561, 233, 71], 14, black);
    rod([561, 233, 71], [100, 228, 68], 4, rim);
    rod([51, 519, 0], [-55, 600, 0], 38, rim);
    rod([-55, 600, 0], [-83, 624, 0], 35, metal, 19);
  });
  const wheels = [-615, 535].map((x) => {
    const g = assembly(() => {
      torus(0, 0, 0, 301, 24, rubber, 1, 56);
      ring(0, 0, 0, 263, 285, 28, rim, 56);
      ring(0, 0, 24, 297, 303, 1, team.wall ? enamel : rim, 56);
      pin(0, 0, 0, 21, 128, metal, 12);
      ring(0, 0, -44, 57, 78, 3, metal, 28);
      for (let i = 0; i < 24; i++) {
        const a = (i * TAU) / 24;
        rod(xy(0, 0, 21, a + (i % 2 ? 0.46 : -0.46), i % 2 ? 32 : -32), xy(0, 0, 265, a, 0), 1.8, spoke, 1.8, 4);
      }
    });
    g.position.set(x, 350, 0);
    return g;
  });
  const arms = assembly(() => {
    for (const s of [-1, 1]) rod([0, 0, 81 * s], [170 * s, 0, 81 * s], 16, black, 12);
  });
  arms.position.set(100, 310, 0);
  const pedals = [-1, 1].map(() => assembly(() => ell([0, 0, 0], [53, 12, 46], black, 10)));
  return (crank, wheel) => {
    for (const g of wheels) g.rotation.z = wheel;
    arms.rotation.z = crank + 3.62;
    pedals.forEach((p, i) =>
      p.position.fromArray(xy(100, 310, 170, arms.rotation.z + (i ? 0 : Math.PI), i ? 120 : -120)),
    );
  };
};
Pacific.createPeloton = function (model) {
  const group = [
    {
      color: "#da4545",
      helmet: 0xf5ecde,
      frame: 0xe45538,
      skin: 0xd39a78,
      lens: 0x702f47,
      ponytail: 0x302020,
      build: 0.92,
      lean: -0.047,
      look: 0.42,
      arm: -1,
      wall: true,
    },
    {
      color: "#098f95",
      helmet: 0x172329,
      frame: 0x26b3b7,
      skin: 0x996144,
      lens: 0x104766,
      build: 1.06,
      lean: 0.035,
      look: 0.16,
      arm: 1,
    },
    {
      color: "#ed9729",
      helmet: 0x182131,
      frame: 0xeda449,
      skin: 0xb57755,
      lens: 0x383743,
      build: 1.01,
      lean: 0.008,
      look: 0.27,
      arm: 1,
    },
    {
      color: "#7860c9",
      helmet: 0xe7e4f1,
      frame: 0x9f8cdf,
      skin: 0xca876a,
      lens: 0x44265e,
      ponytail: 0x241d1f,
      build: 0.96,
      lean: -0.015,
      look: 0.06,
      arm: -1,
      wall: true,
    },
    {
      color: "#2d66ce",
      helmet: 0x232944,
      frame: 0x3073f5,
      skin: 0x9d6148,
      lens: 0x1c4767,
      build: 1.04,
      look: 0.21,
      arm: -1,
      wave: true,
    },
    {
      color: "#c73779",
      helmet: 0xfdf2ea,
      frame: 0xd52e6e,
      skin: 0xdeab8e,
      lens: 0x7b3739,
      build: 0.93,
      look: 0.08,
      arm: 1,
      ponytail: 0x251d1a,
    },
    {
      color: "#84ad32",
      helmet: 0xf9f5d3,
      frame: 0x97bd44,
      skin: 0xae7052,
      lens: 0x233f54,
      build: 1.01,
      look: 0.33,
      arm: -1,
    },
    {
      color: "#283046",
      helmet: 0xfd5227,
      frame: 0xebdfd7,
      skin: 0xc08465,
      lens: 0x7b263c,
      build: 1.05,
      look: 0.16,
      arm: 1,
      wave: true,
    },
  ];
  group[0].wave = group[3].wave = true;
  for (const team of group) {
    team.root = new T.Group();
    team.root.visible = false;
    model.bike.add(team.root);
    team.pose = model.attachRider(null, team);
  }
  // Screen-space lanes at full formation, with the depth of each row in mm.
  const wide = [
    [1050, 1420],
    [1030, 1960],
    [2040, 2630],
    [2080, 3100],
    [2730, 4770],
    [2770, 5210],
    [1490, 6150],
    [1510, 6880],
  ];
  const narrow = [
    [710, 1610],
    [749, 2450],
    [1310, 3660],
    [1310, 4500],
    [980, 6300],
    [965, 7400],
    [366, 5100],
    [377, 5920],
  ];
  const waiting = [
    [-2120, -3940, -0.06],
    [4670, -4260, 0.52],
    [2940, -3690, -0.62],
  ];
  const delays = [-0.018, 0.02, 0.039, -0.041, 0.05, -0.008, 0.028, -0.025];
  // Share the first three rigs between the steps and the riding formation.
  const stationary = new Set();
  const waitingFade = waiting.map((_, i) => Pacific.siteFade(group[i].root, true));
  function update(amount, crank, wheel, phase, compact, reduced, yaw, campus = 0, travel = 0, turn = 0) {
    group.forEach(({ root, pose }, i) => {
      const wait = waiting[i];
      const parked = campus > 0 && wait;
      root.visible = !!parked || amount > 0;
      if (!root.visible) return;
      if (parked) {
        waitingFade[i](campus);
        const u = wait[0] - Pacific.exitX;
        root.position.set(
          Pacific.exitX + travel + u * Math.cos(turn) + wait[1] * Math.sin(turn),
          0,
          wait[1] * Math.cos(turn) - u * Math.sin(turn),
        );
        root.rotation.y = wait[2] + turn;
        // A waiting pose is rigid. Reuse its skinned buffers as the camera moves.
        if (!stationary.has(root)) {
          pose(i * 1.35, 0, 0, 0, i === 0 ? 0.82 : 0.08);
          stationary.add(root);
        }
        return;
      }
      stationary.delete(root);
      waitingFade[i]?.(1);
      root.rotation.y = 0;
      const side = i % 2 ? 1 : -1;
      const [spacing, back] = (compact ? narrow : wide)[i];
      const lateral = (side * spacing + (compact ? 40 : 82)) * (1 + back / 4800);
      const movement = reduced ? 0 : Math.sin(0.135 * crank + i * 2.7) * 70;
      const c = Math.cos(yaw),
        s = Math.sin(yaw);
      const clearance = (1 - amount) ** 2 * (reduced ? 5600 : 2950) * (1 + back / 4800);
      root.position.set(
        c * (lateral + side * clearance) + s * back + movement,
        0,
        s * (lateral + side * clearance) - c * back,
      );
      const delay = delays[i];
      const cheer = reduced
        ? 0
        : Pacific.ease(0.58 + delay, 0.69 + delay, phase) - Pacific.ease(0.785 + delay, 0.87 + delay, phase);
      pose(crank + (i + 1) * 1.81, wheel, cheer);
    });
  }
  update.roots = group.map((team) => team.root);
  return update;
};
