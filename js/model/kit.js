// Garment surfaces bend continuously from shoulder to wrist and from shorts to shoe.
Pacific.cyclingKit = function ({ V, mat, grain, put, ell, loft, wire, TAU }, team) {
  function fabric(base, draw, roughness = 0.84) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = team ? 256 : 768;
    const ctx = canvas.getContext("2d");
    if (team) ctx.scale(1 / 3, 1 / 3);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 768, 768);
    draw(ctx);
    for (let y = 0; y < 768; y += 4) {
      ctx.fillStyle = y % 8 ? "#171e2610" : "#ffffff13";
      ctx.fillRect(0, y, 768, 1);
    }
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 6;
    return mat(0xffffff, 0.01, roughness, { map, ...(team ? {} : grain(11, 12, 0.043)) });
  }
  function band(ctx, y, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(0, y, 768, h);
  }
  const jersey = fabric(team?.color || "#edf1f7", (ctx) => {
    // Twin contoured side panels with ventilation perforations.
    for (const x of [192, 576]) {
      ctx.save();
      ctx.translate(x, 0);
      ctx.beginPath();
      ctx.moveTo(-54, 768);
      ctx.bezierCurveTo(-32, 522, -54, 272, -24, 102);
      ctx.lineTo(33, 102);
      ctx.bezierCurveTo(58, 307, 18, 560, 62, 768);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = team ? "#1a2535" : "#c8d1d9";
      ctx.fillRect(-73, 0, 146, 768);
      ctx.fillStyle = "#7a8996";
      for (let i = 97; i < 768; i += 9)
        for (let j = -54; j <= 60; j += 9) {
          ctx.fillRect(j + (i % 2) * 4, i, 3, 3);
        }
      ctx.restore();
    }
    band(ctx, 734, 7, "#c4cdd3");
    band(ctx, 741, 7, "#f6f6fa");
    band(ctx, 748, 15, "#263340");
    band(ctx, 763, 5, "#e9ab41");
  });
  const sleeves = fabric(team?.color || "#e8edf6", (ctx) => {
    for (const x of [192, 576]) {
      ctx.fillStyle = "#c4ccd5";
      ctx.fillRect(x + 48, 27, 3, 612);
      ctx.fillStyle = "#fafafa";
      ctx.fillRect(x + 51, 27, 3, 612);
    }
    band(ctx, 194, 4, "#757e88");
    band(ctx, 202, 37, "#222b34");
    band(ctx, 239, 8, "#f2b349");
    band(ctx, 251, 3, "#c1c8d2");
    for (let j = 0; j < 8; j++) {
      ctx.fillStyle = "#fff";
      ctx.fillRect(119 + j * 96, 216, 16, 4);
    }
    band(ctx, 681, 4, "#b9bfcc");
    band(ctx, 693, 7, "#bec5cc");
    band(ctx, 703, 66, "#10151d");
    band(ctx, 716, 3, "#424852");
  });
  const legs = fabric("#21242c", (ctx) => {
    for (const x of [192, 576]) {
      ctx.fillStyle = "#151820";
      ctx.fillRect(x - 48, 3, 68, 762);
      ctx.fillStyle = "#414552";
      ctx.fillRect(x + 23, 4, 3, 746);
    }
    band(ctx, 635, 134, "#10151a");
    band(ctx, 650, 7, "#c4cddd");
    band(ctx, 662, 3, "#919497");
  });

  function flexible(pivot, arm) {
    // Distance along limb in mm, section depth, half width, and muscle offset.
    const profile = arm
      ? [
          [-59, 0.5, 0.5, 0],
          [-55, 24, 22, 0],
          [-43, 45, 38, 0],
          [-22, 61, 54, 0],
          [0, 69, 61, 0],
          [38, 70, 61, 0],
          [70, 68, 60, -1],
          [105, 66, 59, -3],
          [140, 62, 56, -4],
          [173, 56, 53, -4],
          [203, 52, 50, -1],
          [234, 47, 44, 1],
          [247, 49, 45, 1],
          [260, 46, 43, 1],
          [270, 48, 44, 0],
          [282, 45, 43, 0],
          [294, 43, 41, 0],
          [303, 42, 40, 0],
          [313, 43, 40, 0],
          [329, 46, 42, 0],
          [348, 48, 44, -2],
          [373, 49, 43, -4],
          [395, 47, 41, -4],
          [432, 41, 38, -3],
          [460, 37, 35, -2],
          [498, 33, 32, 0],
          [515, 32, 31, 0],
          [523, 34, 32, 0],
          [531, 31, 30, 0],
          [540, 32, 31, 0],
          [550, 33, 32, 0],
          [558, 33, 31, 0],
          [592, 29, 28, 0],
          [600, 24, 24, 0],
        ]
      : [
          [267, 68, 66, 0],
          [321, 63, 62, -1],
          [355, 62, 58, -2],
          [385, 59, 54, -1],
          [409, 56, 52, -1],
          [426, 54, 51, 0],
          [443, 54, 51, 0],
          [456, 54, 50, 0],
          [477, 52, 48, 1],
          [498, 49, 47, 4],
          [527, 49, 46, 9],
          [552, 52, 48, 12],
          [589, 55, 50, 15],
          [618, 53, 48, 14],
          [663, 47, 42, 13],
          [696, 43, 39, 9],
          [742, 36, 34, 6],
          [771, 33, 32, 4],
          [784, 35, 33, 4],
          [808, 34, 32, 3],
          [848, 31, 30, 0],
          [874, 31, 30, 0],
        ];
    const joint = arm ? 303 : 443;
    const radius = arm ? 64 : 76;
    const count = team ? 14 : 32,
      stride = count + 1;
    const geo = new T.BufferGeometry();
    const p = new T.Float32BufferAttribute(new Float32Array(profile.length * stride * 3), 3);
    const uv = [],
      indices = [];
    const first = profile[0][0],
      len = profile[profile.length - 1][0] - first;
    const cos = [],
      sin = [];
    for (let j = 0; j <= count; j++) {
      cos[j] = Math.cos((TAU * j) / count);
      sin[j] = Math.sin((TAU * j) / count);
    }
    for (let i = 0; i < profile.length; i++) {
      for (let j = 0; j <= count; j++) {
        const k = i * stride + j;
        uv.push(j / count, 1 - (profile[i][0] - first) / len);
        if (i < profile.length - 1 && j < count)
          indices.push(k, k + 1, k + stride, k + 1, k + stride + 1, k + stride);
      }
    }
    geo.setAttribute("position", p);
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const group = pivot(() => put(geo, arm ? sleeves : legs));
    // The same vertex buffers are also read by the software renderer.
    for (const m of group.children) m.frustumCulled = false;
    const axis = V(0, 0, 1),
      along = V(),
      across = V(),
      side = V(),
      point = V(),
      before = V(),
      after = V(),
      n = V(),
      tmp = V();
    return (start, mid, end) => {
      before.subVectors(mid, start);
      after.subVectors(end, mid);
      const upperScale = before.length() / joint,
        lowerScale = after.length() / (arm ? 291 : 431);
      before.normalize();
      after.normalize();
      for (let i = 0; i < profile.length; i++) {
        const [distance, r, w, offset] = profile[i];
        const d = (distance - joint) * (distance < joint ? upperScale : lowerScale);
        const t = Math.min(1, Math.max(0, (d + radius) / (2 * radius)));
        along.copy(before).lerp(after, t).normalize();
        across.crossVectors(axis, along).normalize();
        side.crossVectors(along, across);
        // A quadratic fillet at the joint removes the seam between rigid segments.
        point.copy(mid);
        if (Math.abs(d) >= radius) point.addScaledVector(d < 0 ? before : after, d);
        else point.addScaledVector(before, -radius * (1 - t) ** 2).addScaledVector(after, radius * t * t);
        for (let j = 0; j <= count; j++) {
          const fold = arm ? 2.7 * Math.exp(-((d / 70) ** 2)) * Math.sin(distance * 0.24 + sin[j] * 3) : 0;
          const a = offset + (r + fold) * cos[j],
            b = (w + fold) * sin[j];
          p.setXYZ(
            i * stride + j,
            point.x + across.x * a + side.x * b,
            point.y + across.y * a + side.y * b,
            point.z + across.z * a + side.z * b,
          );
        }
      }
      p.needsUpdate = true;
      geo.computeVertexNormals();
      const normals = geo.attributes.normal;
      for (let i = 0; i < profile.length; i++) {
        const k = i * stride;
        n.fromBufferAttribute(normals, k)
          .add(tmp.fromBufferAttribute(normals, k + count))
          .normalize();
        normals.setXYZ(k, n.x, n.y, n.z);
        normals.setXYZ(k + count, n.x, n.y, n.z);
      }
      geo.computeBoundingSphere();
    };
  }
  return { jersey, flexible };
};
