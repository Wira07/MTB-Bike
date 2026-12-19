// The active finish is shared by the live model, part images and complete-bike views.
Pacific.finishPicker = function (model, refresh) {
  const finishes = Pacific.graphics.finishes;
  let current = "gold";
  try {
    const saved = localStorage.getItem("pacific-finish");
    if (Object.hasOwn(finishes, saved)) current = saved;
  } catch {}
  const panels = document.querySelectorAll(".finishes");
  for (const panel of panels) {
    for (const [id, finish] of Object.entries(finishes)) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.finish = id;
      button.title = finish.name;
      button.setAttribute("aria-label", finish.name);
      button.style.setProperty("--paint", finish.base);
      button.style.setProperty("--detail", finish.mid);
      button.onclick = () => {
        if (id === current) return;
        current = id;
        try {
          localStorage.setItem("pacific-finish", id);
        } catch {}
        apply();
        refresh();
      };
      panel.append(button);
    }
  }
  function asset(key, gallery = false) {
    const custom = current !== "gold" && (gallery || key === "fork" || key === "frame");
    return "assets/" + (custom ? "paint/" + current + "/" : "") + (gallery ? "gallery/" : "") + key + ".webp";
  }
  function apply() {
    model.setFinish(finishes[current]);
    for (const panel of panels)
      for (const button of panel.children)
        button.setAttribute("aria-pressed", String(button.dataset.finish === current));
    document.querySelector("#finishName").textContent = finishes[current].name;
    for (const button of document.querySelectorAll("[data-view]"))
      button.querySelector("img").src = asset(button.dataset.view, true);
  }
  apply();
  return asset;
};
