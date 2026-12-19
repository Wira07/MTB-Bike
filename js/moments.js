// Waypoint samples belong to the same phase clock as the rider and camera.
Pacific.moments = [
  { phase: 0.055, segment: "Start · FEB UNIKU", km: 0, elev: 280, speed: 0, grade: 0 },
  { phase: 0.345, segment: "Keluar · Kampus", km: 0.4, elev: 282, speed: 16, grade: 1 },
  { phase: 0.48, segment: "Tanjakan · Hardtail", km: 2.4, elev: 395, speed: 24, grade: 5 },
  { phase: 0.71, segment: "Peloton · Komunitas", km: 8.6, elev: 540, speed: 31, grade: 2 },
  { phase: 0.866, segment: "Finis · Selebrasi", km: 12.4, elev: 615, speed: 26, grade: 3 },
];
Pacific.createMoments = function (scrollToProgress) {
  const { moments, ease, mix } = Pacific;
  const $ = (s) => document.querySelector(s);
  const caption = $("#rideCaption"),
    segment = $("#rideSegment"),
    stats = $("#rideStats"),
    callout = $("#rideCallout"),
    badge = callout.querySelector("span"),
    leader = callout.querySelector("polyline"),
    node = callout.querySelector("g"),
    mobile = matchMedia("(max-width:760px)");
  const set = (el, text) => {
    if (el.textContent !== text) el.textContent = text;
  };
  const fields = [
    ["Jarak", "km"],
    ["Elevasi", "m"],
    ["Kecepatan", "km/j"],
    ["Grade", "%"],
  ].map(([title, unit]) => {
    const item = document.createElement("div");
    item.innerHTML = "<dt>" + title + "</dt><dd><b></b> <small>" + unit + "</small></dd>";
    stats.append(item);
    return item.querySelector("b");
  });
  const map = $(".route-map"),
    shape = $("#profileShape"),
    dot = $("#routeDot"),
    mask = $("#routeMask");
  const length = shape.getTotalLength(),
    box = shape.ownerSVGElement.viewBox.baseVal;
  const buttons = moments.map((m, i) => {
    const point = shape.getPointAtLength(length * m.phase);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "ride-waypoint";
    button.style.left = (100 * point.x) / box.width + "%";
    button.style.top = (100 * point.y) / box.height + "%";
    button.dataset.title = m.segment;
    button.setAttribute("aria-label", "0" + (i + 1) + " · " + m.segment);
    button.onclick = () => scrollToProgress(Pacific.rideProgress(m.phase));
    map.append(button);
    return button;
  });
  const stops = [0, 0.195, 0.39, 0.569, 0.795];
  let selected = -1;
  function telemetry(phase) {
    const point = shape.getPointAtLength(length * phase);
    dot.setAttribute("cx", point.x);
    dot.setAttribute("cy", point.y);
    mask.setAttribute("width", point.x);
    const index = stops.findLastIndex((start) => phase >= start);
    if (index !== selected) {
      buttons[selected]?.removeAttribute("aria-current");
      selected = index;
      buttons[index].setAttribute("aria-current", "step");
      set(segment, moments[index].segment);
    }
    let j = 1;
    while (j < moments.length - 1 && phase > moments[j].phase) j++;
    const a = moments[j - 1],
      b = moments[j];
    const k = ease(j === 1 ? 0.19 : a.phase, b.phase, phase);
    const sample = (key) => mix(a[key], b[key], k);
    const grade = Math.round(sample("grade"));
    [
      sample("km").toFixed(1),
      sample("elev").toFixed(0),
      sample("speed").toFixed(0),
      (grade > 0 ? "+" : "") + grade,
    ].forEach((v, i) => set(fields[i], v));
  }
  // Coordinates relative to the corresponding moving group. The node is always
  // the physical target, only the label can move to stay inside the viewport.
  const notes = [
    [0, 0.073, "FEB · Universitas Kuningan", [-2580, 3910, -8860], "campus", -1],
    [0.079, 0.18, "Cek setang & rem", [-367, 431, 295], undefined, -1],
    [0.21, 0.305, "Mulai mengayuh", [100, -195, 90], undefined, 1],
    [0.313, 0.377, "Gapura FEB", [-6204, 2310, -1570], "campus", -1],
    [0.437, 0.532, "Rangka hardtail", [-98, 0, 30], undefined, 1],
    [0.586, 0.685, "Formasi komunitas", [-95, 820, 0], "peloton", 1],
    [0.693, 0.803, "Selebrasi bersama", [-365, 429, -294], undefined, -1],
    [0.836, 0.932, "Pacific MTB · 12,4 km", [83, -186, 74], undefined, 1],
  ];
  let dimensions;
  function update(t, plan, reduced, project) {
    const active = !document.fullscreenElement && t > 0.119 && t < 0.269;
    caption.hidden = !active;
    if (!active) {
      callout.hidden = true;
      caption.inert = true;
      return;
    }
    const phase = plan.phase;
    const alpha = ease(0.119, 0.134, t) - ease(0.261, 0.269, t);
    caption.style.opacity = alpha;
    caption.inert = alpha < 0.55;
    telemetry(phase);
    const note = notes.find(([a, b]) => phase >= a && phase <= b);
    callout.hidden = !note || reduced || mobile.matches;
    if (callout.hidden) return;
    const [a, b, title, coords, base, side] = note;
    const { x, y, width: w, height: h } = project(coords, base);
    if (x < 0 || x > w || y < 0 || y > h) {
      callout.hidden = true;
      return;
    }
    if (!dimensions || dimensions.note !== note || dimensions.w !== w || dimensions.h !== h) {
      set(badge, title);
      dimensions = { note, w, h, bw: badge.offsetWidth, bh: badge.offsetHeight };
    }
    const { bw, bh } = dimensions;
    const bx = side === 1 ? w * 0.95 - bw : w * 0.05;
    const by = Math.max(8, Math.min(h * 0.16, y - h * 0.145) - bh / 2);
    const edge = side === 1 ? bx : bx + bw,
      mid = by + bh / 2;
    const bend = edge - side * Math.min(45, Math.abs(edge - x) * 0.25);
    node.setAttribute("transform", "translate(" + x + " " + y + ")");
    leader.setAttribute("points", x + "," + y + " " + bend + "," + mid + " " + edge + "," + mid);
    badge.style.transform = "translate3d(" + bx + "px," + by + "px,0)";
    callout.style.opacity = alpha * (ease(a, a + 0.014, phase) - ease(b - 0.014, b, phase));
  }
  return { update };
};
