// Grid and list share the same buttons, so changing density keeps keyboard focus.
Pacific.createCatalog = function (parts, asset, openDetails) {
  const $ = (selector) => document.querySelector(selector);
  const cards = $("#cards");
  const search = $("#partSearch");
  const sheet = $("#partSheet");
  const categories = [
    ["all", "Semua"],
    ["frame", "Rangka", ["frame"]],
    ["wheel", "Roda", ["front", "rear"]],
    ["fork", "Suspensi", ["fork"]],
    ["cockpit", "Kokpit & sadel", ["cockpit", "saddle"]],
    ["drive", "Penggerak", ["drive", "pedals"]],
    ["brakes", "Rem", ["brakes"]],
    ["other", "Aksesori", ["accessories"]],
  ];
  const group = (p) => categories.find((c) => c[2]?.includes(p.key === "reflector" ? "accessories" : p.parent));
  const format = (n) => String(n).padStart(2, "0");
  function read(name) {
    try {
      return localStorage.getItem("pacific-" + name);
    } catch {
      return null;
    }
  }
  function save(name, value) {
    try {
      localStorage.setItem("pacific-" + name, String(value));
    } catch {}
  }
  let layout = read("layout") === "list" ? "list" : "grid",
    category = "all",
    matches = parts;
  let columns, minimum, maximum, storageKey;
  function renderLayout() {
    cards.dataset.layout = layout;
    cards.style.setProperty("--columns", columns);
    $("#gridSize").textContent = columns + " kolom";
    $("#fewerCols").disabled = columns <= minimum;
    $("#moreCols").disabled = columns >= maximum;
    $("#columns").hidden = layout === "list";
    for (const button of document.querySelectorAll(".view-switch button")) {
      button.setAttribute("aria-pressed", String(layout === button.dataset.layout));
    }
  }
  function resize() {
    const width = cards.clientWidth;
    const phone = width < 580,
      tablet = width < 960;
    const key = "columns-" + (phone ? "phone" : tablet ? "tablet" : "desktop");
    minimum = phone ? 1 : 2;
    maximum = phone ? 2 : Math.min(6, Math.max(3, Math.floor((width + 18) / 202)));
    const fallback = phone ? 2 : tablet ? 3 : 4;
    const stored = Number(read(key));
    if (storageKey !== key || stored) columns = Number.isInteger(stored) && stored > 0 ? stored : fallback;
    storageKey = key;
    columns = Math.min(maximum, Math.max(minimum, columns));
    renderLayout();
  }
  function changeColumns(delta) {
    columns = Math.min(maximum, Math.max(minimum, columns + delta));
    save(storageKey, columns);
    renderLayout();
  }
  $("#fewerCols").onclick = () => changeColumns(-1);
  $("#moreCols").onclick = () => changeColumns(1);
  for (const b of document.querySelectorAll(".view-switch button"))
    b.onclick = () => {
      layout = b.dataset.layout;
      save("layout", layout);
      renderLayout();
    };
  const buttons = parts.map((part, index) => {
    const b = $("#partTemplate").content.firstElementChild.cloneNode(true);
    b.dataset.key = part.key;
    b.querySelector("img").src = asset(part.key);
    b.querySelector(".part-name").textContent = part.name;
    b.querySelector(".part-function").textContent = part.fn;
    b.querySelector(".part-category").textContent = group(part)[1];
    b.querySelector(".num").textContent = format(index + 1);
    b.onclick = () => openDetails(part);
    cards.append(b);
    return b;
  });
  function filter() {
    const query = search.value.trim().toLowerCase();
    matches = parts.filter((part, i) => {
      const [id, label] = group(part);
      const visible =
        (category === "all" || id === category) &&
        (part.name + " " + label + " " + format(i + 1)).toLowerCase().includes(query);
      buttons[i].hidden = !visible;
      return visible;
    });
    for (const b of $("#filter").children) b.setAttribute("aria-pressed", String(b.dataset.filter === category));
    $("#resultCount").textContent = matches.length + " komponen";
    $("#emptyParts").hidden = matches.length > 0;
  }
  for (const [id, title] of categories) {
    const button = document.createElement("button");
    button.textContent = title;
    button.dataset.filter = id;
    button.onclick = () => {
      category = id;
      filter();
    };
    $("#filter").append(button);
  }
  search.addEventListener("input", filter);
  $("#resetSearch").onclick = () => {
    category = "all";
    search.value = "";
    filter();
    search.focus();
  };
  function describe(part) {
    const pool = matches.includes(part) ? matches : parts;
    $("#inspectCategory").textContent = group(part)[1];
    $("#inspectNumber").textContent = format(pool.indexOf(part) + 1) + " / " + format(pool.length);
    $("#sheetPrev").disabled = $("#sheetNext").disabled = pool.length < 2;
  }
  function next(part, step) {
    const pool = sheet.open && matches.includes(part) ? matches : parts;
    return pool[(pool.indexOf(part) + step + pool.length) % pool.length];
  }
  function refresh() {
    buttons.forEach((b, i) => {
      const img = b.querySelector("img"),
        path = asset(parts[i].key);
      if (img.getAttribute("src") !== path) img.src = path;
    });
  }
  $("#sheetClose").onclick = () => sheet.close();
  sheet.addEventListener("click", (event) => {
    if (event.target !== sheet) return;
    const rect = sheet.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      sheet.close();
  });
  resize();
  let width = cards.clientWidth;
  new ResizeObserver(() => {
    if (cards.clientWidth === width) return;
    width = cards.clientWidth;
    resize();
  }).observe(cards);
  filter();
  return { describe, next, refresh };
};
