Pacific.addFrame = function (tools) {
  const {
    BB,
    F,
    use,
    rod,
    pin,
    ell,
    wire,
    loft,
    sleeve,
    ring,
    torus,
    cable,
    mat,
    paint,
    metal,
    black,
    gold,
    bolt,
    grip,
    rubber,
    rim,
    darkSide,
  } = tools;

  const { artwork } = Pacific.graphics;
  const downPaint = artwork("down", paint),
    topPaint = artwork("top", paint),
    headPaint = artwork("head", paint),
    stayPaint = artwork("stay", paint),
    seatPaint = artwork("seat", paint),
    forkPaint = artwork("fork", paint);
  const champagne = mat(0xe9ad53, 0.78, 0.21);
  const anodized = mat(0x33393e, 0.65, 0.29);
  const axle = F[0];

  use("frame");
  // Taper both ends at the joints while keeping the central triangle open.
  loft(
    [
      [-379, 811, 0, 22, 22],
      [-330, 802, 0, 23, 23],
      [-262, 781, 0, 18, 21],
      [-142, 741, 0, 16, 19],
      [20, 684, 0, 14, 18],
      [160, 634, 0, 14, 17],
      [200, 621, 0, 16, 17],
    ],
    topPaint,
    0.87,
    7,
    48,
  );
  loft(
    [
      [-365, 840, 0, 27, 27],
      [-374, 820, 0, 26, 26],
      [-397, 773, 0, 26, 26],
      [-414, 733, 0, 30, 30],
      [-419, 720, 0, 31, 31],
    ],
    headPaint,
    1,
    7,
    48,
    ["start", "end"],
  );
  loft(
    [
      [-397, 766, 0, 28, 26],
      [-354, 719, 0, 35, 28],
      [-278, 638, 0, 33, 28],
      [-130, 507, 0, 31, 27],
      [11, 388, 0, 30, 27],
      [70, 334, 0, 30, 28],
      [100, 310, 0, 28, 29],
    ],
    downPaint,
    0.84,
    7,
    56,
  );
  loft(
    [
      [100, 310, 0, 25, 24],
      [138, 432, 0, 18, 18],
      [178, 558, 0, 18, 18],
      [200, 621, 0, 19, 19],
      [213, 659, 0, 19, 19],
      [222, 689, 0, 20, 20],
    ],
    seatPaint,
    1,
    8,
    36,
    ["end"],
  );
  // Recessed cartridge seats, retaining lips and a bore visible in the exploded view.
  for (const [origin, axis, r] of [
    [[-365, 840, 0], [9, 20, 0], 27],
    [[-419, 720, 0], [-5, -13, 0], 31],
    [[222, 689, 0], [9, 30, 0], 20],
  ]) {
    sleeve(
      origin,
      axis,
      [
        [r, -3],
        [r + 0.55, -2],
        [r + 0.55, 0.4],
        [r, 1.3],
        [r - 4, 1.3],
        [r - 4, -3],
        [r, -3],
      ],
      anodized,
    );
    sleeve(
      origin,
      axis,
      [
        [r - 3.6, -2],
        [r - 3.6, 0.7],
        [r - 5, 0.7],
        [r - 5, -16],
        [r - 3.6, -16],
        [r - 3.6, -2],
      ],
      metal,
    );
    rod(
      origin.map((v, i) => v - axis[i] * 0.52),
      origin.map((v, i) => v - axis[i] * 0.48),
      r - 4,
      darkSide,
      r - 4,
      48,
    );
  }
  ring(...BB, 15, 32, 78, paint, 64);
  for (const s of [-1, 1]) {
    ring(100, 310, s * 39, 13, 27, 5, anodized, 64);
    torus(100, 310, s * 42, 23, 1, bolt, 1, 48);
    ring(100, 310, s * 41, 12, 18, 3, metal, 48);
    ring(100, 310, s * 41, 11, 14, 3.8, darkSide, 48);
  }
  pin(241, 572, 0, 8, 64, paint, 24);
  loft(
    [
      [-78, 423, 0, 1, 8],
      [-45, 394, 0, 4, 17],
      [17, 340, 0, 4, 19],
      [65, 300, 0, 4, 21],
      [92, 281, 0, 3, 16],
    ],
    rubber,
    0.72,
    5,
    24,
  );
  for (const s of [-1, 1]) {
    loft(
      [
        [100, 310, s * 29, 17, 10],
        [179, 303, s * 47, 15, 10],
        [240, 309, s * 54, 12, 9],
        [413, 334, s * 64, 12, 9],
        [535, 350, s * 69, 18, 10],
      ],
      paint,
      0.71,
      6,
      24,
    );
    loft(
      [
        [191, 604, s * 8, 14, 9],
        [241, 572, s * 32, 12, 8],
        [330, 511, s * 48, 10, 8],
        [456, 409, s * 64, 10, 8],
        [535, 350, s * 69, 16, 11],
      ],
      stayPaint,
      0.77,
      7,
      28,
    );
    pin(535, 350, s * 69, 18, 16, paint, 28);
    pin(535, 350, s * 79, 11, 5, anodized, 24);
    pin(535, 350, s * 82, 6, 2, bolt, 6);
    // Guide ports end flush with the frame, leaving the main triangle clear.
    ell([-293, 791, s * 21], [10, 5.2, 2.5], anodized, 24);
    ell([-293, 791, s * 22.6], [7.5, 3.2, 1.7], darkSide, 20);
  }
  loft(
    [
      [219, 310, 55, 13, 10],
      [285, 317, 57, 13, 11],
      [416, 334, 64, 13, 10],
      [483, 344, 68, 13, 10],
    ],
    rubber,
    0.67,
    5,
    20,
  );
  for (let i = 0; i < 16; i++) {
    const x = 234 + i * 15,
      y = 313 + i * 1.92;
    rod([x, y + 12, 48 + i * 0.72], [x, y + 12, 64 + i * 0.72], 2.6, grip, 2.6, 10);
  }
  wire(
    [
      [432, 426, -64],
      [415, 431, -72],
      [408, 455, -74],
      [440, 471, -67],
      [468, 452, -58],
    ],
    2.6,
    cable,
    20,
  );
  // Cable to the rear mech loops around the dropout.
  wire(
    [
      [459, 342, 71],
      [525, 358, 76],
      [588, 344, 72],
      [602, 301, 69],
      [565, 286, 71],
    ],
    2.5,
    cable,
    30,
  );

  use("fork");
  rod([-416, 728, 0], [-423, 711, 0], 30, anodized, 32, 40);
  rod([-421, 714, 0], [-422, 711, 0], 32, champagne, 32, 40);
  rod([-421, 713, 0], [-361, 846, 0], 14, metal, 14, 24);
  // Crown, preload dials, seals and hard-anodised sliders.
  for (const s of [-1, 1]) {
    loft(
      [
        [-425, 702, 0, 21, 27],
        [-430, 699, 26 * s, 22, 23],
        [-439, 693, 47 * s, 20, 22],
        [-444, 691, 62 * s, 17, 19],
      ],
      black,
      0.72,
      5,
      24,
    );
    rod([-431, 708, 59 * s], [-447, 676, 59 * s], 24, black, 23, 32);
    rod([-434, 706, 59 * s], [-430, 714, 59 * s], 17, bolt, 17, 32);
    rod([-430, 714, 59 * s], [-427, 720, 59 * s], 15, s > 0 ? champagne : anodized, 15, 24);
    rod([-441, 690, s * 59], [-501, 555, 59 * s], 17, champagne, 17, 40);
    rod([-485, 591, 59 * s], [-487, 586, 59 * s], 18.2, rubber, 18.2, 32);
    rod([-490, 581, 59 * s], [-494, 571, 59 * s], 21, rubber, 22, 32);
    rod([-494, 571, 59 * s], [-498, 563, 59 * s], 22, anodized, 22, 32);
    loft(
      [
        [axle, 350, s * 62, 15, 14],
        [-594, 364, s * 62, 21, 17],
        [-565, 402, s * 61, 21, 18],
        [-526, 487, s * 60, 22, 19],
        [-498, 550, s * 59, 23, 20],
        [-494, 567, s * 59, 22, 20],
      ],
      forkPaint,
      0.77,
      7,
      36,
    );
    pin(axle, 350, s * 62, 19, 21, black);
    pin(axle, 350, s * 73, 12, 6, bolt);
    pin(axle, 350, s * 76, 8, 3, anodized);
    pin(axle, 350, s * 78, 4, 1, darkSide, 6);
    rod([-591, 373, s * 61], [-587, 382, s * 60], 10, black, 8, 16);
  }
  // Arch sits above the outside radius of the tread, with clearance on both sides.
  wire(
    [
      [-508, 533, -60],
      [-524, 582, -55],
      [-535, 641, -49],
      [-542, 675, -36],
      [-545, 687, 0],
      [-542, 675, 36],
      [-535, 641, 49],
      [-524, 582, 55],
      [-508, 533, 60],
    ],
    12,
    black,
    54,
    16,
  );
  wire(
    [
      [-474, 773, -59],
      [-489, 706, -70],
      [-510, 597, -85],
      [-525, 501, -83],
      [-588, 452, -51],
    ],
    2.7,
    cable,
    48,
    10,
  );
  // Small mounting lugs for the front caliper.
  for (const y of [389, 418]) pin(axle + 50, y, -61, 7, 28, black, 16);
  return (finish) => {
    paint.color.set(finish.base);
    for (const m of [topPaint, headPaint, downPaint, stayPaint, seatPaint, forkPaint])
      Pacific.graphics.recoat(m, finish);
  };
};
