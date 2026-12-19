Pacific.software = function (stage, camera, { bike, meshes }) {
  const V = (...a) => new T.Vector3(...a);
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const canvas = document.createElement("canvas"),
    ctx = canvas.getContext("2d", { alpha: true });
  stage.append(canvas);
  let W = 0,
    H = 0,
    img,
    zbuf;
  const textures = new Map();
  function prepare({ mesh }) {
    const g = mesh.geometry,
      m = mesh.material,
      p = g.attributes.position.array,
      n = g.attributes.normal.array,
      uv = g.attributes.uv?.array,
      idx = g.index?.array || Uint32Array.from({ length: p.length / 3 }, (_, i) => i),
      c = m.color.clone().convertLinearToSRGB();
    let tex = null;
    if (m.map) {
      const im = m.map.image;
      if (!textures.has(im)) {
        textures.set(im, {
          version: m.map.version,
          w: im.width,
          h: im.height,
          data: im.getContext("2d").getImageData(0, 0, im.width, im.height).data,
        });
      }
      tex = textures.get(im);
    }
    return {
      mesh,
      p,
      n,
      uv,
      idx,
      c,
      tex,
      metal: m.metalness || 0,
      rough: m.roughness || 0.5,
      proj: new Float32Array(p.length),

      lights: new Float32Array(p.length / 3),
      highlights: new Float32Array(p.length / 3),
      opaque: !m.transparent,
    };
  }
  const cache = [];
  // Campus meshes can be batched after first paint during an idle callback.
  function registerMeshes() {
    if (cache.length === meshes.length) return;
    for (let i = cache.length; i < meshes.length; i++) cache.push(prepare(meshes[i]));
    cache.sort((a, b) => Number(!!a.tex) - Number(!!b.tex));
  }
  const vp = new T.Matrix4(),
    tmp = new T.Matrix4();
  function setSize(w, h) {
    const d = Math.min(1.3, 1640 / w, 1080 / h);
    W = Math.max(1, Math.round(w * d));
    H = Math.max(1, Math.round(h * d));
    canvas.width = W;
    canvas.height = H;
    img = ctx.createImageData(W, H);
    zbuf = new Float32Array(W * H);
  }
  function draw() {
    if (!W || !H) return;
    registerMeshes();
    const pixels = img.data;
    pixels.fill(0);
    zbuf.fill(Infinity);
    camera.updateMatrixWorld();
    bike.updateMatrixWorld(true);
    vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const view = V(0, 0, 1).applyQuaternion(camera.quaternion).normalize(),
      keyL = V(-0.6, 0.85, 0.62).normalize(),
      fillL = V(0.7, 0.45, 0.6).normalize(),
      rimL = V(0.2, 0.9, -0.75).normalize(),
      half = keyL.clone().add(view).normalize(),
      half2 = fillL.clone().add(view).normalize();
    for (const o of cache) {
      let node = o.mesh;
      while (node && node.visible) node = node.parent;
      if (node) continue;
      const material = o.mesh.material;
      o.c.copy(material.color).convertLinearToSRGB();
      if (o.tex && o.tex.version !== material.map.version) {
        const t = o.tex;
        t.data = material.map.image.getContext("2d").getImageData(0, 0, t.w, t.h).data;
        t.version = material.map.version;
      }
      const { mesh, p, n, idx, uv, proj, tex, c, metal, rough, lights, highlights, opaque } = o,
        wm = mesh.matrixWorld.elements;
      tmp.multiplyMatrices(vp, mesh.matrixWorld);
      const a = tmp.elements,
        cr = c.r * 255,
        cg = c.g * 255,
        cb = c.b * 255;
      for (let i = 0; i < p.length; i += 3) {
        const x = p[i],
          y = p[i + 1],
          z = p[i + 2],
          q = a[3] * x + a[7] * y + a[11] * z + a[15],
          iq = 1 / q;
        proj[i] = (0.5 + 0.5 * (a[0] * x + a[4] * y + a[8] * z + a[12]) * iq) * W;
        proj[i + 1] = (0.5 - 0.5 * (a[1] * x + a[5] * y + a[9] * z + a[13]) * iq) * H;
        proj[i + 2] = q;
        let nx = wm[0] * n[i] + wm[4] * n[i + 1] + wm[8] * n[i + 2],
          ny = wm[1] * n[i] + wm[5] * n[i + 1] + wm[9] * n[i + 2],
          nz = wm[2] * n[i] + wm[6] * n[i + 1] + wm[10] * n[i + 2];
        const inv = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        nx *= inv;
        ny *= inv;
        nz *= inv;
        const dot = (l) => nx * l.x + ny * l.y + nz * l.z;
        const diffuse =
          0.34 +
          0.76 * Math.max(0, dot(keyL)) +
          0.28 * Math.max(0, dot(fillL)) +
          0.26 * Math.max(0, dot(rimL)) +
          0.12 * Math.max(0, ny);
        const spec =
          (Math.pow(Math.max(0, dot(half)), 9 + 46 * (1 - rough)) * 0.55 +
            Math.pow(Math.max(0, dot(half2)), 8 + 19 * (1 - rough)) * 0.28) *
          (metal * 0.7 + (1 - rough) * 0.39);
        const fres = Math.pow(1 - Math.abs(dot(view)), 3) * (0.065 + metal * 0.13);
        const strip =
          Math.pow(Math.max(0, nx * -0.48 + ny * 0.72 + nz * 0.5), 11) * (0.13 + metal * 0.23) * (1 - rough);
        const add = 255 * (spec + fres + strip + 0.025 * Math.max(0, dot(rimL)));
        lights[i / 3] = diffuse;
        highlights[i / 3] = add;
      }
      for (let t = 0; t < idx.length; t += 3) {
        let ai = idx[t] * 3,
          bi = idx[t + 1] * 3,
          ci = idx[t + 2] * 3;
        const ax = proj[ai],
          ay = proj[ai + 1],
          az = proj[ai + 2],
          bx = proj[bi],
          by = proj[bi + 1],
          bz = proj[bi + 2],
          cx = proj[ci],
          cy = proj[ci + 1],
          cz = proj[ci + 2];
        if (Math.min(az, bz, cz) < 40) continue;
        const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
        if (Math.abs(den) < 0.018 || (opaque && den > 0)) continue;
        const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)),
          x1 = Math.min(W - 1, Math.floor(Math.max(ax, bx, cx) - 0.5)),
          y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)),
          y1 = Math.min(H - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
        if (x0 > x1 || y0 > y1) continue;
        const inv = 1 / den,
          dx1 = (by - cy) * inv,
          dy1 = (cx - bx) * inv,
          dx2 = (cy - ay) * inv,
          dy2 = (ax - cx) * inv;
        const uia = idx[t] * 2,
          uib = idx[t + 1] * 2,
          uic = idx[t + 2] * 2;
        for (let y = y0; y <= y1; y++) {
          let b0 = dx1 * (x0 + 0.5 - cx) + dy1 * (y + 0.5 - cy),
            b1 = dx2 * (x0 + 0.5 - cx) + dy2 * (y + 0.5 - cy),
            k = y * W + x0;
          for (let x = x0; x <= x1; x++, k++, b0 += dx1, b1 += dx2) {
            const b2 = 1 - b0 - b1;
            if (b0 < -0.0001 || b1 < -0.0001 || b2 < -0.0001) continue;
            const dep = b0 * az + b1 * bz + b2 * cz - (!opaque ? 1.5 : 0);
            if (dep >= zbuf[k]) continue;
            // Use a stable pixel mask while the rider dissolves in software mode.
            if (material.opacity < 1 && ((x * 7 + y * 13) & 15) >= material.opacity * 16) continue;
            let rr = 1,
              gg = 1,
              bb = 1;
            if (tex) {
              const u = clamp(b0 * uv[uia] + b1 * uv[uib] + b2 * uv[uic]),
                v = clamp(b0 * uv[uia + 1] + b1 * uv[uib + 1] + b2 * uv[uic + 1]);
              const ti = (Math.floor((1 - v) * (tex.h - 1)) * tex.w + Math.floor(u * (tex.w - 1))) * 4;
              if (tex.data[ti + 3] < 100) continue;
              rr = tex.data[ti] / 255;
              gg = tex.data[ti + 1] / 255;
              bb = tex.data[ti + 2] / 255;
            }
            zbuf[k] = dep;
            let j = k * 4;
            const lit = b0 * lights[ai / 3] + b1 * lights[bi / 3] + b2 * lights[ci / 3],
              shine = b0 * highlights[ai / 3] + b1 * highlights[bi / 3] + b2 * highlights[ci / 3];
            pixels[j] = cr * rr * lit + shine;
            pixels[j + 1] = cg * gg * lit + shine;
            pixels[j + 2] = cb * bb * lit + shine;
            pixels[j + 3] = 255;
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  return { canvas, setSize, draw };
};
