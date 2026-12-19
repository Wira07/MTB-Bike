Pacific.createStudio = function (stage, model, refresh) {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 100, 14000);
  const distance = 4800;
  camera.position.z = distance;
  scene.add(model.bike);
  const ray = new T.Raycaster();
  let surface, width, height;
  const header = document.querySelector("header");
  const preview = document.querySelector("#preview");
  const previewContext = preview.getContext("2d");

  // Broad overhead softbox, two strip lights and a warm bounce from the floor.
  function environment(renderer) {
    const w = 512,
      h = 256;
    const data = new Float32Array(w * h * 4);
    const soft = (x, radius) => Math.exp(-((x / radius) ** 4));
    for (let y = 0, i = 0; y < h; y++) {
      const lat = Math.PI * (y / h - 0.5);
      for (let x = 0; x < w; x++) {
        const lon = 2 * Math.PI * (x / w - 0.5);
        const a = Math.cos(lon) * Math.cos(lat),
          b = Math.sin(lat),
          c = Math.sin(lon) * Math.cos(lat);
        const top = b > 0 ? 5 * soft(a, 0.86) * soft(c + 0.12, 0.3) : 0;
        const key = c > 0 ? 4.8 * soft(a + 0.46, 0.42) * soft(b - 0.56, 0.17) : 0;
        const rim = c < 0 ? 7 * soft(a - 0.48, 0.2) * soft(b - 0.32, 0.5) : 0;
        const strip = a > 0 ? 3 * soft(c - 0.36, 0.09) * soft(b - 0.22, 0.58) : 0;
        const room = 0.045 + 0.27 * Math.max(0, -b) + 0.17 * Math.max(0, b) + strip;
        data[i++] = room + top + key + rim * 0.79;
        data[i++] = room + top + key * 0.95 + rim * 0.91;
        data[i++] = room + top * 1.04 + key * 0.86 + rim;
        data[i++] = 1;
      }
    }
    const hdr = new T.DataTexture(data, w, h, T.RGBAFormat, T.FloatType);
    hdr.mapping = T.EquirectangularReflectionMapping;
    hdr.needsUpdate = true;
    const pm = new T.PMREMGenerator(renderer);
    scene.environment = pm.fromEquirectangular(hdr).texture;
    scene.environmentIntensity = 0.87;
    pm.dispose();
    hdr.dispose();
  }

  function webGL() {
    const r = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    r.setClearColor(0, 0);
    r.outputColorSpace = T.SRGBColorSpace;
    r.toneMapping = T.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.02;
    environment(r);
    scene.add(new T.HemisphereLight(0xf8faff, 0xa99b88, 0.55));
    const sun = new T.Color(0xffdbac);
    const key = new T.DirectionalLight(0xfff5e7, 2.1);
    key.position.set(-1400, 2260, 1580);
    scene.add(key);
    const back = new T.DirectionalLight(0xe7efff, 2.7);
    back.position.set(1, 1.4, -1.55);
    scene.add(back);
    const edge = new T.DirectionalLight(0xd5e6ff, 0.62);
    edge.position.set(3, 0.85, 1.12);
    scene.add(edge);
    r.shadowMap.enabled = true;
    key.castShadow = true;
    const resolution = stage.clientWidth < 760 ? 1024 : 1536;
    key.shadow.mapSize.set(resolution, resolution);
    Object.assign(key.shadow.camera, { left: -1150, right: 1150, top: 1150, bottom: -1150, near: 800, far: 5500 });
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.normalBias = 1.65;
    key.shadow.bias = -0.00014;
    key.shadow.radius = 2;
    // The shadow camera follows the lead bike. More distant riders have their own
    // soft tyre contacts on the road outside this light's projection.
    for (const { mesh, k } of model.meshes) {
      mesh.castShadow = mesh.receiveShadow = k !== "peloton" && !mesh.material.transparent;
    }
    const canvas = r.domElement;
    canvas.addEventListener(
      "webglcontextlost",
      (event) => {
        event.preventDefault();
        const host = canvas.parentNode || stage;
        canvas.remove();
        useSoftware(host);
        refresh();
      },
      { once: true },
    );
    return {
      canvas,
      setSize(w, h) {
        const ratio = Math.min(2, Math.max(1.25, devicePixelRatio), Math.sqrt(3000000 / (w * h)));
        if (ratio !== r.getPixelRatio()) r.setPixelRatio(ratio);
        r.setSize(w, h, false);
      },
      draw(split) {
        const dark = document.documentElement.dataset.theme === "dark";
        back.intensity = dark ? 4.4 : 2.7;
        edge.intensity = dark ? 1.13 : 0.62;
        r.toneMappingExposure = dark ? 1.18 : 1.02;
        const outdoor = model.daylight || 0;
        key.position.set(-1400 + outdoor * 2660, 2260, 1580 - outdoor * 3170);
        key.color.set(0xfff5e7).lerp(sun, outdoor);
        key.intensity = 2.1 + outdoor * 1.3;
        back.intensity *= 1 - outdoor * 0.48;
        scene.environmentIntensity = 0.87 - outdoor * 0.2;
        r.toneMappingExposure *= 1 - 0.09 * outdoor;
        key.shadow.intensity = split ? 0 : 1;
        key.shadow.autoUpdate = !split;
        r.render(scene, camera);
      },
    };
  }

  function useSoftware(host) {
    stage.classList.add("software");
    surface = Pacific.software(host, camera, model);
    document.querySelector("#fallbackNote").textContent = "CPU / 3D";
    width = height = 0;
  }
  try {
    surface = webGL();
  } catch (error) {
    console.info("Using software 3D:", error.message);
    useSoftware(stage);
  }

  function render(host, px, cx, cy, split = false) {
    // Continue close-ups beneath the transparent header, without moving the projected bike.
    const top = host === stage && model.daylight > 0 ? header.offsetHeight : 0;
    const w = host.clientWidth,
      h = host.clientHeight + top;
    if (!w || !h) return;
    cy += top;
    camera.userData.overscan = top;
    surface.canvas.style.top = top ? -top + "px" : "";
    surface.canvas.style.height = top ? h + "px" : "";
    const parent = host === preview ? stage : host;
    if (surface.canvas.parentNode !== parent) {
      surface.canvas.setAttribute("aria-hidden", "true");
      parent.append(surface.canvas);
    }
    if (w !== width || h !== height) {
      surface.setSize(w, h);
      width = w;
      height = h;
    }
    // The faculty roof and distant rows of riders extend beyond the studio backdrop.
    camera.far = model.daylight > 0 ? 38000 : 14000;
    camera.aspect = w / h;
    camera.fov = (360 / Math.PI) * Math.atan(h / (2 * distance * px));
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = 1 - (2 * cx) / w;
    camera.projectionMatrix.elements[9] = (2 * cy) / h - 1;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    surface.draw(split);
    if (host === preview) {
      // Copy immediately, before the GPU clears its drawing buffer. One WebGL context
      // serves the stage, the inline preview and the enlarged component.
      if (preview.width !== surface.canvas.width || preview.height !== surface.canvas.height) {
        preview.width = surface.canvas.width;
        preview.height = surface.canvas.height;
      }
      previewContext.clearRect(0, 0, preview.width, preview.height);
      previewContext.drawImage(surface.canvas, 0, 0);
    }
  }
  function pick(x, y) {
    const box = surface.canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2((2 * (x - box.left)) / box.width - 1, 1 - (2 * (y - box.top)) / box.height),
      camera,
    );
    return ray
      .intersectObjects(Object.values(model.groups), true)
      .find((hit) => hit.object.visible && hit.object.parent.visible)?.object.parent.name;
  }
  return { render, pick, camera };
};
