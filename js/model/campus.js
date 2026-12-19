// During the studio dissolve, fill the depth buffer with the nearest surfaces
// first. Windows, trees and wheels must not show through the walls or jerseys.
Pacific.siteFade = function (root, isolate = false) {
  const depth = new T.MeshBasicMaterial({ transparent: true, colorWrite: false, depthWrite: true });
  const masks = [],
    finishes = new Map(),
    nodes = [];
  root.traverse((node) => {
    if (node.isMesh) nodes.push(node);
  });
  for (const node of nodes) {
    const original = node.material;
    if (!finishes.has(original)) finishes.set(original, isolate ? original.clone() : original);
    node.material = finishes.get(original);
    const mask = new T.Mesh(node.geometry, depth);
    node.add(mask);
    mask.frustumCulled = node.frustumCulled;
    mask.visible = false;
    mask.renderOrder = -2;
    masks.push(mask);
    node.renderOrder = -1;
  }
  let last = 1;
  return (alpha) => {
    if (last === alpha) return;
    const fade = alpha < 1;
    if (fade !== last < 1) for (const mask of masks) mask.visible = fade;
    for (const m of finishes.values()) {
      m.opacity = alpha;
      if (m.transparent !== fade) {
        m.transparent = fade;
        m.needsUpdate = true;
      }
    }
    last = alpha;
  };
};

// FEB UNIKU. All distances are millimetres, in the bicycle's moving reference frame.
// The facade, trees, lettering and parked bikes are built once, then batched by finish.
Pacific.createCampus = function (model, surface, ground) {
  const site = new T.Group();
  site.name = "FEB UNIKU";
  site.visible = false;
  model.bike.add(site);
  const V = (...v) => new T.Vector3(...v);
  const batches = new Map();
  const pi = Math.PI;
  let seed = 10291;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function paint(color, map = null, extra = {}) {
    return new T.MeshStandardMaterial({ color, map, roughness: 0.89, ...extra });
  }
  const white = paint(0xebe8dc),
    plaster = paint(0xc7c9c4),
    concrete = paint(0xa29f95),
    lintel = paint(0x575962),
    sill = paint(0x373940),
    trim = paint(0xffe4ac),
    black = paint(0x1d2428),
    steel = paint(0x9cacae, null, { metalness: 0.52, roughness: 0.41 }),
    gold = paint(0xffbe0c, null, { emissive: 0xb36300, emissiveIntensity: 0.93, roughness: 0.38 }),
    bronze = paint(0x77431a);
  const vertexUp = V(0, 1, 0);
  let setback = 0;
  function add(g, m) {
    if (setback) g.translate(0, 0, -setback);
    if (!batches.has(m)) batches.set(m, []);
    batches.get(m).push(g);
  }
  function box(m, x, y, z, w, h, d, angle = 0, yaw = 0) {
    const g = new T.CylinderGeometry(1, 1, 1, 4);
    g.rotateY(pi / 4).scale(w / Math.SQRT2, h, d / Math.SQRT2);
    if (angle) g.rotateZ(angle);
    if (yaw) g.rotateY(yaw);
    add(g.translate(x, y, z), m);
  }
  function rod(m, a, b, r, r2 = r, n = 7) {
    const v = V(...b).sub(V(...a));
    const g = new T.CylinderGeometry(r2, r, v.length(), n);
    g.applyQuaternion(new T.Object3D().quaternion.setFromUnitVectors(vertexUp, v.normalize()));
    add(
      g.translate(
        ...V(...a)
          .lerp(V(...b), 0.5)
          .toArray(),
      ),
      m,
    );
  }
  function plane(m, x, y, z, w, h, rx = 0, ry = 0, nx = 1, ny = 1) {
    const g = new T.PlaneGeometry(w, h, nx, ny);
    g.rotateX(rx).rotateY(ry);
    add(g.translate(x, y, z), m);
  }
  function grain(c, w, h, count) {
    for (let i = 0; i < count; i++) {
      c.fillStyle = random() > 0.45 ? "#070d1914" : "#fff9d31a";
      c.fillRect(random() * w, random() * h, random() * 3 + 0.4, random() * 2 + 0.25);
    }
  }
  // A worn, painted multi-sport court. Break the paint into a textured apron
  // at the far touchline, ending flush with the asphalt underneath.
  const court = surface(2048, 1536, (c, w, h) => {
    c.fillStyle = "#42796d";
    c.fillRect(0, 0, w, h);
    c.save();
    c.scale(w / 20800, h / 15600);
    c.translate(6800, 9600);
    c.fillStyle = "#356ac2";
    c.fillRect(-5430, -5000, 18800, 10400);
    c.lineWidth = 46;
    c.strokeStyle = "#e6e5d4";
    c.strokeRect(-4780, -3840, 17400, 8250);
    const circle = (x, z, r, fill) => {
      c.beginPath();
      c.arc(x, z, r, 0, pi * 2);
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      c.stroke();
    };
    circle(-1160, 590, 1610, "#b85f51");
    c.beginPath();
    c.moveTo(-1160, -3840);
    c.lineTo(-1160, 4410);
    c.moveTo(2450, -3840);
    c.lineTo(2450, 4410);
    c.moveTo(-4780, 3210);
    c.lineTo(12540, 3210);
    c.moveTo(-4780, -2760);
    c.lineTo(12540, -2760);
    c.stroke();
    c.fillStyle = "#beb6a3";
    c.fillRect(-6800, -2340, 1370, 6730);
    c.fillStyle = "#6b747a";
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 16; j++) c.fillRect(-6790 + i * 168, -2330 + j * 420, 158, 410);
    // Cast shade at the retaining wall, planters and stair risers.
    const shade = c.createLinearGradient(0, -6800, 0, -4740);
    shade.addColorStop(0, "#0a1721be");
    shade.addColorStop(1, "#151a2400");
    c.fillStyle = shade;
    c.fillRect(-6800, -8900, 20800, 4160);
    for (let i = 0; i < 85; i++) {
      c.fillStyle = i % 2 ? "#151a2712" : "#c3dcff11";
      c.beginPath();
      c.ellipse(
        random() * 18200 - 5600,
        random() * 10200 - 5100,
        random() * 275 + 22,
        random() * 53 + 5,
        random() * 0.35,
        0,
        2 * pi,
      );
      c.fill();
    }
    const setDown = (x, z, w, h, alpha) => {
      c.save();
      c.translate(x, z);
      c.scale(w, h);
      const shadow = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      shadow.addColorStop(0, "rgba(7,20,29," + alpha + ")");
      shadow.addColorStop(1, "#16253800");
      c.fillStyle = shadow;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    };
    for (const x of [-4580, -3130, -1300, 3560, 5160, 6550, 8020, 9240]) setDown(x, -5320, 1450, 462, 0.6);
    for (const x of [-3620, 5680]) setDown(x, -6050, 3600, 3140, 0.39);
    setDown(-6030, -2590, 1230, 1150, 0.84);
    setDown(680, -6530, 13700, 1620, 0.62);
    c.restore();
    grain(c, w, h, 128000);
  });
  const courtMat = paint(0xbac6ea, court, { roughness: 0.97 });
  plane(courtMat, 3600, 0.8, -1800, 20800, 15600, -pi / 2, 0, 64, 48);
  // Close-packed, irregular stone joints with bevel highlights.
  const stoneMap = surface(1024, 256, (c, w, h) => {
    c.fillStyle = "#d4c7b7";
    c.fillRect(0, 0, w, h);
    const point = () => random() * 0.46 - 0.23;
    const rows = Array.from({ length: 7 }, (_, j) =>
      Array.from({ length: 22 }, (_, i) => [(i - 0.7 + (j % 2) * 0.47 + point()) * 53, (j - 0.5 + point()) * 51]),
    );
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 21; i++) {
        const a = rows[j],
          b = rows[j + 1];
        const pts = [a[i], a[i + 1], b[i + 1], b[i]];
        c.beginPath();
        for (let n = 0; n < 4; n++) {
          const [x, y] = pts[n],
            [u, v] = pts[(n + 1) % 4];
          c.lineTo(x * 0.85 + u * 0.15, y * 0.85 + v * 0.15);
          c.lineTo(x * 0.18 + u * 0.82, y * 0.18 + v * 0.82);
        }
        c.closePath();
        c.fillStyle = "hsl(" + (24 + random() * 20) + " 10% " + (52 + random() * 18) + "%)";
        c.fill();
        c.lineWidth = 1.6;
        c.strokeStyle = "#8275668c";
        c.stroke();
      }
    grain(c, w, h, 35000);
  });
  const stone = paint(0xe4dcd0, stoneMap);
  const tiles = surface(1024, 256, (c, w, h) => {
    c.fillStyle = "#452f29";
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 10; j++)
      for (let i = 0; i < 44; i++) {
        const x = i * 24,
          y = j * 25;
        const g = c.createLinearGradient(x, y, x + 23, y);
        g.addColorStop(0, "#483431");
        g.addColorStop(0.42, "#9f7360");
        g.addColorStop(1, "#392c2b");
        c.fillStyle = g;
        c.fillRect(x, y, 24, 23);
        c.fillStyle = random() < 0.5 ? "#140e1d2a" : "#ffbf820d";
        c.fillRect(x, y, 24, 23);
        c.fillStyle = "#f5bf9e72";
        c.fillRect(x + 6, y + 21, 9, 1);
      }
    grain(c, w, h, 12500);
  });
  const roof = paint(0xb8a39d, tiles);
  const glass = surface(256, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 38, h);
    g.addColorStop(0, "#152029");
    g.addColorStop(0.7, "#62767f");
    g.addColorStop(1, "#1a313b");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 60; j++) {
      c.fillStyle = "#8197941c";
      c.fillRect(random() * w, random() * h, 2, 120);
    }
    c.fillStyle = "#111c22bb";
    c.fillRect(0, 0, w, 31);
    c.fillStyle = "#c4d2d917";
    c.beginPath();
    c.moveTo(0, h);
    c.lineTo(250, 0);
    c.lineTo(0, 0);
    c.fill();
  });
  const windows = paint(0xc7dde5, glass, { roughness: 0.35 });
  function sign(text, x, y, z, w, h, ink, background, yaw = 0) {
    const map = surface(1024, 100, (c) => {
      c.fillStyle = background;
      c.fillRect(0, 0, 1024, 100);
      c.font = "bold 83px Arial";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = ink;
      c.fillText(text, 512, 54, 970);
    });
    plane(new T.MeshBasicMaterial({ map, toneMapped: false }), x, y, z, w, h, 0, yaw);
  }
  const center = 1080;
  setback = 2100;
  // The upper edge of a hipped roof recedes on both ends.
  function roofPanel(x, y, z, width, height, run, hip) {
    const g = new T.PlaneGeometry(width, Math.hypot(height, run), 24, 8);
    const v = g.attributes.position;
    for (let i = 0; i < v.count; i++) {
      const t = g.attributes.uv.getY(i);
      v.setX(i, v.getX(i) * (1 - hip * t));
    }
    g.rotateX(-Math.atan2(run, height)).translate(x, y, z);
    add(g, roof);
    for (const side of [-1, 1]) {
      rod(
        bronze,
        [x + (side * width) / 2, y - height / 2, z + run / 2],
        [x + (side * width * (1 - hip)) / 2, y + height / 2, z - run / 2],
        62,
      );
    }
    rod(
      bronze,
      [x - (width * (1 - hip)) / 2, y + height / 2, z - run / 2],
      [x + (width * (1 - hip)) / 2, y + height / 2, z - run / 2],
      68,
    );
  }
  // Two recessed gallery floors, window mullions and hip roof.
  box(plaster, center, 3610, -13200, 24700, 5570, 3070);
  for (let bay = -5; bay <= 5; bay++) {
    const x = center + bay * 2180;
    for (let floor = 0; floor < 2; floor++) {
      const y = 2300 + floor * 2640;
      if (Math.abs(bay) <= 1) continue;
      box(sill, x, y, -11630, 1720, 1640, 125);
      plane(windows, x, y, -11559, 1550, 1480);
      for (let side of [-1, 1]) box(lintel, x + side * 412, y, -11528, 52, 1480, 63);
      box(sill, x, y + 374, -11533, 1610, 62, 66);
      box(white, x, y - 842, -11489, 1830, 77, 263);
      box(plaster, x + 919, y, -11455, 196, 2540, 540);
    }
    box(white, x, 3680, -11480, 2190, 176, 620);
    box(lintel, x, 3542, -11513, 2190, 99, 380);
    box(sill, x, 6180, -11300, 2200, 315, 960);
    plane(roof, x, 7120, -11841, 2185, 2910, -0.91, 0, 8, 4);
    box(bronze, x, 6204, -10700, 2190, 100, 190);
    if (Math.abs(bay) > 1) {
      for (let a = 0; a < 8; a++) {
        const t = a / 8;
        const y = (k) => 3170 + 365 * Math.sin(pi * k);
        rod(white, [x - 1050 + 2100 * t, y(t), -9420], [x - 1050 + 2100 * (t + 0.125), y(t + 0.125), -9420], 46);
      }
      rod(plaster, [x + 1050, 1250, -9420], [x + 1050, 3180, -9420], 54);
    }
  }
  box(white, center, 3890, -10950, 6420, 5580, 1820);
  box(sill, center, 6450, -9900, 6860, 230, 860);
  roofPanel(center, 7560, -10300, 7370, 2100, 2310, 0.54);
  box(lintel, center, 6520, -9310, 7160, 158, 265);
  box(white, center, 6380, -9440, 6990, 119, 346);
  box(lintel, center, 2250, -9970, 5820, 2570, 224);
  for (let j = -2; j <= 2; j++) {
    box(black, center + j * 914, 2225, -9800, 800, 2220, 130);
    plane(windows, center + j * 914, 2225, -9730, 710, 2070);
    box(steel, center + j * 914, 2010, -9650, 17, 402, 40);
  }
  box(black, center, 3440, -9520, 2550, 222, 130);
  sign("FEB UNIKU    •    Selamat Datang", center, 3440, -9448, 2450, 168, "#ff4232", "#291721");
  for (const side of [-1, 1]) {
    const x = center + side * 2350;
    box(sill, x, 5210, -9930, 888, 1790, 279);
    plane(windows, x, 5210, -9778, 704, 1580);
    box(sill, x, 5510, -9750, 760, 61, 70);
    for (let k = 0; k < 2; k++) {
      const cx = x + side * k * 319;
      box(lintel, cx, 2570, -8700, 260, 2970, 400);
      for (let j = 0; j < 7; j++) box(plaster, cx, 1480 + j * 370, -8700, 274, 26, 408);
    }
    const wx = center + side * 6860;
    box(concrete, wx, 595, -8040, 9330, 1190, 2730);
    for (let i = -1; i <= 1; i++) plane(stone, wx + i * 3110, 591, -6670, 3110, 1178);
    box(white, wx, 1200, -8030, 9340, 82, 2870);
  }
  for (let i = 0; i < 9; i++) {
    box(concrete, center, 65 + i * 131, -5510 - i * 309, 4410, 135, 2260);
    box(plaster, center, 123 + i * 131, -4400 - i * 309, 4415, 31, 107);
    box(lintel, center, 101 + i * 131, -4410 - i * 309, 4415, 12, 88);
  }
  box(concrete, center, 564, -9540, 4450, 1180, 4090);
  box(white, center, 3920, -8890, 6140, 648, 1600);
  box(lintel, center, 3840, -8075, 5340, 410, 68);
  for (let i = -4; i <= 4; i++) {
    box(trim, center + i * 567, 3840, -8025, 310, 310, 82);
    box(concrete, center + i * 567, 3840, -7977, 122, 122, 36, pi / 4);
  }
  sign("UNIVERSITAS KUNINGAN", center, 4141, -8070, 3340, 201, "#50463d", "#e4dfd4");
  // Fabricated channel letters. Each stroke has a gold face and deeper bronze return.
  // Outlines are local coordinates on a 6 x 10 grid, so they need no external font.
  const alphabet = {
    F: "0,0 0,10 6,10|0,5 5,5",
    A: "0,0 3,10 6,0|1,3 5,3",
    K: "0,0 0,10|0,4 6,10|2,6 6,0",
    U: "0,10 0,2 1,0.5 3,0 5,0.5 6,2 6,10",
    L: "0,10 0,0 6,0",
    T: "0,10 6,10|3,10 3,0",
    S: "6,9 4.5,10 1.8,10 0,8.5 0,6.6 1.6,5.5 4.7,4.5 6,3.3 6,1.5 4.4,0 1.5,0 0,1",
    E: "6,10 0,10 0,0 6,0|0,5 5.3,5",
    O: "3,0 1,0.5 0,2.5 0,7.5 1,9.5 3,10 5,9.5 6,7.5 6,2.5 5,0.5 3,0",
    N: "0,0 0,10 6,0 6,10",
    M: "0,0 0,10 3,4 6,10 6,0",
    I: "3,10 3,0",
    D: "0,0 0,10 3.5,10 5.3,9 6,7.5 6,2.5 5.3,1 3.5,0 0,0",
    B: "0,0 0,10 4,10 5.7,9 5.7,6.5 4,5 0,5|4,5 6,3.8 6,1.3 4,0 0,0",
  };
  const arch = (x) => 5030 - 0.000093 * x * x;
  function letters(text, spacing, unit, curved) {
    for (let i = 0; i < text.length; i++) {
      if (text[i] === " ") continue;
      const x = (i - (text.length - 1) / 2) * spacing,
        ang = curved ? Math.atan(-0.000186 * x) : 0;
      const y = curved ? arch(x) + 215 : 4350;
      function point(p) {
        const [u, v] = p.split(",").map(Number);
        return [
          center + x + unit * ((u - 3) * Math.cos(ang) - v * Math.sin(ang)),
          y + unit * ((u - 3) * Math.sin(ang) + v * Math.cos(ang)),
        ];
      }
      for (const path of alphabet[text[i]].split("|")) {
        const pts = path.split(" ").map(point);
        for (let k = 1; k < pts.length; k++) {
          const [a, b] = pts[k - 1],
            [u, v] = pts[k];
          const angle = Math.atan2(v - b, u - a),
            len = Math.hypot(u - a, v - b);
          for (const face of [false, true])
            box(
              face ? gold : bronze,
              (a + u) / 2,
              (b + v) / 2 - (face ? 0 : 14),
              face ? -6554 : -6605,
              len + unit * 1.22,
              unit * (face ? 1.87 : 2.07),
              face ? 31 : 82,
              angle,
            );
        }
      }
    }
  }
  for (const side of [-1, 1]) {
    const x = center + side * 3800;
    box(concrete, x, 1615, -6940, 960, 750, 940);
    plane(stone, x, 1613, -6465, 960, 735);
    for (let j of [-1, 1]) box(trim, x + 185 * j, 2720, -6940, 216, 1660, 443);
    box(lintel, x, 3590, -6900, 840, 162, 754);
  }
  for (let i = -18; i < 18; i++) {
    const a = i * 215,
      b = a + 215;
    const h = arch(b) - arch(a);
    box(
      white,
      center + a + 107.5,
      arch(a) + 0.5 * h,
      -6880,
      Math.hypot(215, h) + 29,
      168,
      380,
      Math.atan2(h, 215),
    );
  }
  letters("FAKULTAS EKONOMI", 390, 42, true);
  letters("DAN BISNIS", 353, 38, false);
  // The court exit is perpendicular to the faculty entrance. Its near post
  // stands behind the tracking camera, leaving the entire riding lane clear.
  setback = 0;
  // The low return wall conceals the drop from the terrace to the valley.
  box(concrete, -6670, -315, -6220, 230, 1320, 8250);
  plane(stone, -6791, -300, -6220, 8240, 1280, 0, -pi / 2);
  box(white, -6670, 342, -6220, 285, 76, 8250);

  // Continue the retaining wall down to the hillside, including the back of
  // the terrace that becomes visible from the outside of the bend.
  box(concrete, 1090, -2650, -10400, 23100, 5300, 3240);
  for (let i = 0; i < 4; i++) {
    plane(stone, 521 - 3110 * i, -756, -8774, 3110, 1512);
    plane(stone, -6791, -1680 - 1400 * i, -6220, 8240, 1410, 0, -pi / 2);
  }
  box(concrete, -6670, -2980, -6220, 230, 4560, 8250);
  box(lintel, 13600, 240, -1770, 120, 480, 15210);
  box(white, 13600, 486, -1770, 190, 54, 15210);
  const gate = Pacific.exitX;
  for (const z of [-2490, 5320]) {
    box(lintel, gate, 580, z, 710, 1160, 715);
    for (const dx of [-165, 165]) box(white, gate + dx, 1630, z, 217, 1100, 305);
    box(trim, gate, 1120, z, 786, 92, 786);
    box(lintel, gate, 2200, z, 815, 160, 805);
    box(gold, gate, 2300, z, 702, 54, 700);
  }
  for (let i = 0; i < 24; i++) {
    const a = (pi * i) / 24,
      b = a + pi / 24;
    rod(
      white,
      [gate, 2350 + 740 * Math.sin(a), -2490 + (7810 * i) / 24],
      [gate, 2350 + 740 * Math.sin(b), -2490 + (7810 * (i + 1)) / 24],
      115,
      115,
      12,
    );
  }
  box(lintel, gate, 2460, 1415, 275, 290, 7250);
  sign("FEB    •    UNIVERSITAS KUNINGAN", gate - 143, 2460, -269, 3020, 251, "#ffce47", "#353f4a", -pi / 2);
  sign("UNIKU", gate - 363, 835, -2490, 628, 177, "#ffce47", "#353f4a", -pi / 2);
  // Tiers of upswept Norfolk pine branches, with separate drooping sprays.
  const greens = [0x173327, 0x264b30, 0x416032, 0x52733f, 0x70833f].map((c) => paint(c));
  const bark = paint(0x443629);
  function pine(x, z, height) {
    rod(bark, [x, 1240, z], [x, height, z], 108, 29);
    for (let j = 0; j < 20; j++) {
      const f = j / 20,
        radius = 1070 * (1 - f) ** 0.69 + 80;
      const y = 1620 + (height - 1620) * f;
      for (let k = 0; k < 10; k++) {
        const a = (k * pi) / 5 + j * 2.3 + random() * 0.3;
        const len = radius * (0.78 + 0.32 * random());
        const leaf = greens[Math.floor(random() * 3)];
        const at = (v, d = 0, dy = 0) => [
          x + Math.cos(a) * v * len - Math.sin(a) * d,
          y + len * (0.48 * v * v - 0.24 * v) + dy,
          z + Math.sin(a) * v * len + Math.cos(a) * d,
        ];
        rod(leaf, at(0), at(0.66), 76, 95, 5);
        rod(leaf, at(0.63), at(1), 98, 6, 5);
        for (let l = 1; l <= 8; l++) {
          const u = l / 10;
          const ox = (l % 2 ? -1 : 1) * (1 - u) * len * 0.45;
          rod(
            greens[Math.floor(random() * 5)],
            at(u),
            at(u + 0.18, ox, random() * 161 + 41),
            74 * (1 - u * 0.6),
            5,
            4,
          );
        }
      }
    }
  }
  setback = 2100;
  pine(center - 4980, -7250, 8270);
  pine(center + 4980, -7250, 8270);
  function shrub(x, y, z, r) {
    const g = new T.SphereGeometry(1, 9, 6);
    g.scale(r, r * 1.31, r).translate(x, y + r, z);
    add(g, greens[1]);
    for (let k = 0; k < 44; k++) {
      const a = k * 2.39,
        t = random() * 2 - 1,
        s = Math.sqrt(1 - t * t);
      const v = r * (0.105 + random() * 0.29);
      const b = new T.SphereGeometry(1, 7, 5);
      const p = b.attributes.position;
      for (let k = 0; k < p.count; k++) {
        const scale = random() * 0.43 + 0.86;
        p.setXYZ(k, p.getX(k) * scale, p.getY(k) * scale, p.getZ(k) * scale);
      }
      b.scale(v, 1.17 * v, v).translate(x + s * r * Math.cos(a), y + r * (1.19 + t), z + s * r * Math.sin(a));
      add(b, greens[Math.floor(random() * 3) + 1]);
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) shrub(center + side * (2560 + i * 365), 1240, -7040, 380 - i * 62);
    for (let i = 0; i < 4; i++) shrub(center + side * (6490 + i * 1560), 1240, -7650, 477);
    for (let j = 0; j < 5; j++) {
      const x = center + side * (2100 + 96 * j),
        z = -4700 - j * 405;
      rod(concrete, [x, 0, z], [x, 252 + j * 194, z], 182, 237);
      shrub(x, 252 + j * 194, z, 183);
    }
  }
  setback = 0;
  for (let j = 0; j < 6; j++) shrub(-5890 + random() * 147, 0, -3200 - j * 555, 423);
  // Static parked bikes are much lighter than the articulated peloton. Spokes,
  // saddles and frame tubes are still true geometry, also in the CPU renderer.
  const finishes = [0xb2dae0, 0xde5636, 0xede9d9, 0x265d7c, 0x71a465].map((c) => paint(c));
  function parked(x, z, yaw, frame) {
    const p = (a, b, c = 0) => [
      x + a * Math.cos(yaw) + c * Math.sin(yaw),
      b,
      z - a * Math.sin(yaw) + c * Math.cos(yaw),
    ];
    for (const axle of [-545, 536]) {
      const g = new T.TorusGeometry(302, 24, 6, 40);
      g.rotateY(yaw).translate(...p(axle, 326));
      add(g, black);
      for (let i = 0; i < 10; i++) {
        const dx = 282 * Math.cos((i * pi) / 10),
          dy = 282 * Math.sin((i * pi) / 10);
        rod(steel, p(axle + dx, 326 + dy), p(axle - dx, 326 - dy), 2, 2, 4);
      }
      rod(sill, p(axle, 326, -42), p(axle, 326, 42), 29);
    }
    const stem = p(-342, 799),
      a = p(-416, 641),
      b = p(77, 275),
      c = p(196, 696),
      d = p(536, 326);
    rod(frame, a, stem, 25);
    rod(frame, stem, c, 19);
    rod(frame, a, b, 27);
    rod(frame, b, c, 22);
    rod(frame, c, d, 14);
    rod(frame, b, d, 13);
    rod(black, p(-545, 326), a, 26);
    rod(steel, c, p(258, 897), 16);
    rod(black, p(149, 907), p(347, 921), 19, 36);
    rod(black, stem, p(-343, 898), 16);
    rod(black, p(-343, 898, -298), p(-343, 898, 298), 14);
    rod(sill, p(77, 275, -18), p(77, 275, 18), 87);
    rod(black, b, p(-76, 177), 14);
    rod(black, p(77, 203), p(536, 310), 6);
    rod(black, b, p(145, 0, 132), 8);
    rod(steel, p(65, 444), p(-19, 562), 37);
  }
  [-4580, -3130, -1300, 3560, 5160, 6550, 8020, 9240].forEach((x, i) =>
    parked(x, -5600 + random() * 440, (i % 2 ? -1 : 1) * (0.49 + random() * 0.65), finishes[i % 5]),
  );
  // One indexed buffer and one draw per finish. Do not include these meshes in
  // the twenty bike pivots or in the studio key-light shadow caster pass.
  for (const [material, geos] of batches) {
    const mesh = new T.Mesh(geos.length === 1 ? geos[0] : T.mergeGeometries(geos, false), material);
    mesh.receiveShadow = material === courtMat;
    site.add(mesh);
    model.meshes.push({ mesh, k: "campus" });
  }
  batches.clear();
  const fade = Pacific.siteFade(site);
  function update(opacity, dist, turn) {
    site.visible = opacity > 0;
    if (!site.visible) return;
    // Bend the outgoing lane about the exit post. All parked vehicles remain
    // rigidly attached to the court as it recedes to the right.
    site.rotation.y = turn;
    site.position.set(dist + gate * (1 - Math.cos(turn)), ground, gate * Math.sin(turn));
    fade(opacity);
  }
  return { root: site, update };
};
