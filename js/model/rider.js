// Cyclist coordinates use the same millimetres and axes as the frame.
Pacific.createRider = function (tools, joint, refresh, team) {
  const { V, rod, mat, put, grain, TAU } = tools;
  // The supporting riders stay farther from the camera and need fewer subdivisions.
  const ell = team ? (at, r, m) => tools.ell(at, r, m, 12) : tools.ell;
  const wire = team ? (points, r, m) => tools.wire(points, r, m, 8, 5) : tools.wire;
  const loft = team ? (rows, m, exp) => tools.loft(rows, m, exp, 3, 14) : tools.loft;
  const kit = Pacific.cyclingKit(tools, team);
  const cloth = mat(team?.color || 0xe7ebf6, 0.01, 0.79, grain(18, 8, 0.035)),
    seam = mat(0xbbc4d4, 0, 0.84),
    pants = mat(0x191b22, 0.01, 0.82, grain(10, 9, 0.045)),
    grip = mat(0x13151b, 0.035, 0.75),
    red = mat(0xb82233, 0.05, 0.54),
    skin = mat(team?.skin || 0xbc805f, 0.01, 0.78),
    black = mat(0x11141c, 0.12, 0.32),
    shell = mat(team?.helmet || 0xebeef1, 0.24, 0.29),
    trim = mat(0xc7cbd1, 0.42, 0.4),
    sole = mat(0x767269, 0.02, 0.74),
    laces = mat(0xac9470, 0.04, 0.76);
  const pivots = [],
    materials = new Set();
  // During the short dissolve, draw depth before colour to prevent the far
  // side of the helmet or a hidden arm from showing through the face.
  const silhouettes = [];
  const depthOnly = new T.MeshBasicMaterial({ colorWrite: false, transparent: true, depthWrite: true });
  function pivot(fn) {
    const g = joint(fn);
    pivots.push(g);
    if (team) return g;
    for (const mesh of [...g.children]) {
      materials.add(mesh.material);
      const mask = new T.Mesh(mesh.geometry, depthOnly);
      mask.renderOrder = 1;
      mesh.renderOrder = 2;
      mask.visible = false;
      g.add(mask);
      silhouettes.push(mask);
    }
    return g;
  }
  // A front-projected albedo follows the cheeks, chin, brow, eye sockets and nose.
  // The head is a three-dimensional surface, including the sides and back.
  function portraitMaterial() {
    const atlas = document.createElement("canvas");
    atlas.width = atlas.height = 768;
    const ctx = atlas.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#bb8164";
    ctx.fillRect(0, 0, 768, 768);
    const portrait = new T.CanvasTexture(atlas);
    portrait.colorSpace = T.SRGBColorSpace;
    const image = new Image();
    image.onload = () => {
      ctx.drawImage(image, 0, 0, 768, 768);
      portrait.needsUpdate = true;
      refresh();
    };
    image.src = Pacific.portrait;
    return mat(0xf7f4ef, 0.01, 0.85, { map: portrait });
  }
  const faceMat = team ? skin : portraitMaterial();
  function face() {
    // Vertical profile: height from eye level, half width, rearward centre, depth.
    const rows = [
      [-116, 1, -56, 2],
      [-112, 30, -52, 32],
      [-103, 46, -39, 51],
      [-87, 58, -22, 70],
      [-63, 66, -11, 83],
      [-41, 71, -3, 95],
      [-25, 75, 0, 98],
      [0, 76, 1, 98],
      [26, 78, 4, 103],
      [57, 75, 7, 98],
      [81, 63, 8, 84],
      [101, 39, 13, 51],
      [111, 1, 13, 1],
    ];
    const profile = new T.CatmullRomCurve3(rows.map(([y, w, c]) => V(y, w, c)));
    const depth = new T.CatmullRomCurve3(rows.map(([y, w, c, d]) => V(d, y, 0)));
    const pos = [],
      uv = [],
      idx = [],
      rings = team ? 22 : 62,
      sides = team ? 28 : 88;
    const bell = (x, y) => Math.exp(-x * x - y * y);
    for (let i = 0; i <= rings; i++) {
      const t = i / rings,
        { x: y, y: w, z: c } = profile.getPoint(t),
        d = depth.getPoint(t).x;
      for (let j = 0; j <= sides; j++) {
        const a = (j * TAU) / sides - Math.PI,
          b = Math.cos(a),
          z = w * Math.sin(a);
        const relief =
          15 * bell(z / 12, (y + 32) / 11) +
          10 * bell(z / 9, (y + 13) / 26) -
          5 * bell((Math.abs(z) - 31) / 18, y / 9) +
          4 * bell((Math.abs(z) - 31) / 21, (y - 16) / 10) +
          6 * bell((Math.abs(z) - 40) / 24, (y + 30) / 22) +
          5 * bell(z / 29, (y + 66) / 11);
        pos.push(c - d * b - (b > 0 ? relief : 0), y, z);
        uv.push(0.503 + z / 257, 0.535 + y / 254);
        const k = i * (sides + 1) + j;
        if (i < rings && j < sides) idx.push(k, k + 1, k + sides + 1, k + 1, k + sides + 2, k + sides + 1);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    put(geo, faceMat);
  }
  const head = pivot(() => {
    face();
    if (team) {
      const lens = mat(team.lens, 0.5, 0.21);
      for (const s of [-1, 1]) {
        wire(
          [
            [-111, 11, 0],
            [-104, 16, 44 * s],
            [-63, 14, 78 * s],
            [15, 6, 81 * s],
          ],
          5.5,
          black,
        );
        wire(
          [
            [-104, -1, s * 15],
            [-98, -5, s * 39],
            [-69, 0, s * 64],
          ],
          19,
          lens,
        );
      }
      wire(
        [
          [-89, -60, -31],
          [-97, -65, 0],
          [-89, -60, 31],
        ],
        3.6,
        mat(0x793e34),
      );
      if (team.ponytail) {
        const hair = mat(team.ponytail, 0, 0.65);
        ell([82, -29, 0], [45, 35, 59], hair);
        loft(
          [
            [93, -42, 0, 25, 24],
            [142, -63, 3, 36, 31],
            [216, -80, 40, 37, 33],
            [298, -119, 72, 26, 28],
            [370, -121, 95, 5, 6],
          ],
          hair,
        );
        ell([123, -56, 2], [16, 37, 34], red);
      }
    }
    // Hair, temples, ears and the occipital edge under the helmet.
    ell([55, 21, 0], [65, 90, 83], grip);
    ell([4, 66, 0], [108, 55, 90], grip);
    for (const s of [-1, 1]) {
      ell([21, 26, 70 * s], [62, 48, 15], grip);
      ell([0, -24, 76 * s], [15, 26, 10], skin);
      ell([0, -22, 84 * s], [8, 16, 3], mat(0x99583e, 0, 0.85));
      // Straps form a Y below each ear.
      wire(
        [
          [-55, 38, 76 * s],
          [-29, -6, 82 * s],
          [-9, -64, 71 * s],
          [-24, -95, 51 * s],
          [-38, -113, 22 * s],
        ],
        5.4,
        grip,
        24,
      );
      wire(
        [
          [83, 17, 70 * s],
          [48, -20, 80 * s],
          [-9, -64, 71 * s],
        ],
        5.1,
        grip,
      );
      ell([-11, -64, 72 * s], [10, 10, 5], black);
    }
    wire(
      [
        [-18, -97, -55],
        [-44, -116, 0],
        [-18, -97, 55],
      ],
      10.5,
      red,
    );
    // A vented hard shell over a recessed black liner. Air slots taper towards
    // the brow and tail, with bevels down to the darker foam.
    ell([7, 66, 0], [130, 64, 99], grip, 42);
    const helmet = new T.BufferGeometry(),
      pos = [],
      uv = [],
      idx = [];
    const steps = team ? 19 : 54;
    const slots = [-1.14, -0.66, -0.24, 0.24, 0.66, 1.14];
    const arc = [-1.79, ...slots, 1.79];
    const bevel = [-1, 0, 0.06, 0.21, 0.5, 0.79, 0.94, 1, 2];
    for (let b = 0; b < arc.length - 1; b++) {
      const x0 = pos.length / 3;
      for (let i = 0; i <= steps; i++) {
        const u = -1 + (2 * i) / steps,
          section = Math.sqrt(Math.max(0, 1 - u * u));
        const gap = (a) => {
          const front = Math.abs(a) < 0.5 ? -0.94 : -0.83;
          const progress = (u - front) / (0.82 - front);
          return progress > 0 && progress < 1 ? 0.101 * Math.sin(progress * Math.PI) ** 0.4 : 0;
        };
        const l = arc[b] + (b === 0 ? 0 : gap(arc[b]));
        const r = arc[b + 1] - (b === arc.length - 2 ? 0 : gap(arc[b + 1]));
        for (let j = 0; j < bevel.length; j++) {
          const a = l + (r - l) * Math.min(1, Math.max(0, bevel[j]));
          const edge = Math.min(j, bevel.length - 1 - j);
          const depth = edge === 0 ? 0.75 : edge === 1 ? 0.968 : 1;
          pos.push(
            11 + 142 * u,
            64 - 14 * u + section * depth * 79 * Math.cos(a),
            section * depth * 111 * Math.sin(a),
          );
          uv.push(i / steps, (a + 1.79) / 3.58);
          const k = x0 + i * bevel.length + j;
          if (i < steps && j < bevel.length - 1)
            idx.push(k, k + 1, k + bevel.length, k + 1, k + bevel.length + 1, k + bevel.length);
        }
      }
    }
    helmet.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    helmet.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    helmet.setIndex(idx);
    helmet.computeVertexNormals();
    put(helmet, shell);
    for (const s of [-1, 1]) {
      loft(
        [
          [-105, 58, 61 * s, 9, 9],
          [-55, 51, 93 * s, 14, 9],
          [15, 38, 99 * s, 16, 10],
          [90, 29, 79 * s, 16, 11],
          [134, 28, 37 * s, 9, 9],
        ],
        black,
        0.68,
        5,
        20,
      );
      wire(
        [
          [-113, 51, 61 * s],
          [-65, 47, 97 * s],
          [8, 38, 109 * s],
          [82, 31, 91 * s],
          [117, 28, 67 * s],
        ],
        3.2,
        trim,
      );
      wire(
        [
          [56, 52, 102 * s],
          [84, 55, 95 * s],
          [109, 52, 80 * s],
        ],
        4,
        mat(0xe8ab42, 0.37, 0.35),
      );
      ell([109, 28, 71 * s], [19, 5, 4], red);
    }
    if (!team) {
      // The lead rider's blue sports glasses sit in the front vents, above the eyes.
      const lens = mat(0x1364c3, 0.51, 0.15);
      const highlight = mat(0x8bdef7, 0.37, 0.18);
      for (const s of [-1, 1]) {
        loft(
          [
            [-142, 84, 3 * s, 12, 3],
            [-141, 84, 23 * s, 20, 4],
            [-134, 86, 50 * s, 19, 4],
            [-124, 89, 67 * s, 9, 3],
          ],
          lens,
          0.79,
          5,
          18,
        );
        wire(
          [
            [-144, 66, 5 * s],
            [-144, 64, 31 * s],
            [-138, 68, 52 * s],
            [-121, 80, 72 * s],
            [-79, 109, 81 * s],
          ],
          4,
          black,
        );
        wire(
          [
            [-147, 92, 9 * s],
            [-143, 99, 34 * s],
            [-133, 98, 56 * s],
          ],
          1.8,
          highlight,
        );
      }
    }
    ell([-103, 58, 0], [53, 7, 89], black, 36);
    wire(
      [
        [-116, 55, -73],
        [-148, 56, -32],
        [-155, 56, 0],
        [-148, 56, 32],
        [-116, 55, 73],
      ],
      2.3,
      trim,
    );
    for (let i = 0; i < 8; i++) {
      const z = i * 10 - 43;
      wire(
        [
          [-88, 54, z + 9],
          [-99, 43, z],
          [-97, 32 + (i % 3) * 4, z - 7],
        ],
        3.4,
        grip,
        8,
      );
    }
  });
  const torso = pivot(() => {
    // The seated pelvis is supported by the broad rear of the saddle.
    loft(
      [
        [305, 964, 0, 14, 74],
        [291, 987, 0, 92, 121],
        [264, 1041, 0, 115, 148],
        [220, 1116, 0, 109, 136],
        [195, 1156, 0, 91, 123],
      ],
      pants,
      0.88,
      5,
      36,
    );
    loft(
      [
        [219, 1090, 0, 108, 133],
        [208, 1117, 0, 116, 143],
        [200, 1135, 0, 111, 137],
        [182, 1155, 0, 115, 139],
        [170, 1173, 0, 109, 135],
        [137, 1214, 0, 104, 133],
        [83, 1279, 0, 113, 143],
        [21, 1350, 0, 124, 158],
        [-26, 1406, 0, 119, 182],
        [-67, 1443, 0, 94, 185],
        [-95, 1473, 0, 65, 129],
        [-110, 1482, 0, 50, 70],
      ],
      kit.jersey,
      0.91,
      5,
      56,
    );
    // Collar and tapered neck.
    loft(
      [
        [-96, 1457, 0, 57, 59],
        [-125, 1498, 0, 60, 59],
        [-153, 1549, 0, 60, 61],
        [-168, 1579, 0, 58, 61],
      ],
      skin,
      0.97,
      5,
      24,
    );
    rod([-83, 1443, 0], [-121, 1494, 0], 82, cloth, 66, 40);
    rod([-120, 1493, 0], [-122, 1496, 0], 67, seam, 67, 40);
    // Chest mark on the front of the white jersey.
    wire(
      [
        [-149, 1391, 24],
        [-152, 1395, -20],
        [-138, 1376, -22],
        [-124, 1358, 0],
        [-137, 1374, 20],
        [-137, 1374, 0],
      ],
      4,
      grip,
      22,
    );
    for (const s of [-1, 1]) {
      wire(
        [
          [-90, 1487, 84 * s],
          [-74, 1495, 143 * s],
          [-60, 1484, 181 * s],
        ],
        3.4,
        pants,
        16,
      );
      wire(
        [
          [220, 1101, 134 * s],
          [160, 1179, 134 * s],
          [64, 1291, 148 * s],
          [0, 1361, 161 * s],
        ],
        1.5,
        seam,
      );
    }
  });
  const down = V(0, -1, 0);
  function align(part, from, to, length) {
    part.position.copy(from);
    const d = to.clone().sub(from);
    part.scale.y = d.length() / length;
    part.quaternion.setFromUnitVectors(down, d.normalize());
  }
  // Intersect two circles in the limb plane to keep each joint length fixed.
  function bend(start, end, upper, lower, sign, z) {
    const x = end.x - start.x,
      y = end.y - start.y,
      d = Math.hypot(x, y);
    const a = upper ** 2 - (start.z - z) ** 2,
      b = lower ** 2 - (end.z - z) ** 2;
    const along = (d * d + a - b) / (2 * d),
      across = sign * Math.sqrt(Math.max(0, a - along ** 2));
    return V(start.x + (x * along - y * across) / d, start.y + (y * along + x * across) / d, z);
  }
  const legs = [];
  for (const s of [-1, 1]) {
    const thigh = pivot(() => {
      ell([0, -33, 0], [100, 110, 83], pants);
      loft(
        [
          [0, 0, 0, 100, 84],
          [-5, -85, 0, 103, 88],
          [-11, -154, 0, 96, 85],
          [-5, -231, 0, 82, 76],
          [0, -292, 0, 75, 72],
          [0, -316, 0, 78, 73],
          [0, -344, 0, 74, 70],
        ],
        pants,
        0.9,
        4,
        26,
      );
      wire(
        [
          [14, -62, s * 85],
          [8, -147, s * 85],
          [7, -224, s * 76],
          [8, -338, s * 69],
        ],
        2,
        grip,
      );
      wire(
        [
          [-18, -232, s * 76],
          [9, -236, s * 76],
          [0, -250, s * 75],
          [-23, -239, s * 75],
          [-8, -239, s * 76],
        ],
        2.8,
        cloth,
        16,
      );
    });
    const leg = kit.flexible(pivot, false);
    const foot = pivot(() => {
      loft(
        [
          [-92, 34, 0, 6, 10],
          [-75, 26, 0, 13, 38],
          [-25, 22, 0, 11, 51],
          [32, 21, 0, 10, 47],
          [84, 25, 0, 11, 40],
          [141, 26, 0, 14, 40],
          [167, 31, 0, 8, 31],
        ],
        sole,
        0.53,
        4,
        26,
      );
      loft(
        [
          [-88, 40, 0, 6, 12],
          [-64, 44, 0, 18, 42],
          [-19, 50, 0, 25, 51],
          [31, 59, 0, 32, 46],
          [76, 76, 0, 43, 41],
          [113, 68, 0, 38, 42],
          [155, 62, 0, 30, 38],
          [166, 56, 0, 16, 27],
        ],
        grip,
        0.76,
        4,
        26,
      );
      for (let i = 0; i < 5; i++) {
        const x = 2 + i * 14,
          y = 84 + i * 8.6;
        wire(
          [
            [x, y - 12, 39],
            [x + 4, y + 3, 0],
            [x + 9, y - 9, -39],
          ],
          2.4,
          laces,
          8,
          6,
        );
      }
      wire(
        [
          [20, 51, 46 * s],
          [73, 48, 42 * s],
          [122, 62, 41 * s],
        ],
        2.1,
        sole,
      );
    });
    const sleeve = kit.flexible(pivot, true);
    const hand = pivot(() => {
      ell([-339, 959, s * 304], [49, 30, 47], grip);
      ell([-367, 951, 304 * s], [31, 24, 47], pants);
      ell([-347, 931, 304 * s], [27, 26, 40], grip, 16);
      // Reflective grip dots across the knuckles.
      if (!team)
        for (let i = -3; i <= 3; i++)
          for (let j = -2; j <= 2; j++) {
            const x = i * 8,
              z = j * 12;
            ell(
              [-350 + x, 958 + 30 * Math.sqrt(1 - ((x - 11) / 49) ** 2 - (z / 47) ** 2), 304 * s + z],
              [2.4, 1.9, 2.4],
              trim,
              8,
            );
          }
      for (let i = 0; i < 4; i++) {
        const z = s * (274 + i * 20),
          x = -360 + i * 3;
        wire(
          [
            [x, 954, z],
            [x - 22, 941, z],
            [x - 24, 921, z],
            [x - 10, 907, z],
          ],
          10,
          grip,
          12,
          9,
        );
        ell([x - 8, 908, z], [12, 9, 9], skin, 12);
        if (!team) for (let j = 0; j < 3; j++) ell([x - 24, 947 - j * 6, z], [2.2, 2.2, 2.2], trim, 8);
      }
      wire(
        [
          [-333, 952, s * 275],
          [-337, 930, s * 264],
          [-359, 913, s * 264],
        ],
        12,
        grip,
      );
    });
    legs.push({ s, thigh, leg, foot, sleeve, hand, gripPoint: V(-320, 976, 303 * s) });
  }
  // Solve the mounting knee in 3D as the foot steps across the top tube.
  // A fixed bend plane would reverse the knee near the apex of this arc.
  function mountingKnee(hip, ankle, side) {
    const axis = ankle.clone().sub(hip);
    const length = Math.max(1, axis.length());
    axis.normalize();
    const along = (length * length + 443 ** 2 - 431 ** 2) / (2 * length);
    const pole = V(-1, 0.36, side * 0.43);
    pole.addScaledVector(axis, -pole.dot(axis)).normalize();
    return hip
      .clone()
      .addScaledVector(axis, along)
      .addScaledVector(pole, Math.sqrt(Math.max(0, 443 ** 2 - along ** 2)));
  }
  let lastOpacity = 0;
  function pose(opacity, crank, look, cheer = 0, mount = 1, check = 0) {
    if (opacity !== lastOpacity) {
      for (const node of pivots) node.visible = opacity > 0;
      for (const mask of silhouettes) mask.visible = opacity > 0 && opacity < 1;
      for (const m of materials) {
        if (m.transparent !== opacity < 1) {
          m.transparent = opacity < 1;
          m.needsUpdate = true;
        }
        m.opacity = opacity;
      }
      lastOpacity = opacity;
    }
    if (!opacity) return;
    const { mix, ease } = Pacific;
    const planted = 1 - mount;
    const weight = ease(0.26, 1, mount);
    const shift = Math.sin(crank) * 9 * mount,
      bob = Math.cos(crank * 2) * 4 * mount;
    const liftHip = Math.sin(Math.PI * mount);
    const build = team?.build || 1;
    // Pivot at the hips: inspect the controls, stand upright to look up, then
    // transfer weight from the far shoe to the saddle and both pedals.
    torso.rotation.set(
      0.021 * Math.sin(crank) * mount + 0.115 * planted,
      -0.032 * Math.sin(crank) * mount + 0.16 * planted,
      mix(-0.54 + 0.327 * check, 0.103 + (team?.lean || 0) - 0.105 * cheer + 0.014 * Math.cos(crank * 2), mount) -
        0.175 * liftHip,
    );
    torso.scale.set(1, build, build);
    head.scale.setScalar(0.5 + 0.5 * build);
    const anchor = V(274, 1040 * build, 0);
    torso.position
      .set(mix(38, 274, weight), mix(982, 1040 + bob, weight) + 48 * liftHip, mix(-332, shift, weight))
      .sub(anchor.applyQuaternion(torso.quaternion));
    const bodyPoint = (x, y, z) =>
      V(x, y * build, z * build)
        .applyQuaternion(torso.quaternion)
        .add(torso.position);
    head.position.copy(bodyPoint(-192, 1593, 0));
    head.rotation.set(
      0.021 * Math.sin(crank),
      look + 0.025 * Math.sin(crank),
      mix(-0.09 + 0.69 * check, 0.065 + 0.025 * Math.cos(2 * crank), mount),
    );
    for (const { s, foot, thigh, leg, sleeve, hand, gripPoint } of legs) {
      const a = crank + 3.62 + (s < 0 ? Math.PI : 0);
      // The metatarsal sits above the axle. Heel pitch changes through the stroke.
      foot.position.set(100 + 170 * Math.cos(a), 310 + 170 * Math.sin(a), s * 120);
      foot.rotation.z = 0.035 - 0.082 * Math.sin(a) - 0.03 * Math.cos(a);
      if (planted) {
        // The near foot clears the frame first. The far shoe pushes off last.
        const cross = ease(0.26, 0.73, mount);
        const over = ease(0, 0.345, mount) - ease(0.635, 1, mount);
        const push = ease(0.55, 1, mount);
        if (s > 0) {
          foot.position.set(
            mix(mix(-172, foot.position.x, mount), -26, over),
            mix(mix(12, foot.position.y, mount), 806, over),
            mix(-209, foot.position.z, cross),
          );
          foot.rotation.z = mix(0, foot.rotation.z, mount) + 0.12 * over;
        } else {
          foot.position.lerp(V(16, 12, -465), 1 - push);
          foot.rotation.z = foot.rotation.z * push + 0.3 * Math.sin(Math.PI * push);
        }
      }
      const ankle = V(103, 90, 0).applyQuaternion(foot.quaternion).add(foot.position);
      const hip = bodyPoint(274, 1040, s * 86);
      const knee = bend(hip, ankle, 443, 431, -1, 133 * s);
      if (planted) knee.lerp(mountingKnee(hip, ankle, s), 1 - ease(0.77, 1, mount));
      align(thigh, hip, knee, 443);
      leg(hip, knee, ankle);
      const shoulder = bodyPoint(-61, 1428, s * 166);
      const lift = s === (team?.arm || 1) ? cheer : 0;
      const wrist = gripPoint.clone();
      if (s > 0 && planted) wrist.lerp(V(-363, 968, 38), 1 - ease(0.24, 1, mount));
      // Follow the shoulder laterally while the rider is still beside the bike.
      const elbowZ = mix(shoulder.z * 0.64 + wrist.z * 0.36 + s * 58, s * 264, mount);
      let elbow = bend(shoulder, wrist, 286, 273, 1, elbowZ);
      if (lift > 0) {
        // Swing the fist out past the helmet. Solve the elbow on the intersection
        // of two spheres, using the outside of the body as its preferred direction.
        const arc = Math.sin(Math.PI * lift);
        const reach = s === -1 ? V(-153, 485, -131) : team ? V(47, 464, 171) : V(68, 478, 203);
        if (team?.wave) {
          reach.z += s * 104 * Math.sin(crank * 0.91);
          reach.y -= 58;
          reach.x -= 54 * Math.cos(crank * 0.91);
        }
        wrist.lerp(shoulder.clone().add(reach), lift);
        wrist.x -= 235 * arc;
        wrist.z += s * 168 * arc;
        const axis = wrist.clone().sub(shoulder),
          d = axis.length();
        axis.normalize();
        const offset = (d * d + 286 ** 2 - 273 ** 2) / (2 * d);
        const normal = V(1, -0.3, 0.73 * s);
        normal.addScaledVector(axis, -normal.dot(axis)).normalize();
        const target = shoulder
          .clone()
          .addScaledVector(axis, offset)
          .addScaledVector(normal, Math.sqrt(Math.max(0, 286 ** 2 - offset ** 2)));
        elbow.lerp(target, Pacific.ease(0, 0.2, lift));
      }
      hand.rotation.z = -2.57 * lift + (team?.wave ? 0.34 * lift * Math.sin(crank * 0.91) : 0);
      hand.position.copy(wrist).sub(gripPoint.clone().applyQuaternion(hand.quaternion));
      sleeve(shoulder, elbow, wrist);
    }
  }
  return pose;
};
