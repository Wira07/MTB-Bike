// Scroll time leaves a longer stretch of road between the studio and the exploded view.
// The same curve is used for clicking a chapter and for travelling in reverse.
Pacific.chapter = (p) => {
  const cruise = 0.14 / 0.595;
  if (p <= 0.12) return (p * 0.13) / 0.12;
  if (p <= 0.715) return 0.13 + (p - 0.12) * cruise;
  // Bring the camera back to the studio at riding speed before accelerating
  // into the exploded view. Both position and velocity match at the joins.
  const d = p - 0.715,
    ramp = 0.051;
  const speed = (0.73 - (cruise * ramp) / 2) / (0.285 - ramp / 2);
  return d < ramp ? 0.27 + cruise * d + ((speed - cruise) * d * d) / (2 * ramp) : 1 - speed * (1 - p);
};
Pacific.exitX = -6060;
Pacific.rideProgress = (phase) => 0.12 + 0.595 * phase;
Pacific.rideStop = Pacific.rideProgress(0.055);
// Arrival, mounting and the run out to the road are all reversible. The integral of
// the speed ramp is flat while the shoes are planted and at the studio handoff.
Pacific.ridePlan = (t, reduced) => {
  const phase = Math.max(0, Math.min(1, (t - 0.13) / 0.14));
  const { ease } = Pacific;
  const interval = (a, b, c, d) => ease(a, b, phase) - ease(c, d, phase);
  const run = Math.max(0, (phase - 0.19) / 0.81);
  const ramp = 0.12;
  const f = (x) => (x < ramp ? (x * x) / (2 * ramp) : x - ramp / 2);
  const distance = run < 0.5 ? f(run) / (1 - ramp) : 1 - f(1 - run) / (1 - ramp);
  const outdoor = ease(0.077, 0.12, t) - ease(0.257, 0.273, t);
  return {
    phase,
    distance,
    outdoor,
    campus: reduced ? outdoor * (1 - ease(0.23, 0.32, phase)) : phase < 0.478 ? outdoor : 0,
    turn: reduced ? 0 : -0.83 * ease(0.365, 0.465, phase),
    check: 1 - ease(0.047, 0.115, phase),
    mount: ease(0.12, 0.195, phase),
    rider: ease(0.094, 0.116, t) - ease(0.258, 0.268, t),
    detail: reduced ? 0 : interval(0.372, 0.474, 0.507, 0.64),
    pack: interval(0.507, 0.64, 0.775, 0.922),
    cheer: reduced ? 0 : interval(0.61, 0.695, 0.795, 0.856),
    finale: reduced ? 0 : ease(0.775, 0.916, phase),
  };
};
Pacific.createRoute = function (model) {
  const { ease } = Pacific;
  const world = new T.Group();
  world.name = "mountain-road";
  world.visible = false;
  model.bike.add(world);
  const sky = document.querySelector("#highlands");
  const stage = document.querySelector("#stage");
  const header = document.querySelector("header");
  const pin = document.querySelector("#pin");
  const materials = [];
  let ready = false,
    seed = 713;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const ground = 350 - 505 - model.wheelRadius;
  const block = 6400;
  const verges = [];
  let pavement, shadow, floor;
  function paint(color, opts = {}) {
    const m = new T.MeshStandardMaterial({ color, roughness: 1, metalness: 0, ...opts });
    materials.push(m);
    return m;
  }
  function surface(w, h, fill) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    fill(c.getContext("2d"), w, h);
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }
  function roadMap(ctx, w, h) {
    const pixels = ctx.createImageData(w, h);
    for (let j = 0; j < h; j++) {
      const z = (6000 * j) / h - 2000;
      const verge = z < -1700,
        edge = z < -1460;
      const band = z > -1370 && z < -1270;
      const track = 5 * Math.sin(z * 0.005) + 3 * Math.cos(z * 0.008);
      for (let i = 0; i < w; i++) {
        const stripe = band || (z > 1120 && z < 1200 && i < w * 0.5);
        const k = (j * w + i) * 4;
        const noise = random() - 0.5;
        const base = verge ? 55 : edge ? 92 : stripe ? 193 : 76 + track;
        const v = base + noise * (edge ? 87 : stripe ? 49 : 51) + (random() > 0.985 ? 38 : 0);
        pixels.data[k] = v + (edge ? 14 : stripe ? 14 : 2);
        pixels.data[k + 1] = v + (verge ? 22 : 0);
        pixels.data[k + 2] = v + (edge ? -19 : stripe ? -27 : 1);
        pixels.data[k + 3] = 255;
      }
    }
    ctx.putImageData(pixels, 0, 0);
    for (let j = 0; j < 4000; j++) {
      const y = random() * h;
      ctx.fillStyle = random() > 0.5 ? "#15161910" : "#e5d8bb0e";
      ctx.fillRect(random() * w, y, random() * 36 + 1, 1 + random() * 3);
    }
    for (let i = 0; i < 12; i++) {
      let x = random() * w,
        y = random() * h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let k = 0; k < 17; k++) {
        x += random() * 27 - 8;
        y += random() * 21 - 8;
        ctx.lineTo(x, y);
      }
      ctx.lineWidth = random() * 1.8 + 0.4;
      ctx.strokeStyle = "#19171860";
      ctx.stroke();
    }
  }
  function add(parent, g, m, x = 0, y = 0, z = 0) {
    const mesh = new T.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  function init() {
    ready = true;
    pavement = surface(1536, 1536, roadMap);
    pavement.wrapS = T.RepeatWrapping;
    pavement.repeat.x = 12;
    floor = add(world, new T.PlaneGeometry(12 * block, 6000), paint(0xc6c7c8, { map: pavement }), 0, ground, 1000);
    floor.rotation.x = -Math.PI / 2;
    // Projected soft contact at both tyre patches, including when sunlight is grazing.
    const shade = surface(512, 192, (ctx, w, h) => {
      ctx.scale(w / 2, h / 2);
      ctx.translate(1, 1);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, "#0a0805bd");
      g.addColorStop(0.4, "#0a08055e");
      g.addColorStop(1, "#0a080500");
      ctx.fillStyle = g;
      ctx.fillRect(-1, -1, 2, 2);
    });
    shadow = new T.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false });
    for (const [x, len, d] of [
      [-40, 2210, 400],
      [model.frontAxle, 365, 155],
      [model.rearAxle, 365, 155],
    ]) {
      const m = add(world, new T.PlaneGeometry(len, d), shadow, x, ground + 2, 0);
      m.rotation.x = -Math.PI / 2;
      for (const root of model.peloton.roots) root.add(m.clone());
    }
    // Recycled strips of individually shaped grass, with sunlit tips. No per-frame geometry builds.
    const colors = [0x555b28, 0x777b39, 0xb39143, 0x454e21, 0xdbb85c];
    const blades = colors.map((color, i) => {
      const positions = [],
        indices = [];
      for (let j = 0; j < 1380; j++) {
        const x = (random() - 0.5) * block,
          z = -2000 + random() * 263;
        const ht =
            (28 + random() ** 2 * (i === 4 ? 165 : 106)) *
            (0.8 + 0.18 * Math.sin(x * 0.005) + 0.14 * Math.cos(x * 0.023)),
          lean = random() * 51 - 39,
          r = 2 + random() * 7;
        const k = positions.length / 3;
        positions.push(x - r, 0, z, x + r, 0, z, x + lean, ht, z + random() * 32);
        indices.push(k, k + 1, k + 2);
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return [geo, paint(color, { side: T.DoubleSide })];
    });
    const posts = [
      [0, 95, 51, 47, 0x3a3b38],
      [95, 432, 47, 37, 0xcac4b1],
      [432, 550, 37, 34, 0x22252a],
      [550, 604, 34, 31, 0xe7dbbf],
    ].map(([y, end, r1, r2, col]) => [new T.CylinderGeometry(r2, r1, end - y, 8), paint(col), (y + end) / 2]);
    const reflector = paint(0xff9a28, { emissive: 0x7f3103 });
    const ring = new T.CylinderGeometry(38, 38, 38, 8);
    const decorate = Pacific.roadside(random, paint, surface, block);
    for (let n = -4; n <= 4; n++) {
      const verge = new T.Group();
      for (const [geo, m] of blades) add(verge, geo, m);
      for (const [geo, m, y] of posts) add(verge, geo, m, 0, y, -1610);
      add(verge, ring, reflector, 0, 490, -1610);
      decorate(verge, n);
      world.add(verge);
      verges.push({ verge, n });
    }
  }
  // Prepare the procedural map while the page is idle if the device supports WebGL.
  if (window.requestIdleCallback)
    requestIdleCallback(() => {
      if (!ready && !stage.classList.contains("software")) init();
    });
  let campus;
  function prepareCampus() {
    campus ??= Pacific.createCampus(model, surface, ground);
    update.root = campus.root;
  }
  if (window.requestIdleCallback) requestIdleCallback(prepareCampus, { timeout: 1200 });
  function update(alpha, dist, yaw, travel, pack = 0, presence = 0, turn = 0) {
    if (presence) prepareCampus();
    if (campus) campus.update(presence, dist, turn);
    stage.style.setProperty("--campus", presence * (1 - ease(0, 6800, dist)));

    world.visible = alpha > 0 && !stage.classList.contains("software");
    sky.style.opacity = alpha;
    stage.style.setProperty("--daylight", alpha);
    pin.classList.toggle("overlook", alpha > 0);
    header.classList.toggle("on-trail", alpha > 0.48);
    if (alpha <= 0) return;
    sky.style.setProperty("--view", 14 + 10 * (yaw - 0.3) - 9 * travel + "%");
    sky.style.setProperty("--roll", ((dist / block) % 1) * 390 + "px");
    if (!world.visible) return;
    if (!ready) init();
    for (const m of materials) {
      if (m.transparent !== alpha < 1) {
        m.transparent = alpha < 1;
        m.needsUpdate = true;
      }
      m.opacity = alpha;
    }
    shadow.opacity = alpha;
    pavement.offset.x = -dist / block;
    const widen = ease(0, 0.58, pack) * 9500;
    floor.scale.y = 1 + widen / 6000;
    floor.position.z = 1000 - widen / 2;
    for (const { verge, n } of verges) {
      // Wrap whole strips only beyond the viewing area, keeping each patch in place.
      const length = block * verges.length;
      const x = n * block + dist;
      verge.position.set(x - Math.round(x / length) * length, ground, -0.1 - widen);
      verge.visible = Math.abs(verge.position.x) < 21000 && (!presence || verge.position.x - dist < -8600);
    }
  }
  return update;
};
