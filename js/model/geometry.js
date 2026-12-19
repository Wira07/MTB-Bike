Pacific.createBike = function () {
  const bike = new T.Group();
  const TAU = Math.PI * 2;
  const V = (...a) => new T.Vector3(...a);
  function mat(hex, metal = 0.1, rough = 0.5, extra = {}) {
    const m = new T.MeshStandardMaterial({ color: hex, metalness: metal, roughness: rough, ...extra });
    return m;
  }
  // A fine, repeatable grain breaks up broad highlights on moulded surfaces.
  function grain(repeatX, repeatY, bumpScale) {
    const data = new Uint8Array(128 * 128 * 4);
    let seed = 42;
    for (let i = 0; i < data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      data[i] = seed >>> 24;
      data[i + 3] = 255;
    }
    const bumpMap = new T.DataTexture(data, 128, 128);
    bumpMap.wrapS = bumpMap.wrapT = T.RepeatWrapping;
    bumpMap.magFilter = bumpMap.minFilter = T.LinearFilter;
    bumpMap.repeat.set(repeatX, repeatY);
    bumpMap.needsUpdate = true;
    return { bumpMap, bumpScale };
  }
  const paint = new T.MeshPhysicalMaterial({
    color: 0x22282c,
    metalness: 0.37,
    roughness: 0.34,
    clearcoat: 0.62,
    clearcoatRoughness: 0.21,
  });
  const black = mat(0x16191a, 0.18, 0.53),
    rubber = mat(0x151717, 0.025, 0.86),
    tread = mat(0x2e3031, 0.015, 0.83),
    grip = mat(0x202222, 0.03, 0.76),
    rim = mat(0x33383e, 0.51, 0.36),
    metal = mat(0xadb4ba, 0.74, 0.27),
    spoke = mat(0x73797e, 0.74, 0.33),
    bolt = mat(0x4b5050, 0.7, 0.32),
    gold = mat(0xedac52, 0.51, 0.31),
    reflect = mat(0xff7b05, 0.12, 0.31, { emissive: 0x491300 }),
    bottle = mat(0x2c3438, 0.12, 0.44),
    bottleCap = mat(0x22282a, 0.12, 0.42),
    saddleMat = mat(0x1d1e20, 0.03, 0.61, grain(4, 3, 0.145)),
    darkSide = mat(0x111314, 0.15, 0.6);
  const groups = {},
    pending = {};
  let key;
  function use(k) {
    key = k;
    if (!groups[k]) {
      groups[k] = new T.Group();
      groups[k].name = k;
      bike.add(groups[k]);
      pending[k] = new Map();
    }
  }
  let collector;
  function put(g, m) {
    const a = collector || pending[key];
    if (!a.has(m)) a.set(m, []);
    a.get(m).push(g);
  }
  function rod(a, b, r, m, r2 = r, n = 16) {
    const d = V(...b).sub(V(...a));
    const g = new T.CylinderGeometry(r2, r, d.length(), n, 1, false);
    g.applyQuaternion(new T.Object3D().quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()));
    g.translate(
      ...V(...a)
        .lerp(V(...b), 0.5)
        .toArray(),
    );
    put(g, m);
  }
  function pin(x, y, z, r, w, m, n = 24) {
    rod([x, y, z - w / 2], [x, y, z + w / 2], r, m, r, n);
  }
  function ell(c, r, m, n = 24) {
    const g = new T.SphereGeometry(1, n, Math.max(8, n / 2));
    g.scale(...r);
    g.translate(...c);
    put(g, m);
  }
  function wire(points, r, m, segments = 28, sides = 9) {
    put(new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => V(...p))), segments, r, sides, false), m);
  }
  // Lathe a closed radial profile around an arbitrary axis, e.g. a headset or a lock ring.
  function sleeve(origin, axis, profile, material, segments = 48) {
    const geometry = new T.LatheGeometry(
      profile.map(([r, y]) => new T.Vector2(r, y)),
      segments,
    );
    geometry.applyQuaternion(new T.Object3D().quaternion.setFromUnitVectors(V(0, 1, 0), V(...axis).normalize()));
    geometry.translate(...origin);
    put(geometry, material);
  }
  function loft(rows, m, exp = 0.9, stepsPer = 5, sides = 24, openings = []) {
    const path = new T.CatmullRomCurve3(rows.map((a) => V(...a.slice(0, 3)))),
      size = new T.CatmullRomCurve3(rows.map((a) => V(a[3], a[4], 0)));
    const pos = [],
      uv = [],
      idx = [],
      steps = (rows.length - 1) * stepsPer;
    // Position decals by distance down the tube. The cross-section exponent
    // changes how closely vertices are spaced, so use the actual azimuth for U.
    const lengths = path.getLengths(steps);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        c = path.getPoint(t),
        rad = size.getPoint(t),
        d = path.getTangent(t),
        up = V()
          .crossVectors(V(0, 0, 1), d)
          .normalize(),
        side = V().crossVectors(d, up).normalize();
      for (let j = 0; j <= sides; j++) {
        const a = (TAU * j) / sides,
          f = (x) => Math.sign(x) * Math.pow(Math.abs(x), exp);
        const p = c
          .clone()
          .addScaledVector(up, f(Math.cos(a)) * rad.x)
          .addScaledVector(side, f(Math.sin(a)) * rad.y);
        pos.push(...p.toArray());
        const azimuth = Math.atan2(f(Math.sin(a)), f(Math.cos(a)));
        const u = j === sides ? 1 : azimuth / TAU + (azimuth < 0 ? 1 : 0);
        uv.push(u, lengths[i] / lengths[steps]);
        if (i < steps && j < sides) {
          let k = i * (sides + 1) + j;
          idx.push(k, k + 1, k + sides + 1, k + 1, k + sides + 2, k + sides + 1);
        }
      }
    }
    // Separate end vertices keep the normal of each cap independent of the wall.
    for (const end of [0, steps]) {
      if (openings.includes(end === 0 ? "start" : "end")) continue;
      const base = pos.length / 3;
      for (let j = 0; j < sides; j++) {
        const v = end * (sides + 1) + j;
        pos.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]);
        uv.push(0, 0);
        if (j > 1) {
          if (end) idx.push(base, base + j - 1, base + j);
          else idx.push(base, base + j, base + j - 1);
        }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals(); // orientation of cross section: ensure outward normals
    const p = g.attributes.position,
      n = g.attributes.normal,
      mid = Math.floor(steps / 2) * (sides + 1);
    const c = path.getPoint(0.5);
    if (
      (p.getX(mid) - c.x) * n.getX(mid) + (p.getY(mid) - c.y) * n.getY(mid) + (p.getZ(mid) - c.z) * n.getZ(mid) <
      0
    ) {
      for (let i = 0; i < idx.length; i += 3) {
        let a = idx[i + 1];
        idx[i + 1] = idx[i + 2];
        idx[i + 2] = a;
      }
      g.setIndex(idx);
      g.computeVertexNormals();
    }
    // A shared normal on either side of the UV seam keeps specular highlights continuous.
    const normal = V(),
      other = V();
    for (let i = 0; i <= steps; i++) {
      const a = i * (sides + 1),
        b = a + sides;
      normal.fromBufferAttribute(n, a).add(other.fromBufferAttribute(n, b)).normalize();
      n.setXYZ(a, normal.x, normal.y, normal.z);
      n.setXYZ(b, normal.x, normal.y, normal.z);
    }
    put(g, m);
  }
  function torus(x, y, z, r, t, m, sx = 1, n = 112) {
    const g = new T.TorusGeometry(r, t, 12, n);
    g.scale(1, 1, sx);
    g.translate(x, y, z);
    put(g, m);
  }
  function ring(x, y, z, r, R, w, m, n = 100) {
    const p = [],
      uv = [],
      ind = [],
      prof = [
        [r, -w / 2],
        [r, w / 2],
        [R, w / 2],
        [R, -w / 2],
        [r, -w / 2],
      ];
    for (let i = 0; i <= n; i++) {
      const a = (TAU * i) / n;
      for (let j = 0; j < 5; j++) {
        const [rr, zz] = prof[j];
        p.push(x + rr * Math.cos(a), y + rr * Math.sin(a), z + zz);
        uv.push(i / n, j / 4);
        if (i < n && j < 4) {
          let k = i * 5 + j;
          ind.push(k, k + 1, k + 5, k + 1, k + 6, k + 5);
        }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setIndex(ind);
    g.computeVertexNormals();
    put(g, m);
  }
  function block(c, dim, m, rotation = 0, tilt = 0) {
    const [w, h, d] = dim;
    const g = new T.CylinderGeometry(1, 1, 1, 4, 1);
    g.rotateY(Math.PI / 4);
    g.scale(w / Math.SQRT2, h, d / Math.SQRT2);
    if (tilt) g.rotateX(tilt);
    g.rotateZ(rotation);
    g.translate(...c);
    put(g, m);
  }
  function decal(w, h, draw) {
    let c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    let x = c.getContext("2d");
    draw(x, w, h);
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 4;
    return mat(0xffffff, 0.12, 0.42, {
      map: tex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
  }
  function print(c, w, h, angle, m, s = 1) {
    const g = new T.PlaneGeometry(w, h);
    if (s < 0) g.rotateY(Math.PI);
    g.rotateZ(angle);
    g.translate(...c);
    put(g, m);
  }
  const smallLogo = decal(512, 96, (c, w, h) => {
    Pacific.graphics.type(c, "PACIFIC", 6, 10, w - 12, h - 20, "#ffca76");
  });
  const F = [-615, 350, 0],
    R = [535, 350, 0],
    BB = [100, 310, 0];
  const xy = (x, y, r, a, z) => [x + r * Math.cos(a), y + r * Math.sin(a), z];

  const cable = black.clone();
  const harness = [];
  const wheelRadius = 325;
  const tools = {
    wheelRadius,
    cable,
    sleeve,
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
    ell,
    wire,
    loft,
    torus,
    ring,
    block,
    decal,
    print,
    mat,
    paint,
    black,
    rubber,
    tread,
    grip,
    rim,
    metal,
    spoke,
    bolt,
    gold,
    reflect,
    bottle,
    bottleCap,
    saddleMat,
    darkSide,
    grain,
    smallLogo,
  };
  Pacific.addWheels(tools);
  const setFinish = Pacific.addFrame(tools);
  Pacific.addCockpit(tools);
  Pacific.addSeat(tools);
  const drivetrain = Pacific.addDrive(tools);
  Pacific.addAccessories(tools);

  // Merge only within one component. Preserve all twenty independent pivots.
  const meshes = [];
  for (const [k, g] of Object.entries(groups)) {
    for (const [m, geos] of pending[k]) {
      const geo = geos.length === 1 ? geos[0] : T.mergeGeometries(geos, false);
      if (!geo) throw Error("Geometry merge " + k);
      const mesh = new T.Mesh(geo, m);
      if (m === cable) harness.push(mesh);
      g.add(mesh);
      meshes.push({ mesh, k });
    }
    pending[k].clear();
  }
  const centers = {};
  // Recenter each physical assembly so rotation and exploded scaling occur around its own geometry.
  const bounds = {};
  for (const [k, g] of Object.entries(groups)) {
    let min = V(Infinity, Infinity, Infinity),
      max = V(-Infinity, -Infinity, -Infinity);
    for (const m of g.children) {
      if (m.material === cable) continue;
      m.geometry.computeBoundingBox();
      min.min(m.geometry.boundingBox.min);
      max.max(m.geometry.boundingBox.max);
    }
    if (k === "chain") {
      min.min(drivetrain.min);
      max.max(drivetrain.max);
    }
    const center = min.clone().add(max).multiplyScalar(0.5);
    centers[k] = center.toArray();
    bounds[k] = max.clone().sub(min).toArray();
    for (const m of g.children) m.geometry.translate(-center.x, -center.y, -center.z);
    g.position.copy(center);
  }

  // Bake a separate pivot for each moving limb. The catalogue still owns only bike parts.
  function attachRider(refresh, companion) {
    // The bike pivots about a point 505 mm above its modelling origin.
    const rider = new T.Group();
    rider.position.y = -505;
    (companion?.root || bike).add(rider);
    function joint(build) {
      const node = new T.Group();
      const batch = new Map();
      collector = batch;
      try {
        build();
      } finally {
        collector = null;
      }
      for (const [material, shapes] of batch) {
        const geometry = shapes.length === 1 ? shapes[0] : T.mergeGeometries(shapes, false);
        const mesh = new T.Mesh(geometry, material);
        node.add(mesh);
        meshes.push({ mesh, k: companion ? "peloton" : "rider" });
      }
      rider.add(node);
      node.visible = false;
      return node;
    }
    if (companion) {
      const cycle = Pacific.companionBike(tools, joint, companion);
      const pose = Pacific.createRider(tools, joint, refresh, companion);
      return (crank, wheel, cheer, mount = 1, check = 0) => {
        cycle(crank, wheel);
        pose(1, crank, companion.look, cheer, mount, check);
      };
    }
    return Pacific.createRider(tools, joint, refresh);
  }
  const moveChain = drivetrain.mount(groups.chain, centers.chain, meshes);
  function showCables(assembled) {
    for (const mesh of harness) mesh.visible = assembled;
  }
  return {
    bike,
    groups,
    meshes,
    centers,
    bounds,
    attachRider,
    moveChain,
    showCables,
    setFinish,
    wheelRadius,
    frontAxle: F[0],
    rearAxle: R[0],
  };
};
