// Original vector lettering in a 100-unit cap height, shared by the frame, tyres and header.
Pacific.graphics = (() => {
  const letters = {
    P: [100, "M0 100V0H79Q100 0 100 21V48Q100 71 78 71H29V100ZM29 22V49H65Q71 49 71 43V28Q71 22 65 22Z"],
    A: [114, "M0 100 41 0H77L114 100H83L77 82H36L29 100ZM43 61H70L58 24Z"],
    C: [
      97,
      "M97 36H68V29Q68 23 61 23H36Q29 23 29 30V70Q29 77 36 77H61Q68 77 68 71V64H97V78Q97 100 75 100H23Q0 100 0 78V22Q0 0 23 0H75Q97 0 97 22Z",
    ],
    I: [29, "M0 0H29V100H0Z"],
    F: [89, "M0 0H89V23H29V42H81V64H29V100H0Z"],
    T: [103, "M0 0H103V24H66V100H37V24H0Z"],
    R: [
      102,
      "M0 100V0H76Q98 0 98 21V44Q98 62 80 65L102 100H69L49 68H29V100ZM29 22V46H63Q69 46 69 40V28Q69 22 63 22Z",
    ],
    L: [85, "M0 0H29V76H85V100H0Z"],
    H: [99, "M0 0H29V38H70V0H99V100H70V61H29V100H0Z"],
    M: [124, "M0 0H39L62 58L85 0H124V100H96V39L73 100H51L28 39V100H0Z"],
    B: [
      99,
      "M0 0H77Q97 0 97 19V34Q97 45 86 49Q99 52 99 66V81Q99 100 78 100H0ZM29 21V40H64Q69 40 69 35V26Q69 21 64 21ZM29 60V79H65Q70 79 70 74V65Q70 60 65 60Z",
    ],
    D: [101, "M0 0H74Q101 0 101 27V73Q101 100 74 100H0ZM29 23V77H62Q71 77 71 68V32Q71 23 62 23Z"],
    G: [
      100,
      "M100 34H71V29Q71 23 64 23H36Q29 23 29 30V70Q29 77 36 77H72V62H51V43H100V100H23Q0 100 0 78V22Q0 0 23 0H78Q100 0 100 22Z",
    ],
    E: [88, "M0 0H88V22H29V39H81V60H29V78H88V100H0Z"],
  };
  function type(ctx, word, x, y, width, height, color, tracking = 8) {
    const length = [...word].reduce((sum, ch) => sum + letters[ch][0] + tracking, 23 - tracking);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(width / length, height / 100);
    ctx.transform(1, 0, -0.23, 1, 23, 0);
    ctx.fillStyle = color;
    for (const ch of word) {
      ctx.fill(new Path2D(letters[ch][1]), "evenodd");
      ctx.translate(letters[ch][0] + tracking, 0);
    }
    ctx.restore();
  }
  function slash(c, x, y, w, h, ink, slant = 0.36) {
    c.save();
    c.transform(1, 0, -slant, 1, x, y);
    c.fillStyle = ink;
    c.fillRect(0, 0, w, h);
    c.restore();
  }
  // Frame paint, metallic fade, lettering and contrasting fork trim.
  const finishes = {
    gold: {
      name: "Grafit emas",
      base: "#22282c",
      mid: "#f5a033",
      shade: "#a85c1d",
      light: "#ffbc59",
      ink: "#ffcd7c",
    },
    red: {
      name: "Merah lava",
      base: "#ac1328",
      mid: "#ff4833",
      shade: "#960d1b",
      light: "#ff7953",
      ink: "#fff1cd",
    },
    blue: {
      name: "Biru kobalt",
      base: "#1745ae",
      mid: "#168bfa",
      shade: "#113188",
      light: "#55ceff",
      ink: "#ebf9ff",
    },
    jade: {
      name: "Hijau giok",
      base: "#086653",
      mid: "#18b698",
      shade: "#045445",
      light: "#78e6b2",
      ink: "#f4ffd2",
    },
    pearl: {
      name: "Putih mutiara",
      base: "#ecebe5",
      mid: "#515b68",
      shade: "#20232b",
      light: "#a4b1ba",
      ink: "#162737",
    },
  };
  function gradient(c, colors, x1 = 0, y1 = 0, x2 = 0, y2 = 256) {
    const g = c.createLinearGradient(x1, y1, x2, y2);
    colors.forEach(([at, color]) => g.addColorStop(at, color));
    return g;
  }
  function artwork(kind, paint) {
    const tex = document.createElement("canvas");
    tex.width = 768;
    tex.height = kind === "down" ? 2048 : 1024;
    const map = new T.CanvasTexture(tex);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 8;
    const material = paint.clone();
    material.color.set(0xffffff);
    material.name = kind;
    material.map = map;
    recoat(material, finishes.gold);
    return material;
  }
  function recoat(material, finish) {
    const { base, mid, shade, light, ink: letter } = finish;
    const kind = material.name,
      tex = material.map.image;
    const c = tex.getContext("2d");
    const charcoal = base,
      accent = mid,
      highlight = letter;
    c.fillStyle = charcoal;
    c.fillRect(0, 0, tex.width, tex.height);
    // Centre the head badge on the leading face of the head tube (u = 0.5).
    if (kind === "head") {
      c.fillStyle = gradient(
        c,
        [
          [0, shade],
          [0.25, mid],
          [0.5, light],
          [0.75, mid],
          [1, shade],
        ],
        0,
        0,
        768,
        0,
      );
      c.fillRect(0, 0, 768, 1024);
      c.fillStyle = charcoal;
      c.fillRect(0, 0, 768, 42);
      c.fillRect(0, 993, 768, 31);
      c.save();
      c.translate(384, 514);
      c.scale(-1, -2.25);
      c.beginPath();
      c.moveTo(-67, -90);
      c.lineTo(67, -90);
      c.lineTo(59, 32);
      c.lineTo(0, 97);
      c.lineTo(-59, 32);
      c.closePath();
      c.fill();
      c.strokeStyle = letter;
      c.lineWidth = 5;
      c.stroke();
      type(c, "P", -44, -53, 86, 74, highlight);
      c.restore();
    } else {
      for (const side of [1, -1]) {
        c.save();
        c.translate(side === 1 ? 192 : 576, tex.height);
        c.rotate(-Math.PI / 2);
        c.scale(tex.height / 2048, side);
        c.translate(0, -192);
        // The stripes meet along the tube, but the lettering reads left to right on both faces.
        function label(word, x, y, w, h, ink, tracking) {
          c.save();
          c.translate(side === 1 ? x : x + w, y);
          c.scale(side, 1);
          type(c, word, 0, 0, w, h, ink, tracking);
          c.restore();
        }
        // Clip to a half circumference so the artwork cannot bleed onto the other face.
        c.beginPath();
        c.rect(0, 0, 2048, 384);
        c.clip();
        const foil = gradient(
          c,
          [
            [0, shade],
            [0.29, light],
            [0.5, mid],
            [0.85, shade],
            [1, shade],
          ],
          0,
          0,
          0,
          384,
        );
        const ink = gradient(
          c,
          [
            [0, highlight],
            [0.55, letter],
            [1, finish === finishes.gold ? "#efa53d" : letter],
          ],
          0,
          100,
          0,
          287,
        );
        if (kind === "down") {
          slash(c, -40, 0, 491, 384, foil, 0.54);
          slash(c, 471, 0, 18, 384, accent, 0.54);
          slash(c, 505, 0, 7, 384, highlight, 0.54);
          // Thin contour lines in the lacquer, below the wordmark.
          for (let i = 0; i < 18; i++) {
            c.beginPath();
            c.moveTo(290, 302 + i * 5);
            c.bezierCurveTo(620, 110 + i * 14, 990, 494 - i * 9, 1420, 275 + i * 6);
            c.quadraticCurveTo(1660, 130 + i * 11, 2050, 271 + i * 6);
            c.strokeStyle = "rgba(211,172,112,0.23)";
            c.lineWidth = 1.6;
            c.stroke();
          }
          label("PACIFIC", 520, 119, 1050, 146, ink, 18);
          slash(c, 1829, 114, 16, 157, accent, 0.36);
          slash(c, 1861, 114, 7, 157, highlight, 0.36);
        } else if (kind === "top") {
          slash(c, -30, 0, 660, 384, foil, 1.06);
          slash(c, 658, 0, 20, 384, accent, 1.06);
          slash(c, 697, 0, 8, 384, highlight, 1.06);
          label("TRAIL", side === 1 ? 850 : 1143, 157, 382, 70, letter, 15);
          slash(c, side === 1 ? 1307 : 1094, 152, 11, 80, accent, 0.42);
          label("HT", side === 1 ? 1355 : 850, 157, 170, 70, accent);
          c.fillStyle = accent;
          c.fillRect(970, 52, 1078, 5);
        } else if (kind === "fork") {
          c.fillStyle = finish === finishes.gold ? "#15191b" : shade;
          c.fillRect(0, 0, 2048, 384);
          slash(c, 251, 0, 345, 384, foil, 0.93);
          slash(c, 645, 0, 42, 384, accent, 0.93);
          label("TRAIL", 613, 133, 927, 118, "#f8f3e4");
          slash(c, 1646, 105, 54, 174, accent);
          slash(c, 1741, 105, 22, 174, accent);
        } else if (kind === "seat") {
          c.fillStyle = foil;
          c.fillRect(625, 0, 105, 384);
          c.fillRect(756, 0, 19, 384);
          c.save();
          c.translate(1112, 192);
          c.rotate(Math.PI / 2);
          label("P", -63, -101, 126, 202, letter);
          c.restore();
        } else if (kind === "stay") {
          slash(c, 1504, 0, 502, 384, foil, 0.72);
          slash(c, 1416, 0, 49, 384, accent, 0.72);
        }
        c.restore();
      }
    }
    material.map.needsUpdate = true;
  }
  function wordmark(svg) {
    const ns = "http://www.w3.org/2000/svg";
    let x = 0;
    for (const ch of "PACIFIC") {
      const [advance, d] = letters[ch];
      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", d);
      path.setAttribute("transform", "translate(" + x + ",0)");
      svg.append(path);
      x += advance + 8;
    }
  }
  return { type, slash, artwork, wordmark, finishes, recoat };
})();
