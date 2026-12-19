Pacific.defaultYaw = 0.405;
Pacific.defaultPitch = 0.128;
Pacific.createMotion = function (stage, model, studio) {
  const { bike, groups, centers, bounds, frontAxle, rearAxle } = model;
  const { mix, ease } = Pacific;
  const tau = Math.PI * 2;
  const poses = {
    // Intermediate exploded position (mm relative to the frame), final yaw and pitch.
    cockpit: [-616, 570, 20, 1.14, 0.49],
    seat: [320, 665, 5, 0.49, 0.49],
    post: [320, 400, 0, 0.32, 0.12],
    reflector: [610, 480, 90, -1.25, 0.16],
    bottle: [-46, 545, 250, 0.5, 0.18],
    cage: [159, 430, 225, -0.68, 0.23],
    front: [-1160, -95, -40, -0.35, 0.1],
    rear: [1160, -90, 40, 0.35, 0.1],
    fork: [-630, 120, 60, -0.75, 0.15],
    frame: [35, 0, 0, 0.48, 0.19],
    crank: [-280, -385, 210, 0.34, 0.16],
    chain: [235, -427, 105, -0.22, 0.14],
    cassette: [704, -240, 130, 0.55, 0.32],
    rotor_f: [-691, -366, -128, 0.42, 0.09],
    rotor_r: [699, -481, -102, -0.42, 0.09],
    caliper_f: [-800, -553, -115, 2.68, 0.24],
    caliper_r: [498, -620, -99, -2.68, 0.24],
    pedal_a: [-485, -618, 115, 0.61, 0.76],
    pedal_b: [-40, -644, -90, -0.61, 0.76],
    stand: [1110, -603, -80, -0.46, 0.17],
  };
  // Spread vertically while the wheels and frame are still large on portrait screens.
  const portraitPose = {
    // Horizontal and vertical offsets in model units, followed by relative scale.
    front: [-568, 696, 1],
    rear: [568, 696, 1],
    fork: [0, 661, 1],
    frame: [0, 22, 1.04],
    post: [518, 1220, 1.36],
    seat: [152, 1220, 1.77],
    reflector: [785, 1220, 2.95],
    cockpit: [-532, 1220, 1.08],
    crank: [-620, -535, 1.21],
    chain: [-75, -521, 0.97],
    cassette: [478, -603, 1.68],
    stand: [785, -593, 1.34],
    rotor_f: [-675, -995, 1.46],
    rotor_r: [-233, -995, 1.46],
    caliper_f: [226, -995, 2.8],
    caliper_r: [655, -995, 2.8],
    pedal_a: [-623, -1365, 1.76],
    pedal_b: [-190, -1365, 1.76],
    bottle: [219, -1344, 1.05],
    cage: [677, -1344, 1.31],
  };
  const mobileRows = [
    ["cockpit", "seat", "post", "reflector"],
    ["front", "fork", "frame", "rear"],
    ["crank", "chain", "cassette", "stand"],
    ["rotor_f", "rotor_r", "caliper_f", "caliper_r"],
    ["pedal_a", "pedal_b", "bottle", "cage"],
  ];
  const desktopRows = [
    ["cockpit", "bottle", "cage", "seat", "post", "reflector"],
    ["front", "fork", "frame", "rear"],
    ["rotor_f", "crank", "chain", "cassette", "rotor_r"],
    ["caliper_f", "pedal_a", "pedal_b", "caliper_r", "stand"],
  ];
  function layout(w, h) {
    const mobile = w <= 760 && h > 472;
    const short = h <= 472;
    const rows = mobile ? mobileRows : desktopRows;
    const weights = mobile ? [1, 1.2, 1, 1, 1] : [1, 1.6, 1, 1];
    const margin = w * (mobile ? 0.016 : 0.04);
    let y = short ? 38 : mobile ? 77 : Math.min(112, h * 0.167);
    const unit = (h - y - 46) / weights.reduce((a, b) => a + b, 0);
    const result = {};
    rows.forEach((row, r) => {
      const rh = weights[r] * unit,
        cw = (w - 2 * margin) / row.length;
      const imageH = rh - (short ? 17 : mobile ? 24 : 31);
      row.forEach((key, i) => {
        result[key] = {
          x: margin + cw * (i + 0.5),
          y: y + imageH / 2,
          w: cw * 0.88,
          h: imageH * 0.91,
          label: y + imageH + 1,
        };
      });
      y += rh;
    });
    return result;
  }

  // Project tyre contact patches onto the floor using the same camera as the bike.
  const floor = document.querySelector("#ground");
  const patches = Array.from({ length: 6 + model.peloton.roots.length }, () =>
    floor.appendChild(document.createElement("i")),
  );
  // Reuse the projection of the last rendered frame, including the area behind the nav.
  const projected = new T.Vector3();
  let width, height;
  function projectPoint(localXYZ, base = bike) {
    if (base === "campus") base = model.route.root;
    if (base === "peloton") base = model.peloton.roots[1];
    const p = projected.fromArray(localXYZ).applyMatrix4(base.matrixWorld).project(studio.camera);
    const extra = studio.camera.userData.overscan;
    return { x: ((1 + p.x) * width) / 2, y: ((1 - p.y) * (height + extra)) / 2 - extra, width, height };
  }
  function ground(px, opacity, stand) {
    floor.style.opacity = opacity;
    if (!opacity) return;
    function project(x, z = 0, base = bike) {
      return projectPoint([x, 350 - model.wheelRadius - 505, z], base);
    }
    const left = project(frontAxle),
      right = project(rearAxle);
    const dx = right.x - left.x,
      dy = right.y - left.y;
    const angle = Math.atan2(dy, dx);
    function patch(i, p, width, height, strength, rotation) {
      const el = patches[i];
      el.style.width = width + "px";
      el.style.height = Math.max(3, height) + "px";
      el.style.transform =
        "translate(" + p.x + "px," + p.y + "px) translate(-50%,-50%) rotate(" + rotation + "rad)";
      el.style.opacity = strength;
    }
    // Foreshorten the floor shadows together with the bicycle when facing the camera.
    const span = Math.hypot(dx, dy);
    const along = Math.min(px, span / (rearAxle - frontAxle));
    patch(0, project(0, -45), span + 96 * px + 924 * along, 154 * px, 0.26, angle);
    for (const [i, p] of [
      [1, left],
      [3, right],
    ]) {
      patch(i, p, 64 * px + 516 * along, 72 * px, 0.43, angle);
      patch(i + 1, p, 40 * px + 172 * along, 24 * px, 0.83, angle);
    }
    patch(5, project(365, -130), 104 * px, 19 * px, 0.65 * stand, 0);
    if (stage.classList.contains("software")) {
      // The fallback draws a flat highway. Keep its verge behind even the farthest tyres.
      let edge = Math.min(left.y, right.y) - 165 * px;
      model.peloton.roots.forEach((root, i) => {
        patches[6 + i].hidden = !root.visible;
        if (!root.visible) return;
        const a = project(frontAxle, 0, root),
          b = project(rearAxle, 0, root);
        edge = Math.min(edge, a.y - 115 * px, b.y - 115 * px);
        const cx = (a.x + b.x) / 2,
          cy = (a.y + b.y) / 2;
        patch(
          6 + i,
          { x: cx, y: cy },
          Math.hypot(a.x - b.x, a.y - b.y) * 1.48,
          94 * px,
          0.58,
          Math.atan2(b.y - a.y, b.x - a.x),
        );
      });
      stage.style.setProperty("--verge", "calc(var(--nav-height) + " + edge + "px)");
    }
  }

  const axle = { front: frontAxle, rotor_f: frontAxle, rear: rearAxle, rotor_r: rearAxle, cassette: rearAxle };
  const zAxis = new T.Vector3(0, 0, 1);
  const pivot = new T.Vector3();
  function revolve(position, x, y, angle) {
    pivot.set(x, y, 0);
    position.sub(pivot).applyAxisAngle(zAxis, angle).add(pivot);
  }
  function fit(key, yaw, tilt, w, h) {
    const [x, y, z] = bounds[key],
      c = Math.abs(Math.cos(yaw)),
      s = Math.abs(Math.sin(yaw));
    const dx = c * x + s * z;
    const dy = Math.abs(Math.cos(tilt)) * y + Math.abs(Math.sin(tilt)) * (s * x + c * z);
    return Math.min(w / dx, h / dy, Math.max(w, h) / Math.max(x, y, z));
  }

  // Every pose is a pure function of scroll position, including reverse travel.
  function render(t, orbit, cells, reduced, drive, partsOrbit) {
    const w = stage.clientWidth,
      h = stage.clientHeight;
    const mobile = w <= 760 && h > 472,
      full = document.fullscreenElement === stage;
    const center = ease(0.005, 0.115, t);
    const release = ease(0.283, 0.61, t);
    const gallery = ease(0.6, 0.93, t);
    const plan = Pacific.ridePlan(t, reduced);
    const { outdoor, rider, pack, cheer, phase, distance } = plan;
    // Keep the crank still until the rider is seated. The wheels and road share one distance.
    const ride = reduced ? 0 : 10 * distance;
    // Remove only the residual fraction of a manual pedal turn before mounting.
    const crank =
        Math.atan2(Math.sin(drive.turns * tau), Math.cos(drive.turns * tau)) * (1 - ease(0.069, 0.118, t)) +
        ride * tau,
      wheel = (crank * 42) / 22;
    const fold = Math.max(drive.speed, ease(0.015, 0.088, t)) * (1 - ease(0.33, 0.48, t));
    const zoom = mix(orbit.zoom, 1, center);
    const heroScale = full
      ? Math.min((w * 0.93) / 1870, (h * 0.87) / 1100)
      : mobile
        ? Math.min((w * 0.904) / 1860, Math.max(125, h - 350) / 1120)
        : Math.min((w * 0.6) / 1860, (h - (h <= 472 ? 102 : 214)) / 1110);
    const rideScale = Math.min((w * 0.86) / 1860, (h * 0.79) / 1150);
    const portrait = mobile && h > 1.22 * w;
    const midScale = portrait
      ? Math.min(w / 1990, (h - 130) / 3100)
      : Math.min((w * 0.94) / 3110, (h - 133) / 1580);
    const gridScale = Math.min(w / 2350, h / 1560);
    // Resolve manual orbits to the nearest view. A turn accumulated by dragging
    // in the studio must never be replayed as the road comes into view.
    const manual = Math.atan2(Math.sin(orbit.yaw), Math.cos(orbit.yaw));
    const court = center * (1 - ease(reduced ? 0.23 : 0.329, reduced ? 0.32 : 0.407, phase));
    const rideAngle = reduced
      ? 0
      : 0.255 * (ease(0.193, 0.344, phase) - ease(0.249, 0.318, t)) +
        0.63 * (ease(0.217, 0.338, phase) - ease(0.347, 0.465, phase));
    const yaw =
      Pacific.defaultYaw * (1 - release) +
      manual * (1 - center) +
      rideAngle -
      (reduced ? 0.28 : 0.31) * court +
      (portrait && !reduced ? 0.45 * pack : 0);
    const tilt =
      mix(Pacific.defaultPitch + orbit.pitch, 0.138, center) - 0.055 * court + (portrait ? 0.165 : 0.066) * pack;
    // The court needs extra vertical space above the helmet for the arched lettering.
    const strip = w <= 760;
    const headroom = strip ? 32 : h <= 422 ? 38 : Math.max(54, h * 0.098);
    const footroom = strip ? (h < 452 ? 58 : 91) : Math.max(72, h * 0.113);
    const available = h - headroom - footroom;
    const soloScale = Math.min((w * 0.966) / 1900, (h * 0.799) / 1810, strip ? available / 1810 : Infinity);
    const closeScale = Math.min(w / (portrait ? 575 : 1030), h / 689);
    const bunchScale = Math.min(w / (portrait ? 3580 : 6950), available / 2190);
    const finalScale = Math.min(w / (portrait ? 772 : 1700), h / 1130);
    let px = mix(heroScale * zoom, soloScale, center);
    const courtScale = Math.min(w / (portrait ? 3100 : 4410), (h - footroom) / 3590);
    // Frame the crossbeam from below as the front wheel reaches the threshold.
    const gateShot = reduced ? 0 : ease(0.239, 0.323, phase) - ease(0.348, 0.406, phase);
    px = mix(px, courtScale * (1 - 0.137 * gateShot), court);
    px = mix(px, closeScale, plan.detail);
    px = mix(px, finalScale, plan.finale);
    // Pull back as the first riders approach the edges. Keep the wide shot
    // until their helmets clear the corners on the way out.
    const wide = 1 - (1 - pack) ** 4;
    px = mix(px, bunchScale, wide);
    px = mix(px, rideScale, ease(0.263, 0.301, t));
    px = mix(mix(px, midScale, release), gridScale, gallery);
    // Reframe about the projected wheelbase as the nearer wheel changes during an orbit.
    const sin = Math.sin(yaw),
      cos = Math.cos(yaw);
    const halfSpan = (rearAxle - frontAxle) / 2;
    const foreshortening = (halfSpan * (halfSpan + model.wheelRadius)) / studio.camera.position.z;
    const offset = cos * (foreshortening * sin - (frontAxle + rearAxle) / 2);
    const origin = mobile || full ? 0.5 : 0.666;
    const framing = mix(mix(origin, mobile ? 0.5 : 0.535, center), 0.5, Math.max(wide, plan.finale, plan.detail));
    const cx =
      mix(framing, portrait ? 0.478 : 0.527, court) * w +
      px * (mix(offset, 65, plan.detail) * (1 - wide) * (1 - release));
    const startY = mobile ? h / 2 + 42 : (h - (h <= 472 ? 72 : 65)) / 2;
    const lift = mobile ? 0 : px * 88 * sin * sin;
    const groupY = headroom + available / 2;
    let cy = mix(full ? h / 2 : startY - lift, (strip ? groupY : h * 0.485) + px * 357, center);
    cy = mix(cy, (h - footroom) * 0.53 + px * 1026 + 0.055 * h * gateShot, court);
    // Clear the front tyre from the instruments while the rider is head-on.
    cy -= h * 0.075 * (ease(0.327, 0.38, phase) - ease(0.388, 0.436, phase)) * (reduced ? 0 : 1);
    cy = mix(cy, h * 0.5 + px * (portrait ? 15 : -28), plan.detail);
    cy = mix(cy, h * 0.47, plan.finale);
    cy = mix(cy, groupY + (portrait ? available * 0.055 : 0) + px * 464, wide);
    // Reacquire the rider as the camera leaves the drivetrain close-up.
    // At the finish the focus is the bike itself, so keep the tyres above the HUD.
    if (!reduced && pack > 0 && pack < 1) {
      cy += Math.min(w * 0.105, h * 0.18) * Math.sin(Math.PI * wide) * (1 - plan.finale);
    }
    cy = mix(cy, h / 2, ease(0.263, 0.301, t)) + mix(0, mobile ? 16 : 29, release);
    bike.rotation.set(tilt * (1 - gallery), yaw * (1 - gallery), 0);
    model.daylight = outdoor;
    // No slip at the tyres. Road travel equals the wheel angle times the rolling radius.
    const travel = reduced ? 0 : ride * tau * (42 / 22) * model.wheelRadius;
    model.peloton(pack, crank, wheel, phase, portrait, reduced, yaw, plan.campus, travel, plan.turn);
    model.route(outdoor, travel, yaw, reduced ? 0 : distance, pack, plan.campus, plan.turn);
    const look = reduced ? 0.23 : 0.065 + 0.56 * plan.check + 0.41 * cheer;
    model.poseRider(rider, crank, look, cheer, plan.mount, plan.check);
    model.moveChain(crank);
    model.showCables(t < 0.267);

    for (const [key, g] of Object.entries(groups)) {
      const [x, y, z, ry, rx] = poses[key],
        cell = cells[key];
      const partYaw = ry + partsOrbit.yaw,
        partTilt = rx + partsOrbit.pitch;
      const delay = key === "frame" ? 0.08 : key === "cockpit" ? -0.055 : key.startsWith("pedal") ? -0.015 : 0;
      const open = ease(0.32 + delay, 0.61, t);
      g.visible = true;
      g.position.fromArray(centers[key]);
      let spin = 0;
      if (key in axle) {
        spin = wheel;
        revolve(g.position, axle[key], 350, wheel);
      } else if (key === "crank" || key.startsWith("pedal")) {
        revolve(g.position, 100, 310, crank);
        if (key === "crank") {
          // Align the crank for the catalogue only after the pedals have detached.
          spin = crank - open * Math.atan2(Math.sin(crank), Math.cos(crank));
        }
      } else if (key === "stand") {
        spin = fold * 1.47;
        revolve(g.position, 355, 333, spin);
      }
      g.position.y -= 505;
      const mid = portrait && portraitPose[key];
      if (mid) g.position.lerp(pivot.set(mid[0], mid[1], z * 0.4), open);
      else g.position.lerp(pivot.set(x, y, z), open);
      const gridX = (cell.x - cx) / px,
        gridY = (cy - cell.y) / px;
      g.position.lerp(pivot.set(gridX, gridY, 0), gallery);
      // Let the head tube pass to the right of the fork as the two move into the same row.
      if (portrait && key === "frame") g.position.x += Math.sin(gallery * Math.PI) * 78;
      if (key === "stand" && !mobile) g.position.x += Math.sin(gallery * Math.PI) * 115;
      if (key === "cockpit") g.position.y -= Math.sin(gallery * Math.PI) * 31;
      g.rotation.set(partTilt * open, partYaw * open, spin);
      const end = fit(key, partYaw, partTilt, cell.w, cell.h) / gridScale;
      const midSize = mid ? mid[2] : key === "stand" ? 0.69 : key === "chain" ? 0.88 : 1;
      const resize = portrait && key === "frame" ? ease(0.57, 0.765, t) : gallery;
      g.scale.setScalar(mix(mix(1, midSize, open), end, resize));
    }
    const lightX = Math.round((cx * 1000) / w) / 10 + "%";
    if (stage.style.getPropertyValue("--spot-x") !== lightX) stage.style.setProperty("--spot-x", lightX);
    studio.render(stage, px, cx, cy, t > 0.49);
    width = w;
    height = h;
    ground(px, 1 - ease(0.29, 0.42, t), 1 - fold);
    return plan;
  }

  // Fit the visible silhouette. An axis-aligned box overestimates the height of a
  // swept handlebar, and a fixed zoom clips the frame as it turns on narrow screens.
  const sample = new T.Vector3();
  function projectedBounds(group) {
    let left = Infinity,
      right = -Infinity,
      bottom = Infinity,
      top = -Infinity;
    const distance = studio.camera.position.z;
    for (const m of group.children) {
      if (!m.visible) continue;
      const positions = m.geometry.attributes.position;
      const stride = Math.max(1, Math.floor(positions.count / 900));
      for (let i = 0; i < positions.count; i += stride) {
        sample.fromBufferAttribute(positions, i).applyQuaternion(group.quaternion);
        const f = distance / (distance - sample.z),
          x = sample.x * f,
          y = sample.y * f;
        left = Math.min(left, x);
        right = Math.max(right, x);
        bottom = Math.min(bottom, y);
        top = Math.max(top, y);
      }
    }
    return { width: right - left, height: top - bottom, x: (right + left) / 2, y: (top + bottom) / 2 };
  }
  function detail(host, key, orbit) {
    const w = host.clientWidth,
      h = host.clientHeight;
    model.peloton(0);
    model.poseRider(0);
    model.route(0);
    model.daylight = 0;
    model.showCables(false);
    bike.rotation.set(0, 0, 0);
    for (const [k, g] of Object.entries(groups)) g.visible = k === key;
    const g = groups[key];
    g.position.set(0, 0, 0);
    g.scale.setScalar(1);
    const yaw = poses[key][3] + orbit.yaw,
      pitch = poses[key][4] + orbit.pitch;
    g.rotation.set(pitch, yaw, 0);
    const box = projectedBounds(g);
    // Bound magnification using physical size to keep perspective during a full orbit.
    const sizeLimit = (0.86 * Math.max(w, h)) / Math.max(...bounds[key]);
    const px = orbit.zoom * Math.min((0.81 * w) / box.width, (0.76 * h) / box.height, sizeLimit);
    studio.render(host, px, w / 2 - box.x * px, h / 2 + box.y * px);
  }
  return { layout, render, detail, projectPoint };
};
