// Navigation, gallery and camera shortcuts use the same bike and detail viewer.
Pacific.createTour = function ({ openPart, setView, asset }) {
  const $ = (s) => document.querySelector(s);
  const menu = $("#navigation"),
    toggle = $("#menuToggle"),
    guide = $("#guide");
  const links = Array.from(menu.querySelectorAll("a"));
  const sections = ["gallery", "components"].map((id) => document.getElementById(id));
  const landscape = $("#landscape");
  let current;
  function navigation(id) {
    if (id === current) return;
    current = id;
    for (const a of links) {
      if (a.hash === "#" + id) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    }
  }
  function onScroll(progress) {
    const active = sections.find((el) => el.getBoundingClientRect().top < innerHeight * 0.38);
    const end = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    navigation(end ? "gallery" : active?.id || (progress > 0.27 ? "anatomy" : progress > 0.1 ? "ride" : "home"));
  }
  function backdrop(t, reduced) {
    landscape.style.opacity = 1 - Pacific.ease(0.046, 0.089, t);
    landscape.style.transform = reduced ? "none" : "translateY(" + Math.min(0.48, t) * 9 + "%)";
  }
  function expand(open) {
    toggle.setAttribute("aria-expanded", String(open));
    menu.classList.toggle("open", open);
  }
  toggle.onclick = (e) => {
    const opening = !menu.classList.contains("open");
    expand(opening);
    if (opening && e.detail === 0) links[0].focus();
  };
  document.addEventListener("click", (e) => {
    if (!toggle.contains(e.target)) expand(false);
  });
  document.addEventListener("focusin", (e) => {
    if (!e.target.closest("header")) expand(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("open")) {
      expand(false);
      toggle.focus();
    }
  });
  matchMedia("(max-width: 880px)").addEventListener("change", () => expand(false));
  $("#guideOpen").onclick = () => guide.showModal();
  guide.onclick = (e) => {
    if (e.target !== guide) return;
    const r = guide.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) guide.close();
  };

  const views = {
    angle: [Pacific.defaultYaw, Pacific.defaultPitch],
    side: [0, 0.055],
    nose: [Math.PI / 2, 0.115],
    back: [-0.945, 0.17],
  };
  const buttons = document.querySelectorAll("[data-view]");
  function markView(name) {
    for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset.view === name));
  }
  for (const button of buttons)
    button.onclick = () => {
      const name = button.dataset.view;
      markView(name);
      setView(...views[name]);
    };

  const shots = Array.from($("#shots").children);
  const image = $("#shot");
  const captions = ["rangka", "rantai", "roda depan", "setang", "sadel"];
  let index = 0;
  function show(i) {
    index = (i + shots.length) % shots.length;
    const button = shots[index];
    for (const other of shots) other.setAttribute("aria-pressed", String(other === button));
    image.src = asset(button.dataset.image, true);
    image.alt = button.textContent;
    $("#shotCount").textContent =
      String(index + 1).padStart(2, "0") + " / " + String(shots.length).padStart(2, "0");
    $("#viewShot span").textContent = "Lihat " + captions[index] + " dalam 3D";
  }
  shots.forEach((button, i) => (button.onclick = () => show(i)));
  $("#shotPrev").onclick = () => show(index - 1);
  $("#shotNext").onclick = () => show(index + 1);
  $("#viewShot").onclick = () => openPart(Pacific.parts.find((p) => p.key === shots[index].dataset.part));
  const refreshGallery = () => show(index);
  refreshGallery();
  return { onScroll, backdrop, markView, refreshGallery };
};
