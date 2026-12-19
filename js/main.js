(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (a, b, x) => {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  Object.assign(Pacific, { mix, ease });
  Pacific.graphics.wordmark($("#brandName"));
  const parts = Pacific.parts;
  const stage = $("#stage"),
    labels = $("#labels"),
    sheet = $("#partSheet"),
    dialog = $("#meshDialog"),
    detailStage = $("#detailStage");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const homeView = () => ({ yaw: 0, pitch: 0, zoom: 1 });
  const orbit = homeView(),
    target = homeView(),
    partsOrbit = homeView(),
    partsTarget = homeView(),
    detail = homeView(),
    detailTarget = homeView();
  let progress = 0,
    glide = 0,
    goal = 0,
    frameId = 0,
    last = 0,
    drag = null;
  let cells,
    showLabels = true,
    selected = parts[0],
    detailZoom = 1;
  let lookX = 0,
    lookY = 0;
  let rotating = false;
  const drive = { playing: false, speed: 0, turns: 0 };
  const preview = $("#preview");
  let stageDirty = true;
  const model = Pacific.createBike();
  const asset = Pacific.finishPicker(model, () => {
    tour.refreshGallery();
    catalog.refresh();
    if (!$("#detailImage").hidden) $("#detailImage").src = asset(selected.key);
    stageDirty = true;
    schedule();
  });
  const catalog = Pacific.createCatalog(parts, asset, openDetails);
  model.poseRider = model.attachRider(() => {
    stageDirty = true;
    schedule();
  });
  model.peloton = Pacific.createPeloton(model);
  model.route = Pacific.createRoute(model);
  const studio = Pacific.createStudio(stage, model, schedule);
  const motion = Pacific.createMotion(stage, model, studio);
  const rideCaption = $("#rideCaption");
  const track = $("#profileShape");
  const trackLength = track.getTotalLength();
  const hero = [$("#heroCopy"), $("#bottom"), $("#hint"), $(".meta")];
  let fixedView = false;
  const tour = Pacific.createTour({
    asset,
    openPart,
    setView(yaw, pitch) {
      fixedView = true;
      lookX = lookY = 0;
      const delta = yaw - Pacific.defaultYaw - target.yaw;
      target.yaw += Math.atan2(Math.sin(delta), Math.cos(delta));
      target.pitch = pitch - Pacific.defaultPitch;
      target.zoom = 1;
      schedule();
    },
  });
  const foot = $("#anatomyFoot");
  const behavior = () => (reduced.matches ? "instant" : "smooth");

  const shortNames = {
    frame: "Rangka",
    fork: "Fork",
    front: "Roda depan",
    rear: "Roda blkg",
    cockpit: "Setang",
    seat: "Sadel",
    post: "Seatpost",
    reflector: "Reflektor",
    crank: "Crankset",
    chain: "Rantai",
    cassette: "Sprocket",
    rotor_f: "Rotor D",
    rotor_r: "Rotor B",
    caliper_f: "Kaliper D",
    caliper_r: "Kaliper B",
    pedal_a: "Pedal 1",
    pedal_b: "Pedal 2",
    bottle: "Botol",
    cage: "Dudukan",
    stand: "Standar",
  };
  const partLabels = parts.map((p, i) => {
    const b = document.createElement("button");
    b.className = "partlabel";
    b.innerHTML =
      String(i + 1).padStart(2, "0") +
      '<span class="label-name"> · ' +
      p.name +
      '</span><span class="label-short"> · ' +
      (shortNames[p.key] || p.name) +
      "</span>";
    b.title = p.name;
    b.setAttribute("aria-label", p.name);
    b.onclick = () => openDetails(p);
    labels.append(b);
    return { p, b };
  });

  // Scroll sets a target only. One frame loop interpolates all camera and mechanical motion.
  function schedule() {
    if (!frameId) frameId = requestAnimationFrame(draw);
  }
  function draw(now) {
    frameId = 0;
    const dt = last ? Math.min(100, now - last) : 16;
    last = now;
    let moving = false;
    function approach(value, end, time, tolerance = 0.00035) {
      if (reduced.matches || Math.abs(end - value) < tolerance) return end;
      moving = true;
      return mix(value, end, 1 - Math.exp(-dt / time));
    }
    if (dialog.open && rotating) {
      detailTarget.yaw += dt * 0.00061;
      moving = true;
    }
    const inline = sheet.open && !preview.hidden && !dialog.open;
    const view = dialog.open || inline ? detail : orbit;
    const destination = dialog.open || inline ? detailTarget : target;
    const parallax =
      fixedView || reduced.matches || dialog.open || inline || drag ? 0 : 1 - ease(0, 0.15, progress);
    view.yaw = approach(view.yaw, destination.yaw + lookX * parallax, drag ? 23 : 95);
    view.pitch = approach(view.pitch, destination.pitch + lookY * parallax, drag ? 23 : 95);
    view.zoom = approach(view.zoom, destination.zoom, 72);
    partsOrbit.yaw = approach(partsOrbit.yaw, partsTarget.yaw, drag ? 23 : 95);
    partsOrbit.pitch = approach(partsOrbit.pitch, partsTarget.pitch, drag ? 23 : 95);
    if (dialog.open) {
      motion.detail(detailStage, selected.key, detail);
    } else {
      const before = progress;
      // Two short filters soften the start and stop of each mouse-wheel step.
      // Both settle exactly on the scroll target, also when reversing direction.
      glide = approach(glide, goal, 58, 0.000012);
      progress = approach(progress, glide, 64, 0.000012);
      if (drive.playing && (progress > 0.07 || (reduced.matches && goal !== 0))) toggleRide(false);
      drive.speed = approach(drive.speed, drive.playing ? 1 : 0, 135);
      if (drive.speed) {
        drive.turns += (drive.speed * dt) / 1800;
        moving = true;
      }
      if (inline) {
        motion.detail(preview, selected.key, detail);
        stageDirty = true;
      }
      if (!inline || stage.getBoundingClientRect().bottom > 0) {
        motion.render(progress, orbit, cells, reduced.matches, drive, partsOrbit);
        stageDirty = false;
      }
      if (before !== progress || !document.body.dataset.exploded) updateText(progress);
    }
    if (moving) schedule();
    else last = 0;
  }
  function toggleRide(play) {
    drive.playing = play;
    $("#pedal").setAttribute("aria-pressed", String(play));
    $("#pedal span").textContent = play ? "Jeda" : "Kayuh";
    schedule();
  }
  $("#pedal").onclick = () => toggleRide(!drive.playing);

  function fade(node, opacity) {
    node.style.opacity = opacity;
    node.inert = opacity < 0.65;
  }
  function updateText(t) {
    const intro = 1 - ease(0.005, 0.084, t);
    const gallery = ease(0.81, 0.94, t);
    tour.backdrop(t, reduced.matches);
    for (const node of hero) fade(node, intro);
    $("#anatomyHead").style.opacity = ease(0.42, 0.57, t);
    fade(rideCaption, ease(0.122, 0.143, t) - ease(0.249, 0.263, t));
    if (t > 0.122 && t < 0.257) {
      const point = track.getPointAtLength(trackLength * clamp((t - 0.13) / 0.13));
      $("#routeDot").setAttribute("cx", point.x);
      $("#routeDot").setAttribute("cy", point.y);
      $("#routeMask").setAttribute("width", point.x);
    }
    fade(foot, gallery);
    fade(labels, showLabels ? gallery : 0);
    const percent = Math.round(100 * ease(0.265, 0.93, t));
    $("#percent").textContent = percent;
    $("#progress").style.transform = "scaleX(" + t + ")";
    document.body.dataset.exploded = percent;
  }
  const journey = $("#journey");
  const travel = () => Math.max(1, journey.offsetHeight - $("#pin").offsetHeight);
  const start = () => journey.getBoundingClientRect().top + scrollY - $("header").offsetHeight;
  function scrollToProgress(t) {
    window.scrollTo({ top: start() + travel() * t, behavior: behavior() });
  }
  function onScroll() {
    if (stageDirty && stage.getBoundingClientRect().bottom > 0) schedule();
    const next = document.fullscreenElement === stage ? 0 : Pacific.chapter(clamp((scrollY - start()) / travel()));
    tour.onScroll(next);
    if (goal !== next) {
      goal = next;
      schedule();
    }
  }
  function resize() {
    stageDirty = true;
    document.documentElement.style.setProperty("--nav-height", $("header").offsetHeight + "px");
    cells = motion.layout(stage.clientWidth, stage.clientHeight);
    for (const { p, b } of partLabels) {
      const cell = cells[p.key];
      b.style.left = cell.x + "px";
      b.style.top = cell.label + "px";
    }
    onScroll();
    schedule();
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", resize);
  document.addEventListener("fullscreenchange", resize);
  reduced.addEventListener("change", schedule);
  for (const a of document.querySelectorAll('a[href="#anatomy"],a[href="#home"],a[href="#ride"]')) {
    a.onclick = (event) => {
      event.preventDefault();
      scrollToProgress(a.hash === "#home" ? 0 : a.hash === "#ride" ? Pacific.rideStop : 1);
    };
  }
  function reset(view) {
    lookX = lookY = 0;
    Object.assign(view, homeView());
    schedule();
  }
  $("#assemble").onclick = () => scrollToProgress(0);
  $("#orbitReset").onclick = () => reset(partsTarget);
  $("#reset").onclick = () => {
    toggleRide(false);
    drive.turns = drive.speed = 0;
    fixedView = false;
    tour.markView("angle");
    reset(target);
  };
  $("#labelsToggle").onclick = () => {
    showLabels = !showLabels;
    updateText(progress);
    $("#labelsToggle").setAttribute("aria-pressed", String(showLabels));
    schedule();
  };
  function zoom(view, by) {
    view.zoom = clamp(view.zoom + by, 0.6, view === target ? 1.55 : 2.4);
    schedule();
  }
  $("#less").onclick = () => zoom(target, -0.12);
  $("#more").onclick = () => zoom(target, 0.12);
  $("#full").hidden = !document.fullscreenEnabled;
  $("#full").onclick = () =>
    stage.requestFullscreen().catch(() => {
      $("#full").hidden = true;
    });
  $("#meshOpen").onclick = () => {
    tour.markView(null);
    target.yaw += Math.PI / 3;
    schedule();
    stage.focus({ preventScroll: true });
  };

  function openDetails(part) {
    select(part);
    previewMode(false);
    sheet.showModal();
    sheet.scrollTop = 0;
    schedule();
  }
  $("#sheetPrev").onclick = () => select(catalog.next(selected, -1));
  $("#sheetNext").onclick = () => select(catalog.next(selected, 1));
  sheet.addEventListener("close", resize);
  function select(p) {
    if (selected !== p) {
      Object.assign(detail, homeView());
      Object.assign(detailTarget, homeView());
    }
    selected = p;
    for (const item of partLabels) item.b.classList.toggle("selected", item.p === p);
    detailZoom = 1;
    catalog.describe(p);
    $("#inspectTitle").textContent = p.name;
    $("#inspectSummary").textContent = preview.hidden ? "Gambar studio" : "Geser model untuk memutar.";
    $("#inspectFunction").textContent = p.fn;
    $("#inspectNote").textContent = p.note;
    if (!$("#detailImage").hidden) $("#detailImage").src = asset(p.key);
    $("#detailImage").alt = p.name;
    applyZoom();
    schedule();
  }
  function applyZoom() {
    $("#detailImage").style.transform = `scale(${detailZoom})`;
  }
  function previewMode(useImage) {
    preview.hidden = useImage;
    $("#detailImage").hidden = !useImage;
    if (useImage) $("#detailImage").src = asset(selected.key);
    $("#showImage").setAttribute("aria-pressed", String(useImage));
    $("#showModel").setAttribute("aria-pressed", String(!useImage));
    $("#inspectSummary").textContent = useImage ? "Gambar studio" : "Geser model untuk memutar.";
    schedule();
  }
  $("#showImage").onclick = () => previewMode(true);
  $("#showModel").onclick = () => previewMode(false);
  $("#inspectPlus").onclick = () => {
    if (!preview.hidden) return zoom(detailTarget, 0.18);
    detailZoom = clamp(detailZoom + 0.2, 0.65, 2);
    applyZoom();
  };
  $("#inspectMinus").onclick = () => {
    if (!preview.hidden) return zoom(detailTarget, -0.18);
    detailZoom = clamp(detailZoom - 0.2, 0.65, 2);
    applyZoom();
  };
  $("#inspectReset").onclick = () => {
    if (!preview.hidden) return reset(detailTarget);
    detailZoom = 1;
    applyZoom();
  };
  $("#inspectLocate").onclick = () => {
    sheet.close();
    showLabels = true;
    updateText(progress);
    $("#labelsToggle").setAttribute("aria-pressed", "true");
    scrollToProgress(1);
  };
  const root = document.documentElement;
  try {
    const t = localStorage.getItem("pacific-theme");
    if (t === "dark" || t === "light") root.dataset.theme = t;
  } catch {}
  $("#theme").onclick = () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    try {
      localStorage.setItem("pacific-theme", root.dataset.theme);
    } catch {}
    schedule();
  };

  function openPart(part) {
    if (!part) return;
    if (drive.playing) toggleRide(false);
    select(part);
    $("#meshTitle").textContent = part.name;
    const paintable = part.key === "frame" || part.key === "fork";
    const single = sheet.open && $("#sheetNext").disabled;
    $("#prevPart").disabled = $("#nextPart").disabled = single;
    $("#partFinishes").hidden = !paintable;
    $("#partHint").hidden = paintable;
    setSpin(false);
    if (!dialog.open) dialog.showModal();
    reset(detailTarget);
    Object.assign(detail, homeView());
    detailStage.focus({ preventScroll: true });
  }
  function nextPart(delta) {
    openPart(catalog.next(selected, delta));
  }
  $("#meshPart").onclick = () => openPart(selected);
  $("#meshClose").onclick = () => dialog.close();
  $("#prevPart").onclick = () => nextPart(-1);
  $("#nextPart").onclick = () => nextPart(1);
  $("#partMinus").onclick = () => zoom(detailTarget, -0.18);
  $("#partPlus").onclick = () => zoom(detailTarget, 0.18);
  function setSpin(active) {
    rotating = active;
    $("#partSpin").setAttribute("aria-pressed", String(active));
    $("#partSpin span").textContent = active ? "Jeda" : "Putar 360\u00b0";
    if (!active) detailTarget.yaw = detail.yaw;
    schedule();
  }
  $("#partSpin").onclick = () => setSpin(!rotating);
  $("#partReset").onclick = () => {
    setSpin(false);
    reset(detailTarget);
  };
  dialog.addEventListener("close", () => {
    setSpin(false);
    resize();
  });

  function controls(host, defaultView) {
    const activeView = () => (host === stage && progress >= 0.5 ? partsTarget : defaultView);
    host.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || !e.isPrimary || e.target.closest("button")) return;
      if (rotating && host === detailStage) setSpin(false);
      const view = activeView();
      drag = { view, id: e.pointerId, x: e.clientX, y: e.clientY, yaw: view.yaw, pitch: view.pitch, moved: false };
      lookX = lookY = 0;
      host.setPointerCapture(e.pointerId);
    });
    host.addEventListener("pointermove", (e) => {
      if (!drag) {
        if (host !== stage || fixedView || e.pointerType !== "mouse" || reduced.matches || progress > 0.15) return;
        lookX = (e.clientX / innerWidth - 0.5) * 0.125;
        lookY = (e.clientY / innerHeight - 0.5) * 0.062;
      } else {
        if (drag.id !== e.pointerId) return;
        const view = drag.view;
        const dx = e.clientX - drag.x,
          dy = e.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) > 5) {
          drag.moved = true;
          if (view === target) tour.markView(null);
        }
        if (!drag.moved) return;
        view.yaw = drag.yaw + dx * 0.009;
        view.pitch = host === stage ? clamp(drag.pitch + dy * 0.005, -0.34, 0.58) : drag.pitch + dy * 0.009;
      }
      schedule();
    });
    host.addEventListener("pointerup", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved && host === stage && !document.fullscreenElement) {
        const key = studio.pick(e.clientX, e.clientY);
        let part = parts.find((p) => p.key === key);
        // In the final layout, allow taps between spokes or just beside a narrow handlebar.
        if (!part && progress >= 0.93) {
          const rect = stage.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          part = parts.find(({ key }) => {
            const cell = cells[key];
            return Math.abs(x - cell.x) <= cell.w / 2 && Math.abs(y - cell.y) <= cell.h / 2;
          });
        }
        if (part) openPart(part);
      }
      drag = null;
    });
    for (const name of ["pointercancel", "lostpointercapture"]) {
      host.addEventListener(name, () => {
        drag = null;
      });
    }
    host.addEventListener("keydown", (e) => {
      if (rotating && host === detailStage) setSpin(false);
      const view = activeView();
      if (e.key === "ArrowLeft") view.yaw -= 0.22;
      else if (e.key === "ArrowRight") view.yaw += 0.22;
      else if (e.key === "ArrowUp") view.pitch -= 0.08;
      else if (e.key === "ArrowDown") view.pitch += 0.08;
      else if (e.key === "+" || e.key === "=") zoom(view, 0.12);
      else if (e.key === "-") zoom(view, -0.12);
      else return;
      if (host === stage) {
        if (view === target && e.key.startsWith("Arrow")) tour.markView(null);
        view.pitch = clamp(view.pitch, -0.34, 0.58);
      }
      e.preventDefault();
      schedule();
    });
  }
  controls(stage, target);
  controls(detailStage, detailTarget);
  controls(preview, detailTarget);
  select(parts[0]);
  resize();
  progress = glide = goal;
  if (location.hash === "#anatomy" || location.hash === "#ride") {
    scrollToProgress(location.hash === "#ride" ? Pacific.rideStop : 1);
  }
})();
