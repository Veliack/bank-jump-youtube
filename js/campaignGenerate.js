/** Génération procédurale des courses 11–50 (4 paliers après le premier). */

const GENERATED_PALETTES = [
  {
    label: "Brume violette",
    sky: "#d8c8e8",
    ground: "#7a6898",
    groundLine: "#5c4a78",
    decor: "#b0a0c8",
    obstacleHex: "#4a3868",
    obstacleHexLight: "#6a5890",
  },
  {
    label: "Canyon rouge",
    sky: "#f0c8a8",
    ground: "#a85848",
    groundLine: "#883830",
    decor: "#d88868",
    obstacleHex: "#6a2820",
    obstacleHexLight: "#984838",
  },
  {
    label: "Glacier",
    sky: "#d8eef8",
    ground: "#88b8c8",
    groundLine: "#6898a8",
    decor: "#b0dce8",
    obstacleHex: "#386878",
    obstacleHexLight: "#5898a8",
  },
  {
    label: "Jungle",
    sky: "#b8e8c8",
    ground: "#3a7848",
    groundLine: "#285830",
    decor: "#68a878",
    obstacleHex: "#1a4828",
    obstacleHexLight: "#2a6840",
  },
  {
    label: "Désert",
    sky: "#f8e8c0",
    ground: "#c8a868",
    groundLine: "#a88848",
    decor: "#e8d0a0",
    obstacleHex: "#886830",
    obstacleHexLight: "#a88848",
  },
  {
    label: "Volcan",
    sky: "#382828",
    ground: "#684038",
    groundLine: "#482820",
    decor: "#885848",
    obstacleHex: "#c84828",
    obstacleHexLight: "#e86840",
  },
  {
    label: "Lagune",
    sky: "#88d8e8",
    ground: "#4898a8",
    groundLine: "#307888",
    decor: "#68b8c8",
    obstacleHex: "#186878",
    obstacleHexLight: "#2898a8",
  },
  {
    label: "Crépuscule",
    sky: "#584878",
    ground: "#8878a8",
    groundLine: "#685888",
    decor: "#a898c8",
    obstacleHex: "#382858",
    obstacleHexLight: "#584878",
  },
];

const BG_RUN_THEMES = {
  starry: {
    id: "starry",
    label: "Étoiles",
    sky: "#182848",
    ground: "#283858",
    groundLine: "#141e38",
    decor: "#3a4870",
    obstacleHex: "#4868a8",
    obstacleHexLight: "#6890c8",
  },
  vault_neon: {
    id: "vault_neon",
    label: "Néon coffre",
    sky: "#2b1d4d",
    ground: "#294a67",
    groundLine: "#173149",
    decor: "#59f5da",
    obstacleHex: "#1a4858",
    obstacleHexLight: "#3a8898",
  },
  bank_sunrise: {
    id: "bank_sunrise",
    label: "Aube banque",
    sky: "#f4cf76",
    ground: "#c78f4d",
    groundLine: "#a9703b",
    decor: "#f0cf86",
    obstacleHex: "#8a5828",
    obstacleHexLight: "#b87840",
  },
  royal_hall: {
    id: "royal_hall",
    label: "Hall royal",
    sky: "#8ecff1",
    ground: "#3f86a8",
    groundLine: "#2a6682",
    decor: "#63b5dd",
    obstacleHex: "#285878",
    obstacleHexLight: "#4088a0",
    watermark: "boats",
    watermarkColor: "rgba(184, 229, 255, 0.52)",
  },
  ufo_night: {
    id: "ufo_night",
    label: "Nuit ovni",
    sky: "#060a14",
    ground: "#1a2236",
    groundLine: "#0c101c",
    decor: "#2e3a58",
    obstacleHex: "#3a5088",
    obstacleHexLight: "#5878b0",
  },
  desert_cactus: {
    id: "desert_cactus",
    label: "Désert cactus",
    sky: "#f8e8c0",
    ground: "#c8a868",
    groundLine: "#a88848",
    decor: "#e8d0a0",
    obstacleHex: "#886830",
    obstacleHexLight: "#a88848",
  },
  snowy_mountain: {
    id: "snowy_mountain",
    label: "Montagne enneigée",
    sky: "#b8d4e8",
    ground: "#e8eef4",
    groundLine: "#98a8b8",
    decor: "#d0dce8",
    obstacleHex: "#5a7088",
    obstacleHexLight: "#7a98b0",
    watermark: "snow_mountain",
    watermarkColor: "rgba(220, 236, 248, 0.92)",
  },
  cave: {
    id: "cave",
    label: "Grotte",
    sky: "#1a1410",
    ground: "#5a4838",
    groundLine: "#3a2818",
    decor: "#6a5848",
    obstacleHex: "#4a3828",
    obstacleHexLight: "#6a5840",
    watermark: "stalactites",
    watermarkColor: "rgba(120, 100, 82, 0.82)",
  },
  volcano_eruption: {
    id: "volcano_eruption",
    label: "Volcan en éruption",
    sky: "#9a2818",
    ground: "#5a2010",
    groundLine: "#3a1008",
    decor: "#7a3018",
    obstacleHex: "#d03018",
    obstacleHexLight: "#f05830",
    watermark: "volcano",
    watermarkColor: "rgba(255, 130, 48, 0.92)",
  },
  farm_hills: {
    id: "farm_hills",
    label: "Ferme sur les collines",
    sky: "#8ec8e8",
    ground: "#6a9a48",
    groundLine: "#4a7838",
    decor: "#7ab058",
    obstacleHex: "#5a7040",
    obstacleHexLight: "#7a9058",
    watermark: "farm_hills",
    watermarkColor: "rgba(88, 120, 64, 0.85)",
  },
  medieval_castle: {
    id: "medieval_castle",
    label: "Château médiéval",
    sky: "#8a98a8",
    ground: "#5a6848",
    groundLine: "#3e4838",
    decor: "#6a7858",
    obstacleHex: "#6a5840",
    obstacleHexLight: "#8a7860",
    watermark: "medieval_castle",
    watermarkColor: "rgba(68, 62, 78, 0.58)",
  },
  dense_forest: {
    id: "dense_forest",
    label: "Forêt dense",
    sky: "#1a2820",
    ground: "#2a4030",
    groundLine: "#1a2818",
    decor: "#345038",
    obstacleHex: "#3a5838",
    obstacleHexLight: "#4a7048",
    watermark: "dense_forest",
    watermarkColor: "rgba(18, 48, 32, 0.42)",
  },
  twilight_plain: {
    id: "twilight_plain",
    label: "Plaine au crépuscule",
    sky: "#4a3868",
    ground: "#5a4840",
    groundLine: "#3a3028",
    decor: "#6a5848",
    obstacleHex: "#8a3028",
    obstacleHexLight: "#c04838",
    watermark: "trees",
    watermarkColor: "rgba(48, 32, 52, 0.28)",
    twilightSky: true,
  },
};

const TIER_PROFILES = {
  2: ["balanced", "obstacles", "mixed", "balanced", "obstacles", "mixed", "pits", "balanced", "mixed", "pits"],
  3: ["mixed", "pits", "balanced", "obstacles", "mixed", "pits", "balanced", "obstacles", "mixed", "pits"],
  4: ["pits", "mixed", "obstacles", "pits", "balanced", "mixed", "pits", "obstacles", "mixed", "pits"],
  5: ["pits", "pits", "mixed", "pits", "obstacles", "pits", "mixed", "pits", "obstacles", "pits"],
};

function seededUnit(courseId, salt) {
  const x = Math.sin(courseId * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function pickReward(courseId) {
  const tier = Math.ceil(courseId / 10);
  const inTier = ((courseId - 1) % 10) + 1;
  if (courseId === 11) return { type: "gold", amount: 50 };
  if (courseId === 12) return { type: "color", colorId: "rose" };
  if (courseId === 13) return { type: "trail", trailId: "runner_color" };
  if (courseId === 14) return { type: "shape", shapeId: "circle_glasses" };
  if (courseId === 20) return { type: "savings", accountId: "bonus" };
  if (courseId === 30) return { type: "shape", shapeId: "shield_wings" };
  if (courseId === 15) return { type: "bg", bgId: "starry" };
  if (courseId === 16) return { type: "gold", amount: 100 };
  if (courseId === 17) return { type: "trail", trailId: "confetti" };
  if (courseId === 18) return { type: "shape", shapeId: "square_star" };
  if (courseId === 19) return { type: "gold", amount: 100 };
  if (courseId === 21) return { type: "bg", bgId: "ufo_night" };
  if (courseId === 22) return { type: "shape", shapeId: "circle_ufo" };
  if (courseId === 23) return { type: "bg", bgId: "desert_cactus" };
  if (courseId === 24) return { type: "gold", amount: 120 };
  if (courseId === 25) return { type: "bg", bgId: "vault_neon" };
  if (courseId === 26) return { type: "trail", trailId: "laser_red" };
  if (courseId === 27) return { type: "gold", amount: 120 };
  if (courseId === 28) return { type: "color", colorId: "white" };
  if (courseId === 29) return { type: "gold", amount: 150 };
  if (courseId === 31) return { type: "bg", bgId: "snowy_mountain" };
  if (courseId === 32) return { type: "shape", shapeId: "circle_cloud" };
  if (courseId === 33) return { type: "gold", amount: 100 };
  if (courseId === 34) return { type: "bg", bgId: "cave" };
  if (courseId === 35) return { type: "bg", bgId: "volcano_eruption" };
  if (courseId === 36) return { type: "gold", amount: 100 };
  if (courseId === 37) return { type: "trail", trailId: "grass_grow" };
  if (courseId === 38) return { type: "shape", shapeId: "square_house" };
  if (courseId === 39) return { type: "gold", amount: 120 };
  if (courseId === 40) return { type: "bg", bgId: "bank_sunrise" };
  if (courseId === 41) return { type: "bg", bgId: "royal_hall" };
  if (courseId === 42) return { type: "color", colorId: "black" };
  if (courseId === 43) return { type: "bg", bgId: "farm_hills" };
  if (courseId === 44) return { type: "gold", amount: 120 };
  if (courseId === 45) return { type: "badge", badgeId: "expert" };
  if (courseId === 46) return { type: "trail", trailId: "fire" };
  if (courseId === 47) return { type: "bg", bgId: "medieval_castle" };
  if (courseId === 48) return { type: "bg", bgId: "dense_forest" };
  if (courseId === 49) return { type: "shape", shapeId: "shield_sword" };
  if (courseId === 50) return { type: "gold", amount: 1000 };
  const base = 25 + tier * 22 + inTier * 12;
  if (inTier % 5 === 0) return { type: "gold", amount: base * 2 };
  return { type: "gold", amount: base };
}

function themeForCourse(courseId, reward) {
  if (reward?.type === "bg" && BG_RUN_THEMES[reward.bgId]) {
    return { ...BG_RUN_THEMES[reward.bgId] };
  }
  const palette = GENERATED_PALETTES[(courseId - 11) % GENERATED_PALETTES.length];
  return {
    id: `campaign_gen_${courseId}`,
    label: palette.label,
    sky: palette.sky,
    ground: palette.ground,
    groundLine: palette.groundLine,
    decor: palette.decor,
    obstacleHex: palette.obstacleHex,
    obstacleHexLight: palette.obstacleHexLight,
  };
}

function generateEvents(courseId, finishDistance, profile) {
  const events = [];
  const sizes = ["small", "medium", "large"];
  let dist = 350 + (courseId % 7) * 55;
  const gapBase = Math.max(240, 340 - Math.floor(courseId / 3) * 4);
  let pickups = 0;
  const maxPickups = 4 + Math.floor((courseId - 1) / 12);

  while (dist < finishDistance - 900) {
    const r = seededUnit(courseId, dist);
    const r2 = seededUnit(courseId, dist + 17);
    const blend = (r + r2) / 2;
    let kind;

    if (profile === "pits") {
      if (blend < 0.58) kind = "pit";
      else if (blend < 0.72 && pickups < maxPickups) kind = "pickup";
      else kind = "obstacle";
    } else if (profile === "obstacles") {
      if (blend < 0.1 && pickups < maxPickups) kind = "pickup";
      else if (blend < 0.16) kind = "pit";
      else kind = "obstacle";
    } else if (profile === "mixed") {
      if (blend < 0.11 && pickups < maxPickups) kind = "pickup";
      else if (blend < 0.38) kind = "pit";
      else kind = "obstacle";
    } else {
      if (blend < 0.12 && pickups < maxPickups) kind = "pickup";
      else if (blend < 0.3) kind = "pit";
      else kind = "obstacle";
    }

    const atDist = Math.round(dist);
    if (kind === "pickup") {
      events.push({
        atDist,
        type: "pickup",
        pickupType: "points",
        yRatio: 0.08 + r * 0.44,
      });
      pickups += 1;
    } else if (kind === "pit") {
      events.push({ atDist, type: "pit", width: 66 + Math.round(r * 10) });
    } else {
      events.push({ atDist, type: "obstacle", size: sizes[Math.floor(r * 3) % 3] });
    }
    dist += gapBase + r * 130 + (courseId % 4) * 28;
  }
  return events;
}

const COURSE_12_THEME = {
  id: "campaign_rose",
  label: "Jardin rose",
  sky: "#f8d4e8",
  ground: "#c87898",
  groundLine: "#a85878",
  decor: "#e8a8c0",
  obstacleHex: "#9a3868",
  obstacleHexLight: "#c85888",
};

const COURSE_30_VOLCANO_THEME = {
  id: "campaign_volcano_eruption",
  label: "Volcan en éruption",
  sky: "#9a2818",
  ground: "#5a2010",
  groundLine: "#3a1008",
  decor: "#7a3018",
  obstacleHex: "#d03018",
  obstacleHexLight: "#f05830",
  watermark: "volcano",
  watermarkColor: "rgba(255, 130, 48, 0.92)",
};

const COURSE_31_SNOW_THEME = {
  id: "campaign_snowy_mountain",
  label: "Montagne enneigée",
  sky: "#b8d4e8",
  ground: "#e8eef4",
  groundLine: "#98a8b8",
  decor: "#d0dce8",
  obstacleHex: "#5a7088",
  obstacleHexLight: "#7a98b0",
  watermark: "snow_mountain",
  watermarkColor: "rgba(220, 236, 248, 0.92)",
  snowfall: true,
};

const COURSE_42_BLACK_OBSTACLES = {
  obstacleHex: "#141418",
  obstacleHexLight: "#2a2a32",
};

const COURSE_42_VOID_THEME = {
  id: "campaign_void_black",
  label: "Vide noir",
  sky: "#060608",
  ground: "#101014",
  groundLine: "#0a0a0c",
  decor: "#1a1a22",
  obstacleHex: "#141418",
  obstacleHexLight: "#2a2a32",
};

const COURSE_32_CLOUD_THEME = {
  id: "campaign_cloud_sky",
  label: "Ciel nuageux",
  sky: "#9fd4f5",
  ground: "#c8dce8",
  groundLine: "#88b0c8",
  decor: "#dceef8",
  obstacleHex: "#5a88a8",
  obstacleHexLight: "#7aa8c8",
  watermark: "cloudscape",
  watermarkColor: "rgba(255, 255, 255, 0.72)",
};

const COURSE_34_SURFACE_THEME = {
  id: "campaign_surface_entry",
  label: "Ciel bleu",
  sky: "#9fd4f5",
  ground: "#6a9a58",
  groundLine: "#4a7a3a",
  decor: "#8ab878",
  obstacleHex: "#4a6840",
  obstacleHexLight: "#6a8858",
};

const COURSE_34_CAVE_THEME = {
  id: "campaign_cave",
  label: "Grotte",
  sky: "#1a1410",
  ground: "#5a4838",
  groundLine: "#3a2818",
  decor: "#6a5848",
  obstacleHex: "#4a3828",
  obstacleHexLight: "#6a5840",
  watermark: "stalactites",
  watermarkColor: "rgba(120, 100, 82, 0.82)",
};

function generateCourse12Events() {
  return [
    { atDist: 400, type: "obstacle", size: "small" },
    { atDist: 780, type: "pickup", pickupType: "points", yRatio: 0.2 },
    { atDist: 1160, type: "obstacle", size: "small" },
    { atDist: 1580, type: "obstacle", size: "medium" },
    { atDist: 2020, type: "pickup", pickupType: "points", yRatio: 0.34 },
    { atDist: 2480, type: "pit", width: 70 },
    { atDist: 2920, type: "obstacle", size: "medium" },
    { atDist: 3360, type: "obstacle", size: "small" },
    { atDist: 3780, type: "pickup", pickupType: "points", yRatio: 0.48 },
    { atDist: 4220, type: "obstacle", size: "medium" },
    { atDist: 4680, type: "obstacle", size: "large" },
    { atDist: 5120, type: "pickup", pickupType: "points", yRatio: 0.14 },
    { atDist: 5560, type: "pit", width: 68 },
    { atDist: 6000, type: "obstacle", size: "medium" },
    { atDist: 6420, type: "obstacle", size: "small" },
    { atDist: 6860, type: "pickup", pickupType: "points", yRatio: 0.4 },
    { atDist: 7300, type: "obstacle", size: "medium" },
    { atDist: 7740, type: "pit", width: 72 },
    { atDist: 8180, type: "obstacle", size: "large" },
    { atDist: 8620, type: "pickup", pickupType: "points", yRatio: 0.26 },
    { atDist: 9060, type: "obstacle", size: "medium" },
    { atDist: 9480, type: "obstacle", size: "small" },
    { atDist: 9920, type: "pickup", pickupType: "points", yRatio: 0.5 },
    { atDist: 10360, type: "pit", width: 70 },
    { atDist: 10800, type: "obstacle", size: "medium" },
    { atDist: 11220, type: "obstacle", size: "large" },
    { atDist: 11660, type: "obstacle", size: "medium" },
    { atDist: 12100, type: "pickup", pickupType: "points", yRatio: 0.12 },
    { atDist: 12540, type: "obstacle", size: "medium" },
    { atDist: 12980, type: "pit", width: 68 },
    { atDist: 13420, type: "obstacle", size: "large" },
    { atDist: 13860, type: "obstacle", size: "medium" },
    { atDist: 14300, type: "obstacle", size: "small" },
    { atDist: 14740, type: "obstacle", size: "medium" },
  ];
}

function generateCourse14Events() {
  return [
    { atDist: 380, type: "obstacle", size: "small" },
    { atDist: 720, type: "pickup", pickupType: "points", yRatio: 0.24 },
    { atDist: 1080, type: "obstacle", size: "small" },
    { atDist: 1460, type: "pickup", pickupType: "points", yRatio: 0.46 },
    { atDist: 1840, type: "obstacle", size: "medium" },
    { atDist: 2240, type: "pickup", pickupType: "points", yRatio: 0.12 },
    { atDist: 2640, type: "obstacle", size: "small" },
    { atDist: 3040, type: "pickup", pickupType: "points", yRatio: 0.5 },
    { atDist: 3440, type: "obstacle", size: "medium" },
    { atDist: 3860, type: "pickup", pickupType: "points", yRatio: 0.08 },
    { atDist: 4280, type: "obstacle", size: "small" },
    { atDist: 4680, type: "pickup", pickupType: "points", yRatio: 0.38 },
    { atDist: 5080, type: "obstacle", size: "medium" },
    { atDist: 5500, type: "pickup", pickupType: "points", yRatio: 0.16 },
    { atDist: 5920, type: "obstacle", size: "large" },
    { atDist: 6340, type: "pickup", pickupType: "points", yRatio: 0.44 },
    { atDist: 6760, type: "obstacle", size: "medium" },
    { atDist: 7160, type: "pickup", pickupType: "points", yRatio: 0.28 },
    { atDist: 7560, type: "obstacle", size: "small" },
    { atDist: 7960, type: "pickup", pickupType: "points", yRatio: 0.5 },
    { atDist: 8360, type: "obstacle", size: "medium" },
    { atDist: 8780, type: "pickup", pickupType: "points", yRatio: 0.1 },
    { atDist: 9200, type: "obstacle", size: "large" },
    { atDist: 9620, type: "pickup", pickupType: "points", yRatio: 0.42 },
    { atDist: 10040, type: "obstacle", size: "medium" },
    { atDist: 10440, type: "pickup", pickupType: "points", yRatio: 0.2 },
    { atDist: 10840, type: "obstacle", size: "small" },
    { atDist: 11240, type: "pickup", pickupType: "points", yRatio: 0.48 },
    { atDist: 11660, type: "obstacle", size: "medium" },
    { atDist: 12080, type: "pickup", pickupType: "points", yRatio: 0.14 },
    { atDist: 12500, type: "obstacle", size: "large" },
    { atDist: 12920, type: "pickup", pickupType: "points", yRatio: 0.36 },
    { atDist: 13340, type: "obstacle", size: "medium" },
    { atDist: 13760, type: "pickup", pickupType: "points", yRatio: 0.06 },
    { atDist: 14180, type: "obstacle", size: "small" },
    { atDist: 14580, type: "pickup", pickupType: "points", yRatio: 0.5 },
    { atDist: 14980, type: "obstacle", size: "medium" },
    { atDist: 15400, type: "pickup", pickupType: "points", yRatio: 0.22 },
    { atDist: 15820, type: "obstacle", size: "large" },
  ];
}

function generateCourse15Events() {
  return [
    { atDist: 400, type: "obstacle", size: "small" },
    { atDist: 820, type: "pickup", pickupType: "points", yRatio: 0.34 },
    { atDist: 1240, type: "obstacle", size: "small" },
    { atDist: 1680, type: "obstacle", size: "medium" },
    { atDist: 2140, type: "obstacle", size: "small" },
    { atDist: 2580, type: "obstacle", size: "medium" },
    { atDist: 3040, type: "platform", width: 220, rise: 88 },
    { atDist: 3200, type: "pickup", pickupType: "points", yAboveGround: 168 },
    { atDist: 3640, type: "obstacle", size: "medium" },
    { atDist: 4100, type: "obstacle", size: "small" },
    { atDist: 4560, type: "obstacle", size: "large" },
    { atDist: 5020, type: "obstacle", size: "medium" },
    { atDist: 5480, type: "obstacle", size: "small" },
    { atDist: 5940, type: "obstacle", size: "medium" },
    { atDist: 6400, type: "obstacle", size: "large" },
    { atDist: 6860, type: "obstacle", size: "medium" },
    { atDist: 7320, type: "platform", width: 220, rise: 88 },
    { atDist: 7480, type: "pickup", pickupType: "points", yAboveGround: 168 },
    { atDist: 7920, type: "obstacle", size: "medium" },
    { atDist: 8380, type: "obstacle", size: "small" },
    { atDist: 8840, type: "obstacle", size: "large" },
    { atDist: 9300, type: "obstacle", size: "medium" },
    { atDist: 9760, type: "obstacle", size: "small" },
    { atDist: 10220, type: "obstacle", size: "medium" },
    { atDist: 10680, type: "obstacle", size: "large" },
    { atDist: 11140, type: "obstacle", size: "medium" },
    { atDist: 11600, type: "obstacle", size: "small" },
    { atDist: 12060, type: "obstacle", size: "medium" },
    { atDist: 12520, type: "obstacle", size: "large" },
    { atDist: 12980, type: "obstacle", size: "medium" },
    { atDist: 13440, type: "obstacle", size: "small" },
    { atDist: 13900, type: "obstacle", size: "medium" },
    { atDist: 14360, type: "obstacle", size: "large" },
    { atDist: 14820, type: "obstacle", size: "medium" },
    { atDist: 15280, type: "obstacle", size: "small" },
    { atDist: 15740, type: "obstacle", size: "medium" },
    { atDist: 16200, type: "obstacle", size: "large" },
  ];
}

function generateCourse18Events() {
  return [
    { atDist: 400, type: "obstacle", size: "medium" },
    { atDist: 880, type: "pickup", pickupType: "points", yRatio: 0.32 },
    { atDist: 1280, type: "obstacle", size: "medium" },
    { atDist: 1720, type: "obstacle", size: "large" },
    { atDist: 2160, type: "obstacle", size: "medium" },
    { atDist: 2600, type: "obstacle", size: "large" },
    { atDist: 3040, type: "obstacle", size: "medium" },
    { atDist: 3480, type: "obstacle", size: "medium" },
    { atDist: 3920, type: "obstacle", size: "large" },
    { atDist: 4360, type: "obstacle", size: "medium" },
    { atDist: 4800, type: "obstacle", size: "large" },
    { atDist: 5240, type: "pickup", pickupType: "points", yRatio: 0.46 },
    { atDist: 5680, type: "obstacle", size: "medium" },
    { atDist: 6120, type: "obstacle", size: "large" },
    { atDist: 6560, type: "obstacle", size: "medium" },
    { atDist: 7000, type: "obstacle", size: "large" },
    { atDist: 7440, type: "obstacle", size: "medium" },
    { atDist: 7880, type: "obstacle", size: "medium" },
    { atDist: 8320, type: "obstacle", size: "large" },
    { atDist: 8760, type: "obstacle", size: "medium" },
    { atDist: 9200, type: "obstacle", size: "large" },
    { atDist: 9640, type: "obstacle", size: "medium" },
    { atDist: 10080, type: "pickup", pickupType: "points", yRatio: 0.14 },
    { atDist: 10520, type: "obstacle", size: "large" },
    { atDist: 10960, type: "obstacle", size: "medium" },
    { atDist: 11400, type: "obstacle", size: "large" },
    { atDist: 11840, type: "obstacle", size: "medium" },
    { atDist: 12280, type: "obstacle", size: "large" },
    { atDist: 12720, type: "obstacle", size: "medium" },
    { atDist: 13160, type: "obstacle", size: "medium" },
    { atDist: 13600, type: "obstacle", size: "large" },
    { atDist: 14040, type: "obstacle", size: "medium" },
    { atDist: 14480, type: "obstacle", size: "large" },
    { atDist: 14920, type: "obstacle", size: "medium" },
    { atDist: 15360, type: "obstacle", size: "large" },
    { atDist: 15800, type: "obstacle", size: "medium" },
    { atDist: 16240, type: "obstacle", size: "large" },
    { atDist: 16680, type: "obstacle", size: "medium" },
    { atDist: 17120, type: "obstacle", size: "large" },
  ];
}

function generateCourse20Events(finishDistance) {
  const events = [];
  const platRise = 88;
  const startSafeEnd = 1050;
  const endSafeStart = finishDistance - 1050;
  const platWidths = [240, 200, 280, 180, 260, 220, 300, 190];

  events.push({ atDist: 420, type: "obstacle", size: "small" });
  events.push({ atDist: 680, type: "platform", width: 280, rise: platRise });
  events.push({ atDist: 860, type: "pickup", pickupType: "points", yAboveGround: 168 });

  let platDist = 1120;
  let platIdx = 0;
  while (platDist < endSafeStart - 320) {
    const w = platWidths[platIdx % platWidths.length];
    events.push({ atDist: platDist, type: "platform", width: w, rise: platRise });
    if (platIdx % 5 === 2) {
      events.push({
        atDist: platDist + Math.min(90, Math.floor(w * 0.35)),
        type: "pickup",
        pickupType: "points",
        yAboveGround: 168,
      });
    }
    platIdx += 1;
    const jumpGap = 214 + (platIdx % 4) * 30;
    platDist += w + jumpGap;
  }

  const obSizes = ["medium", "large", "medium", "large", "medium"];
  let obDist = startSafeEnd;
  let obIdx = 0;
  while (obDist < endSafeStart) {
    events.push({
      atDist: obDist,
      type: "obstacle",
      size: obSizes[obIdx % obSizes.length],
    });
    obDist += 236 + (obIdx % 4) * 30;
    obIdx += 1;
  }

  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function generateCourse21Events(finishDistance) {
  const events = [];
  const sizes = ["medium", "large", "medium", "large", "medium"];
  let dist = 360;
  let obIdx = 0;
  while (dist < finishDistance - 900) {
    const r = seededUnit(21, dist);
    if (obIdx > 0 && obIdx % 13 === 7) {
      events.push({
        atDist: Math.round(dist),
        type: "pickup",
        pickupType: "points",
        yRatio: 0.1 + r * 0.4,
      });
      dist += 200;
      continue;
    }
    events.push({
      atDist: Math.round(dist),
      type: "obstacle",
      size: sizes[obIdx % sizes.length],
    });
    obIdx += 1;
    dist += 296 + (obIdx % 4) * 26 + Math.round(r * 36);
  }
  return events;
}

function generateCourse22Events(finishDistance) {
  const events = [];
  let dist = 340;
  let idx = 0;
  while (dist < finishDistance - 900) {
    const r = seededUnit(22, dist);
    const atDist = Math.round(dist);
    if (idx % 2 === 0) {
      events.push({
        atDist,
        type: "pit",
        width: 66 + Math.round(r * 9),
      });
    } else {
      events.push({
        atDist,
        type: "obstacle",
        size: "small",
      });
    }
    idx += 1;
    dist += 248 + (idx % 4) * 26 + Math.round(r * 32);
  }
  events.push(
    { atDist: 2280, type: "pickup", pickupType: "points", yRatio: 0.26 },
    { atDist: 7680, type: "pickup", pickupType: "points", yRatio: 0.44 },
    { atDist: 13080, type: "pickup", pickupType: "points", yRatio: 0.14 }
  );
  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function generateCourse23Events(finishDistance) {
  const events = [];
  const sizes = ["small", "medium", "small", "medium", "medium"];
  const bigPitAt = finishDistance - 2040;
  let dist = 380;
  let obIdx = 0;
  while (dist < bigPitAt - 520) {
    const r = seededUnit(23, dist);
    events.push({
      atDist: Math.round(dist),
      type: "obstacle",
      size: sizes[obIdx % sizes.length],
    });
    obIdx += 1;
    dist += 278 + (obIdx % 4) * 24 + Math.round(r * 32);
  }
  events.push(
    { atDist: 2680, type: "pickup", pickupType: "points", yRatio: 0.28 },
    { atDist: 8800, type: "pickup", pickupType: "points", yRatio: 0.46 },
    { atDist: 14920, type: "pickup", pickupType: "points", yRatio: 0.16 },
    { atDist: bigPitAt, type: "pit", width: 228 }
  );
  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function generateCourse25Events(finishDistance, courseId, profile) {
  const events = generateEvents(courseId, finishDistance, profile);
  events.push({
    atDist: Math.round(finishDistance * 0.5),
    type: "speedBoost",
    speed: 7,
  });
  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function generateCourse24Events(finishDistance) {
  const events = [];
  let dist = 420;
  let idx = 0;
  while (dist < finishDistance - 1000) {
    const r = seededUnit(24, dist);
    const baseWidth = 176 + Math.round(r * 32);
    events.push({
      atDist: Math.round(dist),
      type: "pit",
      width: idx % 3 === 2 ? baseWidth + 48 : baseWidth,
    });
    idx += 1;
    dist += 388 + (idx % 3) * 20 + Math.round(r * 34);
  }
  events.push(
    { atDist: 2400, type: "pickup", pickupType: "points", yRatio: 0.26 },
    { atDist: 5200, type: "pickup", pickupType: "points", yRatio: 0.44 },
    { atDist: 8000, type: "pickup", pickupType: "points", yRatio: 0.14 },
    { atDist: 10800, type: "pickup", pickupType: "points", yRatio: 0.38 },
    { atDist: 13600, type: "pickup", pickupType: "points", yRatio: 0.22 },
    { atDist: 16200, type: "pickup", pickupType: "points", yRatio: 0.48 }
  );
  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function generateCourse19Events() {
  return [
    { atDist: 380, type: "obstacle", size: "medium" },
    { atDist: 840, type: "pickup", pickupType: "points", yRatio: 0.34 },
    { atDist: 1220, type: "obstacle", size: "large" },
    { atDist: 1640, type: "obstacle", size: "medium" },
    { atDist: 2060, type: "obstacle", size: "large" },
    { atDist: 2480, type: "obstacle", size: "medium" },
    { atDist: 2900, type: "obstacle", size: "large" },
    { atDist: 3320, type: "obstacle", size: "medium" },
    { atDist: 3740, type: "obstacle", size: "medium" },
    { atDist: 4160, type: "obstacle", size: "large" },
    { atDist: 4580, type: "obstacle", size: "medium" },
    { atDist: 5000, type: "obstacle", size: "large" },
    { atDist: 5420, type: "pickup", pickupType: "points", yRatio: 0.12 },
    { atDist: 5840, type: "obstacle", size: "medium" },
    { atDist: 6260, type: "obstacle", size: "large" },
    { atDist: 6680, type: "obstacle", size: "medium" },
    { atDist: 7100, type: "obstacle", size: "large" },
    { atDist: 7520, type: "obstacle", size: "medium" },
    { atDist: 7940, type: "obstacle", size: "large" },
    { atDist: 8360, type: "obstacle", size: "medium" },
    { atDist: 8780, type: "obstacle", size: "medium" },
    { atDist: 9200, type: "obstacle", size: "large" },
    { atDist: 9620, type: "obstacle", size: "medium" },
    { atDist: 10040, type: "pickup", pickupType: "points", yRatio: 0.48 },
    { atDist: 10460, type: "obstacle", size: "large" },
    { atDist: 10880, type: "obstacle", size: "medium" },
    { atDist: 11300, type: "obstacle", size: "large" },
    { atDist: 11720, type: "obstacle", size: "medium" },
    { atDist: 12140, type: "obstacle", size: "large" },
    { atDist: 12560, type: "obstacle", size: "medium" },
    { atDist: 12980, type: "obstacle", size: "large" },
    { atDist: 13400, type: "obstacle", size: "medium" },
    { atDist: 13820, type: "obstacle", size: "medium" },
    { atDist: 14240, type: "obstacle", size: "large" },
    { atDist: 14660, type: "obstacle", size: "medium" },
    { atDist: 15080, type: "obstacle", size: "large" },
    { atDist: 15500, type: "obstacle", size: "medium" },
    { atDist: 15920, type: "obstacle", size: "large" },
    { atDist: 16340, type: "obstacle", size: "medium" },
    { atDist: 16760, type: "obstacle", size: "large" },
    { atDist: 17180, type: "obstacle", size: "medium" },
    { atDist: 17600, type: "obstacle", size: "large" },
  ];
}

function generateCourse16Events() {
  return [
    { atDist: 420, type: "obstacle", size: "large" },
    { atDist: 900, type: "pickup", pickupType: "points", yRatio: 0.32 },
    { atDist: 1320, type: "obstacle", size: "large" },
    { atDist: 1760, type: "obstacle", size: "large" },
    { atDist: 2200, type: "pickup", pickupType: "points", yRatio: 0.14 },
    { atDist: 2640, type: "obstacle", size: "large" },
    { atDist: 3080, type: "obstacle", size: "large" },
    { atDist: 3520, type: "pickup", pickupType: "points", yRatio: 0.48 },
    { atDist: 3960, type: "obstacle", size: "large" },
    { atDist: 4400, type: "obstacle", size: "large" },
    { atDist: 4840, type: "pickup", pickupType: "points", yRatio: 0.22 },
    { atDist: 5280, type: "obstacle", size: "large" },
    { atDist: 5720, type: "obstacle", size: "large" },
    { atDist: 6160, type: "pickup", pickupType: "points", yRatio: 0.5 },
    { atDist: 6600, type: "obstacle", size: "large" },
    { atDist: 7040, type: "obstacle", size: "large" },
    { atDist: 7480, type: "pickup", pickupType: "points", yRatio: 0.1 },
    { atDist: 7920, type: "obstacle", size: "large" },
    { atDist: 8360, type: "obstacle", size: "large" },
    { atDist: 8800, type: "obstacle", size: "large" },
    { atDist: 9240, type: "obstacle", size: "large" },
    { atDist: 9680, type: "obstacle", size: "large" },
    { atDist: 10120, type: "obstacle", size: "large" },
    { atDist: 10560, type: "obstacle", size: "large" },
    { atDist: 11000, type: "obstacle", size: "large" },
    { atDist: 11440, type: "obstacle", size: "large" },
    { atDist: 11880, type: "obstacle", size: "large" },
    { atDist: 12320, type: "obstacle", size: "large" },
    { atDist: 12760, type: "obstacle", size: "large" },
    { atDist: 13200, type: "obstacle", size: "large" },
    { atDist: 13640, type: "obstacle", size: "large" },
    { atDist: 14080, type: "obstacle", size: "large" },
    { atDist: 14520, type: "obstacle", size: "large" },
    { atDist: 14960, type: "obstacle", size: "large" },
    { atDist: 15580, type: "obstacle", size: "large" },
    { atDist: 15626, type: "obstacle", size: "large" },
    { atDist: 15672, type: "obstacle", size: "large" },
    { atDist: 15718, type: "obstacle", size: "large" },
    { atDist: 15764, type: "obstacle", size: "large" },
    { atDist: 15810, type: "obstacle", size: "large" },
    { atDist: 15960, type: "obstacle", size: "large" },
    { atDist: 15998, type: "obstacle", size: "large" },
    { atDist: 16036, type: "obstacle", size: "large" },
    { atDist: 16074, type: "obstacle", size: "large" },
  ];
}

function generateCourse13Events() {
  return [
    { atDist: 420, type: "obstacle", size: "small" },
    { atDist: 800, type: "pickup", pickupType: "points", yRatio: 0.22 },
    { atDist: 1180, type: "obstacle", size: "small" },
    { atDist: 1580, type: "obstacle", size: "medium" },
    { atDist: 2020, type: "pickup", pickupType: "points", yRatio: 0.36 },
    { atDist: 2460, type: "obstacle", size: "medium" },
    { atDist: 2900, type: "obstacle", size: "small" },
    { atDist: 3320, type: "pickup", pickupType: "points", yRatio: 0.48 },
    { atDist: 3760, type: "obstacle", size: "medium" },
    { atDist: 4200, type: "obstacle", size: "large" },
    { atDist: 4640, type: "pickup", pickupType: "points", yRatio: 0.14 },
    { atDist: 5080, type: "obstacle", size: "medium" },
    { atDist: 5500, type: "obstacle", size: "small" },
    { atDist: 5940, type: "pickup", pickupType: "points", yRatio: 0.42 },
    { atDist: 6380, type: "obstacle", size: "medium" },
    { atDist: 6820, type: "obstacle", size: "large" },
    { atDist: 7260, type: "pickup", pickupType: "points", yRatio: 0.28 },
    { atDist: 7700, type: "obstacle", size: "medium" },
    { atDist: 8120, type: "obstacle", size: "small" },
    { atDist: 8560, type: "pickup", pickupType: "points", yRatio: 0.5 },
    { atDist: 9000, type: "obstacle", size: "medium" },
    { atDist: 9440, type: "obstacle", size: "large" },
    { atDist: 9880, type: "pickup", pickupType: "points", yRatio: 0.18 },
    { atDist: 10320, type: "obstacle", size: "medium" },
    { atDist: 10760, type: "obstacle", size: "small" },
    { atDist: 11200, type: "obstacle", size: "medium" },
    { atDist: 11640, type: "obstacle", size: "large" },
    { atDist: 12080, type: "obstacle", size: "medium" },
    { atDist: 12520, type: "obstacle", size: "small" },
    { atDist: 12960, type: "obstacle", size: "medium" },
    { atDist: 13400, type: "obstacle", size: "large" },
    { atDist: 13840, type: "obstacle", size: "medium" },
    { atDist: 14280, type: "obstacle", size: "small" },
    { atDist: 14720, type: "obstacle", size: "medium" },
    { atDist: 15160, type: "obstacle", size: "medium" },
  ];
}

function generateCourse26Events() {
  return [
    { atDist: 4800, type: "pickup", pickupType: "points", yRatio: 0.26 },
    { atDist: 10100, type: "pickup", pickupType: "points", yRatio: 0.44 },
    { atDist: 15600, type: "pickup", pickupType: "points", yRatio: 0.14 },
  ];
}

function generateCourse27Events(finishDistance) {
  const events = [];
  const sizes = ["medium", "large", "medium", "large", "medium", "large"];
  const pickups = [
    { atDist: 3100, yRatio: 0.24 },
    { atDist: 7600, yRatio: 0.4 },
    { atDist: 12100, yRatio: 0.14 },
    { atDist: 16600, yRatio: 0.34 },
  ];
  let pickupIdx = 0;
  let dist = 360;
  let obIdx = 0;

  while (dist < finishDistance - 950) {
    while (
      pickupIdx < pickups.length &&
      pickups[pickupIdx].atDist <= Math.round(dist)
    ) {
      const p = pickups[pickupIdx];
      events.push({
        atDist: p.atDist,
        type: "pickup",
        pickupType: "points",
        yRatio: p.yRatio,
      });
      pickupIdx += 1;
    }
    const r = seededUnit(27, dist);
    if (obIdx > 0 && obIdx % 12 === 6) {
      events.push({
        atDist: Math.round(dist),
        type: "pit",
        width: 70 + Math.round(r * 14),
      });
      dist += 300 + Math.round(r * 24);
      obIdx += 1;
      continue;
    }
    events.push({
      atDist: Math.round(dist),
      type: "obstacle",
      size: sizes[obIdx % sizes.length],
    });
    obIdx += 1;
    dist += 236 + (obIdx % 3) * 20 + Math.round(r * 26);
  }

  while (pickupIdx < pickups.length) {
    const p = pickups[pickupIdx];
    events.push({
      atDist: p.atDist,
      type: "pickup",
      pickupType: "points",
      yRatio: p.yRatio,
    });
    pickupIdx += 1;
  }

  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function generateCourse28Events(finishDistance) {
  const events = [];
  const sizes = ["medium", "large", "medium", "large", "medium"];
  const bigPitAt = 9360;
  const bigPitWidth = 1220;
  const gapResume = bigPitAt + bigPitWidth + 140;

  let dist = 380;
  let obIdx = 0;
  while (dist < bigPitAt - 720) {
    const r = seededUnit(28, dist);
    events.push({
      atDist: Math.round(dist),
      type: "obstacle",
      size: sizes[obIdx % sizes.length],
    });
    obIdx += 1;
    dist += 264 + (obIdx % 3) * 22 + Math.round(r * 28);
  }

  events.push(
    { atDist: 2480, type: "pickup", pickupType: "points", yRatio: 0.28 },
    { atDist: 6120, type: "pickup", pickupType: "points", yRatio: 0.42 },
    {
      atDist: bigPitAt - 300,
      type: "cloud",
      offset: 500,
      yAboveGround: 102,
      rideSec: 4.25,
    },
    { atDist: bigPitAt, type: "pit", width: bigPitWidth },
    { atDist: 13920, type: "pickup", pickupType: "points", yRatio: 0.16 }
  );

  dist = gapResume;
  obIdx = 0;
  while (dist < finishDistance - 960) {
    const r = seededUnit(28, dist + 5000);
    events.push({
      atDist: Math.round(dist),
      type: "obstacle",
      size: sizes[(obIdx + 1) % sizes.length],
    });
    obIdx += 1;
    dist += 252 + (obIdx % 3) * 24 + Math.round(r * 30);
  }

  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function generateCourse29Events(finishDistance) {
  const events = [];
  const sizes = ["medium", "large", "medium", "large", "medium", "large"];
  const cloudPitAt = 13400;
  const cloudPitWidth = 980;
  const gapResume = cloudPitAt + cloudPitWidth + 120;
  const pickups = [
    { atDist: 2200, yRatio: 0.22 },
    { atDist: 5200, yRatio: 0.4 },
    { atDist: 8200, yRatio: 0.14 },
    { atDist: 11200, yRatio: 0.36 },
    { atDist: 14200, yRatio: 0.48 },
    { atDist: 17200, yRatio: 0.18 },
    { atDist: 20200, yRatio: 0.32 },
    { atDist: 23200, yRatio: 0.44 },
    { atDist: 25600, yRatio: 0.26 },
  ];

  const pushPickupsUpTo = (limit) => {
    for (const p of pickups) {
      if (p.atDist > limit) break;
      if (!events.some((e) => e.type === "pickup" && e.atDist === p.atDist)) {
        events.push({
          atDist: p.atDist,
          type: "pickup",
          pickupType: "points",
          yRatio: p.yRatio,
        });
      }
    }
  };

  let dist = 360;
  let obIdx = 0;
  while (dist < cloudPitAt - 640) {
    pushPickupsUpTo(Math.round(dist));
    const r = seededUnit(29, dist);
    events.push({
      atDist: Math.round(dist),
      type: "obstacle",
      size: sizes[obIdx % sizes.length],
    });
    obIdx += 1;
    dist += 244 + (obIdx % 3) * 18 + Math.round(r * 24);
  }

  events.push(
    {
      atDist: cloudPitAt - 280,
      type: "cloud",
      offset: 480,
      yAboveGround: 102,
      rideSec: 3.55,
    },
    { atDist: cloudPitAt, type: "pit", width: cloudPitWidth }
  );

  dist = gapResume;
  obIdx = 0;
  while (dist < finishDistance - 1000) {
    pushPickupsUpTo(Math.round(dist));
    const r = seededUnit(29, dist + 3000);
    events.push({
      atDist: Math.round(dist),
      type: "obstacle",
      size: sizes[(obIdx + 1) % sizes.length],
    });
    obIdx += 1;
    dist += 248 + (obIdx % 3) * 18 + Math.round(r * 24);
  }

  for (const p of pickups) {
    if (!events.some((e) => e.type === "pickup" && e.atDist === p.atDist)) {
      events.push({
        atDist: p.atDist,
        type: "pickup",
        pickupType: "points",
        yRatio: p.yRatio,
      });
    }
  }

  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function generateCourse30Events(finishDistance) {
  const events = [];
  const sizes = ["medium", "large", "medium", "large", "medium"];

  events.push(
    { atDist: 2800, type: "pickup", pickupType: "points", yRatio: 0.28 },
    { atDist: 11000, type: "pickup", pickupType: "points", yRatio: 0.4 },
    { atDist: 19000, type: "pickup", pickupType: "points", yRatio: 0.18 }
  );

  const fireballs = [
    { atDist: 2600, xOffset: 180 },
    { atDist: 3900, xOffset: 520 },
    { atDist: 5200, xOffset: 460 },
    { atDist: 6500, xOffset: 300 },
    { atDist: 7800, xOffset: 240 },
    { atDist: 10400, xOffset: 560 },
    { atDist: 11700, xOffset: 480 },
    { atDist: 13000, xOffset: 320 },
    { atDist: 14300, xOffset: 380 },
    { atDist: 15600, xOffset: 500 },
    { atDist: 16900, xOffset: 260 },
    { atDist: 18200, xOffset: 200 },
    { atDist: 20800, xOffset: 420 },
    { atDist: 21800, xOffset: 540 },
  ];

  let dist = 400;
  let obIdx = 0;
  while (dist < finishDistance - 920) {
    const r = seededUnit(30, dist);
    events.push({
      atDist: Math.round(dist),
      type: "obstacle",
      size: sizes[obIdx % sizes.length],
    });
    obIdx += 1;
    dist += 398 + (obIdx % 4) * 34 + Math.round(r * 42);
  }

  for (const fb of fireballs) {
    events.push({ type: "fireball", ...fb });
  }

  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function generateCourse31Events(finishDistance) {
  const events = [];
  const sizes = ["medium", "large", "medium", "large", "medium"];
  const pitAt = 9000;
  const pitWidth = 2720;
  const gapResume = pitAt + pitWidth + 120;

  let dist = 380;
  let obIdx = 0;
  while (dist < pitAt - 700) {
    const r = seededUnit(31, dist);
    events.push({
      atDist: Math.round(dist),
      type: "obstacle",
      size: sizes[obIdx % sizes.length],
    });
    obIdx += 1;
    dist += 258 + (obIdx % 3) * 22 + Math.round(r * 28);
  }

  events.push(
    { atDist: 2600, type: "pickup", pickupType: "points", yRatio: 0.3 },
    { atDist: 6200, type: "pickup", pickupType: "points", yRatio: 0.42 },
    {
      atDist: pitAt - 300,
      type: "cloud",
      offset: 520,
      yAboveGround: 96,
      rideSec: 2.65,
    },
    { atDist: pitAt, type: "pit", width: pitWidth },
    {
      atDist: pitAt + Math.round(pitWidth * 0.44),
      type: "cloud",
      offset: 760,
      yAboveGround: 112,
      rideSec: 3.75,
    },
    { atDist: 15200, type: "pickup", pickupType: "points", yRatio: 0.18 }
  );

  dist = gapResume;
  obIdx = 0;
  while (dist < finishDistance - 940) {
    const r = seededUnit(31, dist + 4000);
    events.push({
      atDist: Math.round(dist),
      type: "obstacle",
      size: sizes[(obIdx + 1) % sizes.length],
    });
    obIdx += 1;
    dist += 372 + (obIdx % 3) * 34 + Math.round(r * 44);
  }

  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function generateCourse32Events(finishDistance) {
  const events = [];
  const pitAt = 480;
  const landingAt = finishDistance - 680;
  const pitWidth = landingAt - pitAt;
  const cloudOffsets = [320, 440, 360, 500];
  const cloudHeights = [94, 106, 88, 112, 100, 92];

  events.push(
    {
      atDist: pitAt - 260,
      type: "cloud",
      offset: 480,
      yAboveGround: 98,
      rideSec: 2.45,
    },
    { atDist: pitAt, type: "pit", width: pitWidth },
    {
      atDist: pitAt + Math.round(pitWidth * 0.24),
      type: "pickup",
      pickupType: "points",
      yRatio: 0.26,
    },
    {
      atDist: pitAt + Math.round(pitWidth * 0.52),
      type: "pickup",
      pickupType: "points",
      yRatio: 0.38,
    },
    {
      atDist: pitAt + Math.round(pitWidth * 0.8),
      type: "pickup",
      pickupType: "points",
      yRatio: 0.2,
    }
  );

  let cloudDist = pitAt + 340;
  let cloudIdx = 0;
  while (cloudDist < landingAt - 340) {
    events.push({
      atDist: Math.round(cloudDist),
      type: "cloud",
      offset: cloudOffsets[cloudIdx % cloudOffsets.length],
      yAboveGround: cloudHeights[cloudIdx % cloudHeights.length],
      rideSec: 2.2 + (cloudIdx % 3) * 0.18,
    });
    cloudIdx += 1;
    cloudDist += 348 + (cloudIdx % 4) * 26;
  }

  events.push({
    atDist: landingAt - 300,
    type: "cloud",
    offset: 420,
    yAboveGround: 96,
    rideSec: 3.1,
  });

  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function generateCourse34SurfaceEvents() {
  const events = [];
  const pitAt = 640;
  const pitWidth = 96;
  const wallStart = pitAt + pitWidth + 920;

  events.push({
    atDist: pitAt,
    type: "pit",
    width: pitWidth,
    undergroundEntry: true,
  });

  let dist = wallStart;
  let obIdx = 0;
  while (dist < 4500) {
    events.push({
      atDist: Math.round(dist),
      type: "obstacle",
      size: "large",
    });
    obIdx += 1;
    dist += 66 + (obIdx % 3) * 8;
  }

  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function generateCourse34UndergroundEvents(finishDistance) {
  const events = [];
  const sizes = ["small", "medium", "large", "medium", "small"];

  events.push(
    { atDist: 3600, type: "pickup", pickupType: "points", yRatio: 0.3 },
    { atDist: 10200, type: "pickup", pickupType: "points", yRatio: 0.42 },
    { atDist: 16800, type: "pickup", pickupType: "points", yRatio: 0.22 }
  );

  let dist = 520;
  let obIdx = 0;
  while (dist < finishDistance - 920) {
    const r = seededUnit(34, dist + 1200);
    events.push({
      atDist: Math.round(dist),
      type: "obstacle",
      size: sizes[obIdx % sizes.length],
    });
    obIdx += 1;
    dist += 258 + (obIdx % 3) * 22 + Math.round(r * 26);
  }

  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function generateCourse35Events(finishDistance) {
  const events = [];
  const fireballOffsets = [140, 400, 260, 500, 200, 340, 120, 460, 300, 420];

  let fbDist = 1600;
  let fbIdx = 0;
  while (fbDist < finishDistance - 360) {
    const r = seededUnit(35, fbDist + 900);
    const r2 = seededUnit(35, fbDist + 1700);
    const r3 = seededUnit(35, fbDist + 2500);
    const xBase = fireballOffsets[fbIdx % fireballOffsets.length];
    const ramp = Math.min(1, fbIdx / 32);

    events.push({
      atDist: Math.round(fbDist),
      type: "fireball",
      xOffset: xBase + Math.round(r * 56),
      vy: 6.1 + r2 * 2.9,
      radius: 11 + Math.round(r3 * 4),
      lingerSec: 1.38 - ramp * 0.08,
    });

    if (r > 0.32) {
      events.push({
        atDist: Math.round(fbDist + 90 + r2 * 110),
        type: "fireball",
        xOffset: fireballOffsets[(fbIdx + 4) % fireballOffsets.length] + Math.round(r3 * 64),
        vy: 6.5 + r * 2.4,
        radius: 10 + Math.round(r2 * 4),
        lingerSec: 1.28 - ramp * 0.06,
      });
    }

    if (r2 > 0.76) {
      events.push({
        atDist: Math.round(fbDist + 150 + r * 140),
        type: "fireball",
        xOffset: fireballOffsets[(fbIdx + 7) % fireballOffsets.length] + Math.round(r * 72),
        vy: 6.9 + r3 * 2.2,
        radius: 12 + Math.round(r * 3),
        lingerSec: 1.18,
      });
    }

    fbIdx += 1;
    fbDist += 470 - ramp * 55 + (fbIdx % 4) * 36 + Math.round(r * 62);
  }

  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function generateCourse36Events(finishDistance) {
  const events = [];
  const pickupYRatios = [0.22, 0.38, 0.14, 0.46, 0.28, 0.42, 0.18, 0.5, 0.32];
  const pickupStep = (finishDistance - 2400) / 10;
  const sizes = ["medium", "large", "medium", "large", "medium"];

  for (let i = 0; i < 9; i += 1) {
    events.push({
      atDist: Math.round(1200 + pickupStep * (i + 1)),
      type: "pickup",
      pickupType: "points",
      yRatio: pickupYRatios[i],
    });
  }

  events.push({
    atDist: Math.round(finishDistance * 0.46),
    type: "cloud",
    offset: 360,
    yAboveGround: 92,
    evasive: true,
  });

  let dist = 520;
  let obIdx = 0;
  while (dist < finishDistance - 880) {
    const r = seededUnit(36, dist);
    events.push({
      atDist: Math.round(dist),
      type: "obstacle",
      size: sizes[obIdx % sizes.length],
    });
    obIdx += 1;
    dist += 298 + (obIdx % 3) * 26 + Math.round(r * 44);
  }

  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function generateCourse37Events(finishDistance) {
  const events = [];
  const sizes = ["medium", "large", "medium", "large", "medium"];

  events.push(
    { atDist: Math.round(finishDistance * 0.22), type: "pickup", pickupType: "points", yRatio: 0.28 },
    { atDist: Math.round(finishDistance * 0.5), type: "pickup", pickupType: "points", yRatio: 0.42 },
    { atDist: Math.round(finishDistance * 0.76), type: "pickup", pickupType: "points", yRatio: 0.18 }
  );

  let dist = 450;
  let obIdx = 0;

  while (dist < finishDistance - 900) {
    const r = seededUnit(37, dist);
    events.push({
      atDist: Math.round(dist),
      type: "obstacle",
      size: sizes[obIdx % sizes.length],
    });
    obIdx += 1;
    dist += 308 + (obIdx % 3) * 28 + Math.round(r * 48);
  }

  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function generateCourse38Events(finishDistance) {
  const events = [];
  const sizes = ["medium", "large", "medium", "large"];

  events.push(
    { atDist: 960, type: "pickup", pickupType: "points", yRatio: 0.32 },
    { atDist: 1920, type: "pickup", pickupType: "points", yRatio: 0.22 },
    { atDist: 2880, type: "pickup", pickupType: "points", yRatio: 0.38 },
    { atDist: 3600, type: "bank_wheel" }
  );

  let dist = 480;
  let obIdx = 0;
  while (dist < finishDistance - 920) {
    const r = seededUnit(38, dist);
    events.push({
      atDist: Math.round(dist),
      type: "obstacle",
      size: sizes[obIdx % sizes.length],
    });
    obIdx += 1;
    dist += 288 + (obIdx % 3) * 26 + Math.round(r * 46);
  }

  let pitDist = 1680;
  let pitIdx = 0;
  while (pitDist < finishDistance - 1080) {
    const r = seededUnit(38, pitDist + 7);
    events.push({
      atDist: Math.round(pitDist),
      type: "pit",
      width: 62 + Math.round(r * 16),
    });
    pitIdx += 1;
    pitDist += 500 + pitIdx * 22 + Math.round(r * 88);
  }

  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function generateCourse39Events(finishDistance) {
  const events = [];
  const sizes = ["medium", "large", "medium"];

  events.push(
    { atDist: 1080, type: "pickup", pickupType: "points", yRatio: 0.28 },
    {
      atDist: Math.round(finishDistance * 0.42),
      type: "pickup",
      pickupType: "points",
      yRatio: 0.36,
    },
    {
      atDist: Math.round(finishDistance * 0.76),
      type: "pickup",
      pickupType: "points",
      yRatio: 0.2,
    }
  );

  const passages = [
    { slowAt: 7020, start: 7480 },
    { slowAt: 12960, start: 13420 },
    { slowAt: 18420, start: 18880 },
  ];

  for (const passage of passages) {
    events.push({
      atDist: passage.slowAt,
      type: "pickup",
      pickupType: "slow",
      yRatio: 0.26,
      slowFactor: 0.46,
      slowRecoverSec: 4,
    });
    events.push(
      { atDist: passage.start, type: "obstacle", size: "large" },
      { atDist: passage.start + 210, type: "pit", width: 70 },
      { atDist: passage.start + 360, type: "obstacle", size: "medium" },
      { atDist: passage.start + 540, type: "obstacle", size: "large" }
    );
  }

  const skipZones = passages.map((p) => [p.slowAt - 240, p.start + 760]);
  let dist = 440;
  let obIdx = 0;
  while (dist < finishDistance - 920) {
    const inPassage = skipZones.some(([from, to]) => dist >= from && dist <= to);
    if (!inPassage) {
      const r = seededUnit(39, dist);
      events.push({
        atDist: Math.round(dist),
        type: "obstacle",
        size: sizes[obIdx % sizes.length],
      });
      obIdx += 1;
      dist += 302 + (obIdx % 3) * 28 + Math.round(r * 44);
    } else {
      dist += 180;
    }
  }

  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function generateCourse40Events(finishDistance) {
  const events = [];

  events.push(
    { atDist: 1260, type: "pickup", pickupType: "points", yRatio: 0.3 },
    {
      atDist: Math.round(finishDistance * 0.46),
      type: "pickup",
      pickupType: "points",
      yRatio: 0.24,
    },
    {
      atDist: Math.round(finishDistance * 0.74),
      type: "pickup",
      pickupType: "points",
      yRatio: 0.36,
    }
  );

  const reliefBubbles = [
    { at: 3000, y: 0.26 },
    { at: 5800, y: 0.44 },
    { at: 8600, y: 0.18 },
    { at: 11400, y: 0.4 },
    { at: 14200, y: 0.22 },
    { at: 17000, y: 0.46 },
    { at: 19800, y: 0.16 },
    { at: 22600, y: 0.38 },
  ];

  for (const bubble of reliefBubbles) {
    events.push({
      atDist: bubble.at,
      type: "pickup",
      pickupType: "slow",
      yRatio: bubble.y,
      slowFactor: 0.5,
      slowRecoverSec: 5,
      boulderReliefSec: 5,
    });
  }

  const sizes = ["medium", "large", "medium", "large", "medium"];
  let dist = 1980;
  let obIdx = 0;
  while (dist < finishDistance - 720) {
    const r = seededUnit(40, dist);
    events.push({
      atDist: Math.round(dist),
      type: "obstacle",
      size: sizes[obIdx % sizes.length],
    });
    obIdx += 1;
    dist += 1180 + (obIdx % 3) * 48 + Math.round(r * 82);
  }

  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function generateCourse41Events(finishDistance) {
  const events = [];
  const sizes = ["small", "medium", "small", "medium"];
  const cloudPitAt = 2100;
  const cloudPitWidth = 8100;
  const cloudEnd = cloudPitAt + cloudPitWidth;
  const platRise = 88;

  events.push(
    { atDist: 1080, type: "pickup", pickupType: "points", yRatio: 0.3 },
    { atDist: 12600, type: "pickup", pickupType: "points", yRatio: 0.38 },
    { atDist: 18800, type: "pickup", pickupType: "points", yRatio: 0.22 }
  );

  let dist = 420;
  let obIdx = 0;
  while (dist < cloudPitAt - 380) {
    events.push({
      atDist: Math.round(dist),
      type: "obstacle",
      size: sizes[obIdx % sizes.length],
    });
    obIdx += 1;
    dist += 278 + (obIdx % 3) * 22;
  }

  events.push(
    {
      atDist: cloudPitAt - 280,
      type: "cloud",
      offset: 460,
      yAboveGround: 98,
      rideSec: 2.5,
    },
    { atDist: cloudPitAt, type: "pit", width: cloudPitWidth }
  );

  const cloudOffsets = [320, 400, 360, 440, 380, 420];
  const cloudHeights = [92, 104, 88, 108, 96, 100];
  let cloudDist = cloudPitAt + 300;
  let cloudIdx = 0;
  while (cloudDist < cloudEnd - 620) {
    events.push({
      atDist: Math.round(cloudDist),
      type: "cloud",
      offset: cloudOffsets[cloudIdx % cloudOffsets.length],
      yAboveGround: cloudHeights[cloudIdx % cloudHeights.length],
      rideSec: 2.15 + (cloudIdx % 3) * 0.2,
    });
    cloudIdx += 1;
    cloudDist += 338 + (cloudIdx % 4) * 26;
  }

  events.push(
    {
      atDist: cloudEnd - 520,
      type: "cloud",
      offset: 400,
      yAboveGround: 96,
      rideSec: 2.05,
    },
    {
      atDist: cloudEnd - 200,
      type: "cloud",
      offset: 360,
      yAboveGround: 90,
      rideSec: 1.55,
    }
  );

  const platStart = cloudEnd + 140;
  const platEnd = platStart + 1800;
  const platWidths = [240, 200, 260, 220, 280, 200];
  let platDist = platStart;
  let platIdx = 0;

  while (platDist < platEnd - 180) {
    const w = platWidths[platIdx % platWidths.length];
    events.push({ atDist: platDist, type: "platform", width: w, rise: platRise });
    platIdx += 1;
    const jumpGap = 200 + (platIdx % 4) * 10;
    platDist += w + jumpGap;
  }

  const doubleStart = Math.round(platEnd);
  const gap1 = 224;
  const gap2 = 236;
  const doubleW1 = 240;
  const doubleW2 = 220;
  const doubleW3 = 300;
  events.push(
    { atDist: doubleStart, type: "platform", width: doubleW1, rise: platRise },
    { atDist: doubleStart + doubleW1, type: "pit", width: gap1 },
    {
      atDist: doubleStart + doubleW1 + gap1,
      type: "platform",
      width: doubleW2,
      rise: platRise,
    },
    { atDist: doubleStart + doubleW1 + gap1 + doubleW2, type: "pit", width: gap2 },
    {
      atDist: doubleStart + doubleW1 + gap1 + doubleW2 + gap2,
      type: "platform",
      width: doubleW3,
      rise: platRise,
    }
  );

  const pitsStart = doubleStart + doubleW1 + gap1 + doubleW2 + gap2 + doubleW3 + 260;
  const pitOffsets = [520, 1080, 1660, 2260, 2880, 3520, 4160];
  for (let i = 0; i < pitOffsets.length; i += 1) {
    const r = seededUnit(41, pitsStart + i * 137);
    events.push({
      atDist: pitsStart + pitOffsets[i],
      type: "pit",
      width: 66 + Math.round(r * 8),
    });
  }

  dist = pitsStart + 280;
  obIdx = 0;
  const finalPassageStart = finishDistance - 2080;
  while (dist < finalPassageStart - 420) {
    if (obIdx % 4 !== 2) {
      events.push({
        atDist: Math.round(dist),
        type: "obstacle",
        size: sizes[obIdx % sizes.length],
      });
    }
    obIdx += 1;
    dist += 372 + (obIdx % 3) * 28;
  }

  events.push(
    {
      atDist: finalPassageStart - 340,
      type: "pickup",
      pickupType: "slow",
      yRatio: 0.24,
      slowFactor: 0.48,
      slowRecoverSec: 4.5,
    },
    { atDist: finalPassageStart, type: "obstacle", size: "large" },
    { atDist: finalPassageStart + 220, type: "pit", width: 72 },
    { atDist: finalPassageStart + 400, type: "obstacle", size: "medium" },
    { atDist: finalPassageStart + 580, type: "obstacle", size: "large" },
    { atDist: finalPassageStart + 760, type: "pit", width: 68 },
    { atDist: finalPassageStart + 940, type: "obstacle", size: "large" }
  );

  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

const COURSE_42_SURFACE_DIST = 22500;
const COURSE_42_UNDERGROUND_DIST = 2250;

const COURSE_45_FINISH_DIST = 24750;
const COURSE_45_PORTAL_DIST = 12375;

function generateCourse45PortalPreludeEvents(portalAtDist) {
  const obstacles = generateEvents(45, portalAtDist - 520, "balanced").filter(
    (ev) => ev.type !== "pickup"
  );
  const pickups = [
    { atDist: Math.round(portalAtDist * 0.3), yRatio: 0.24 },
    { atDist: Math.round(portalAtDist * 0.5), yRatio: 0.38 },
    { atDist: Math.round(portalAtDist * 0.68), yRatio: 0.16 },
  ].map((p) => ({
    atDist: p.atDist,
    type: "pickup",
    pickupType: "points",
    yRatio: p.yRatio,
  }));
  return [...obstacles, ...pickups].sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
}

function generateCourse42SurfaceObstacleSpan(fromDist, toDist) {
  const events = [];
  const sizes = ["small", "medium", "small", "medium"];
  let dist = fromDist;
  let obIdx = Math.floor(fromDist / 520);

  while (dist < toDist - 260) {
    const r = seededUnit(42, dist);
    events.push({
      atDist: Math.round(dist),
      type: "obstacle",
      size: sizes[obIdx % sizes.length],
    });
    obIdx += 1;
    dist += 640 + (obIdx % 3) * 44 + Math.round(r * 62);
  }

  return events;
}

function generateCourse42SurfaceEvents() {
  const events = generateCourse42SurfaceObstacleSpan(520, COURSE_42_SURFACE_DIST - 480);

  const pickups = [
    { at: 1600, y: 0.28 },
    { at: 4000, y: 0.4 },
    { at: 6800, y: 0.2 },
    { at: 9800, y: 0.46 },
    { at: 13200, y: 0.24 },
    { at: 17600, y: 0.34 },
  ];
  for (const p of pickups) {
    events.push({
      atDist: p.at,
      type: "pickup",
      pickupType: "points",
      yRatio: p.y,
    });
  }

  events.push({
    atDist: COURSE_42_SURFACE_DIST,
    type: "pit",
    width: 74,
    undergroundEntry: true,
  });

  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function generateCourse42UndergroundEvents() {
  return [];
}

export function extendCourse42SurfaceEvents(events, throughDist) {
  const lastAt = events.reduce((max, ev) => Math.max(max, ev.atDist ?? 0), 0);
  if (throughDist <= lastAt + 180) return events;
  if (lastAt < COURSE_42_SURFACE_DIST) return events;

  const fromDist = lastAt + 300;
  const extra = generateCourse42SurfaceObstacleSpan(fromDist, throughDist);
  if (!extra.length) return events;

  const merged = [...events, ...extra];
  merged.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return merged;
}

function generateCourse43Events(finishDistance) {
  const events = [];

  events.push(
    { atDist: 2200, type: "pickup", pickupType: "points", yRatio: 0.28 },
    { atDist: 8600, type: "pickup", pickupType: "points", yRatio: 0.4 },
    { atDist: 15200, type: "pickup", pickupType: "points", yRatio: 0.2 },
    {
      atDist: 6400,
      type: "pickup",
      pickupType: "slow",
      yRatio: 0.26,
      slowFactor: 0.48,
      slowRecoverSec: 4.5,
    },
    {
      atDist: 17400,
      type: "pickup",
      pickupType: "slow",
      yRatio: 0.34,
      slowFactor: 0.5,
      slowRecoverSec: 4,
    }
  );

  const ballOffsets = [160, 340, 260, 420, 300, 380];
  let ballDist = 1200;
  let ballIdx = 0;
  while (ballDist < finishDistance - 480) {
    const r = seededUnit(43, ballDist);
    const r2 = seededUnit(43, ballDist + 700);
    const radius = 26 + Math.round(r2 * 9);
    events.push({
      atDist: Math.round(ballDist),
      type: "fireball",
      approach: true,
      xOffset: ballOffsets[ballIdx % ballOffsets.length] + Math.round(r * 90),
      radius,
      approachVx: 3.6 + r * 2.1,
      hitW: radius * 2.35,
      hitH: radius * 1.9,
    });
    ballIdx += 1;
    ballDist += 920 + (ballIdx % 4) * 80 + Math.round(r2 * 140);
  }

  const stalOffsets = [200, 360, 140, 420, 280, 320];
  let stalDist = 2000;
  let stalIdx = 0;
  while (stalDist < finishDistance - 520) {
    const r = seededUnit(43, stalDist + 3100);
    const r2 = seededUnit(43, stalDist + 6200);
    events.push({
      atDist: Math.round(stalDist),
      type: "stalactite",
      xOffset: stalOffsets[stalIdx % stalOffsets.length] + Math.round(r * 80),
      width: 16 + Math.round(r2 * 12),
      height: 32 + Math.round(r * 20),
      vy: 6.2 + r2 * 1.8,
    });
    stalIdx += 1;
    stalDist += 760 + (stalIdx % 3) * 88 + Math.round(r * 130);
  }

  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function generateCourse46Events(finishDistance) {
  const events = [];

  const skyOffsets = [180, 320, 240, 400, 260, 360, 200, 440, 300];
  let skyDist = 800;
  let skyIdx = 0;
  while (skyDist < finishDistance - 560) {
    const r = seededUnit(46, skyDist);
    const r2 = seededUnit(46, skyDist + 511);
    const radius = 13 + Math.round(r2 * 9);
    events.push({
      atDist: Math.round(skyDist),
      type: "fireball",
      xOffset: skyOffsets[skyIdx % skyOffsets.length] + Math.round(r * 96),
      radius,
      vy: 5.6 + r * 2.6,
      y: -36 - Math.round(r2 * 72),
      lingerSec: null,
      hitW: 46 + Math.round(r * 18),
      hitH: 24 + Math.round(r2 * 10),
    });
    skyIdx += 1;
    skyDist += 680 + (skyIdx % 4) * 84 + Math.round(r2 * 128);
  }

  const groundOffsets = [150, 300, 220, 380, 260, 340];
  let fireDist = 1200;
  let fireIdx = 0;
  while (fireDist < finishDistance - 480) {
    const r = seededUnit(46, fireDist + 2100);
    const r2 = seededUnit(46, fireDist + 4200);
    events.push({
      atDist: Math.round(fireDist),
      type: "ground_fire",
      xOffset: groundOffsets[fireIdx % groundOffsets.length] + Math.round(r * 88),
      width: 108 + Math.round(r2 * 52),
      height: 24 + Math.round(r * 12),
    });
    fireIdx += 1;
    fireDist += 820 + (fireIdx % 3) * 76 + Math.round(r * 108);
  }

  events.push(
    { atDist: 3000, type: "pickup", pickupType: "points", yRatio: 0.28 },
    { atDist: 12400, type: "pickup", pickupType: "points", yRatio: 0.2 },
    { atDist: 19600, type: "pickup", pickupType: "points", yRatio: 0.36 }
  );

  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

const COURSE_48_RED_OBSTACLES = {
  obstacleHex: "#b82820",
  obstacleHexLight: "#e04838",
};

const COURSE_47_FINISH_DIST = 27000;
/** ~200 m affichés sans flamme au sol (course 47). */
const COURSE_47_NO_GROUND_FIRE_DIST = 9000;
const COURSE_49_PRELUDE_DIST = 15750;
const COURSE_50_FINISH_DIST = 22500;

const COURSE_50_VILLAGE_THEME = {
  id: "village_sunny",
  label: "Village verdoyant",
  sky: "#8ec8e8",
  ground: "#5a9a42",
  groundLine: "#3d7830",
  decor: "#6db050",
  obstacleHex: "#5a7040",
  obstacleHexLight: "#7a9058",
  watermark: "farm_hills",
  watermarkColor: "rgba(88, 120, 64, 0.85)",
  sunnySky: true,
};

const COURSE_50_CHEER_SHAPES = [
  "circle",
  "square",
  "triangle",
  "diamond",
  "pentagon",
  "hexagon",
  "octagon",
  "heart",
  "cross",
  "arrow",
  "shield",
  "drop",
  "square_crown",
  "square_house",
  "square_star",
  "circle_hat",
  "triangle_coin",
  "circle_glasses",
  "circle_ufo",
  "circle_cloud",
  "diamond_pin",
  "shield_wings",
  "shield_sword",
];

const COURSE_50_CHEER_COLORS = [
  "gold",
  "crimson",
  "azure",
  "emerald",
  "violet",
  "amber",
  "silver",
  "teal",
  "rose",
  "white",
  "black",
];

function generateCourse50Events(finishDistance) {
  const events = [];
  let cheerIdx = 0;
  for (let dist = 180; dist < finishDistance - 160; dist += 210 + (cheerIdx % 4) * 24) {
    const shapeBase = cheerIdx * 3;
    const colorBase = cheerIdx * 2;
    for (let lane = 0; lane < 3; lane += 1) {
      events.push({
        atDist: Math.round(dist + lane * 16),
        type: "cheerer",
        shape: COURSE_50_CHEER_SHAPES[(shapeBase + lane) % COURSE_50_CHEER_SHAPES.length],
        color: COURSE_50_CHEER_COLORS[(colorBase + lane) % COURSE_50_CHEER_COLORS.length],
        jumpStyle: ((cheerIdx + lane) % 8) * 0.11,
        xOffset: lane * 48 + (cheerIdx % 4) * 14,
      });
    }
    events.push({
      atDist: Math.round(dist + 35),
      type: "route_firework",
      variant: cheerIdx % 6,
    });
    events.push({
      atDist: Math.round(dist + 95),
      type: "route_firework",
      variant: (cheerIdx + 2) % 6,
    });
    events.push({
      atDist: Math.round(dist + 155),
      type: "route_firework",
      variant: (cheerIdx + 4) % 6,
    });
    cheerIdx += 1;
  }
  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function generateCourse47Events(finishDistance) {
  const events = [];
  const sizes = ["small", "medium", "large"];
  let dist = 420;
  let obIdx = 0;

  while (dist < finishDistance - 880) {
    const r = seededUnit(47, dist);
    events.push({
      atDist: Math.round(dist),
      type: "obstacle",
      size: sizes[obIdx % sizes.length],
    });
    obIdx += 1;
    dist += 292 + r * 108 + (obIdx % 4) * 26;
  }

  const groundOffsets = [150, 300, 220, 380, 260];
  let fireDist = 1400;
  let fireIdx = 0;
  while (fireDist < finishDistance - COURSE_47_NO_GROUND_FIRE_DIST) {
    const r = seededUnit(47, fireDist + 2100);
    const r2 = seededUnit(47, fireDist + 4200);
    events.push({
      atDist: Math.round(fireDist),
      type: "ground_fire",
      xOffset: groundOffsets[fireIdx % groundOffsets.length] + Math.round(r * 84),
      width: 108 + Math.round(r2 * 52),
      height: 24 + Math.round(r * 12),
    });
    fireIdx += 1;
    fireDist += 1040 + (fireIdx % 4) * 88 + Math.round(r * 112);
  }

  events.push(
    { atDist: 3600, type: "pickup", pickupType: "points", yRatio: 0.26 },
    { atDist: 14200, type: "pickup", pickupType: "points", yRatio: 0.34 },
    { atDist: 22400, type: "pickup", pickupType: "points", yRatio: 0.18 }
  );

  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function generateCourse48Events(finishDistance) {
  const events = [];
  const sizes = ["small", "medium", "large"];

  events.push(
    { atDist: 2400, type: "pickup", pickupType: "points", yRatio: 0.24 },
    { atDist: 13200, type: "pickup", pickupType: "points", yRatio: 0.3 },
    { atDist: 22800, type: "pickup", pickupType: "points", yRatio: 0.18 }
  );

  const addObstacleSpan = (from, to) => {
    let dist = from;
    let idx = 0;
    while (dist < to) {
      const r = seededUnit(48, dist);
      events.push({
        atDist: Math.round(dist),
        type: "obstacle",
        size: sizes[idx % sizes.length],
      });
      idx += 1;
      dist += 286 + r * 100 + (idx % 4) * 24;
    }
  };

  const addGroundFires = (from, to) => {
    const offsets = [160, 280, 220, 360];
    let dist = from;
    let idx = 0;
    while (dist < to) {
      const r = seededUnit(48, dist + 900);
      const r2 = seededUnit(48, dist + 1800);
      events.push({
        atDist: Math.round(dist),
        type: "ground_fire",
        xOffset: offsets[idx % offsets.length] + Math.round(r * 80),
        width: 108 + Math.round(r2 * 52),
        height: 24 + Math.round(r * 12),
      });
      idx += 1;
      dist += 960 + (idx % 3) * 84 + Math.round(r * 104);
    }
  };

  addObstacleSpan(480, 4200);

  events.push({
    atDist: 4600,
    type: "cloud_flame",
    offset: 340,
    width: 142,
    yAboveGround: 104,
    durationSec: 5,
    flameLength: 1560,
    flameHeight: 80,
  });

  addObstacleSpan(5200, 10800);
  addGroundFires(5600, 10400);

  events.push({
    atDist: 11200,
    type: "cloud_flame",
    offset: 360,
    width: 148,
    yAboveGround: 108,
    durationSec: 5.1,
    flameLength: 1580,
    flameHeight: 82,
  });

  addObstacleSpan(11800, 17200);
  addGroundFires(12200, 16800);

  events.push({
    atDist: 17600,
    type: "cloud_flame",
    offset: 350,
    width: 144,
    yAboveGround: 106,
    durationSec: 5.2,
    flameLength: 1620,
    flameHeight: 84,
  });

  addObstacleSpan(18200, finishDistance - 720);
  addGroundFires(18600, finishDistance - 680);

  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function generateCourse49Events(finishDistance) {
  const events = [];
  const sizes = ["small", "medium", "large"];

  events.push(
    { atDist: 1600, type: "pickup", pickupType: "points", yRatio: 0.26 },
    { atDist: 7200, type: "pickup", pickupType: "points", yRatio: 0.32 },
    { atDist: 12400, type: "pickup", pickupType: "points", yRatio: 0.2 }
  );

  let dist = 380;
  let obIdx = 0;
  while (dist < finishDistance - 720) {
    const r = seededUnit(49, dist);
    events.push({
      atDist: Math.round(dist),
      type: "obstacle",
      size: sizes[obIdx % sizes.length],
    });
    obIdx += 1;
    dist += 248 + r * 88 + (obIdx % 4) * 18;
  }

  events.sort((a, b) => (a.atDist ?? 0) - (b.atDist ?? 0));
  return events;
}

function buildGeneratedCourse(courseId) {
  const tier = Math.ceil(courseId / 10);
  const inTier = ((courseId - 1) % 10) + 1;
  const speed = 4.74 + (courseId - 11) * 0.016;
  const gapMin = Math.max(104, 138 - Math.floor(courseId / 4));
  const profiles = TIER_PROFILES[tier] ?? TIER_PROFILES[5];
  const profile = profiles[inTier - 1] ?? "balanced";
  const reward = pickReward(courseId);
  const isCourse12 = courseId === 12;
  const isCourse13 = courseId === 13;
  const isCourse14 = courseId === 14;
  const isCourse15 = courseId === 15;
  const isCourse16 = courseId === 16;
  const isCourse18 = courseId === 18;
  const isCourse19 = courseId === 19;
  const isCourse20 = courseId === 20;
  const isCourse21 = courseId === 21;
  const isCourse22 = courseId === 22;
  const isCourse23 = courseId === 23;
  const isCourse24 = courseId === 24;
  const isCourse25 = courseId === 25;
  const isCourse26 = courseId === 26;
  const isCourse27 = courseId === 27;
  const isCourse28 = courseId === 28;
  const isCourse29 = courseId === 29;
  const isCourse30 = courseId === 30;
  const isCourse31 = courseId === 31;
  const isCourse32 = courseId === 32;
  const isCourse33 = courseId === 33;
  const isCourse34 = courseId === 34;
  const isCourse35 = courseId === 35;
  const isCourse36 = courseId === 36;
  const isCourse37 = courseId === 37;
  const isCourse38 = courseId === 38;
  const isCourse39 = courseId === 39;
  const isCourse40 = courseId === 40;
  const isCourse41 = courseId === 41;
  const isCourse42 = courseId === 42;
  const isCourse43 = courseId === 43;
  const isCourse44 = courseId === 44;
  const isCourse45 = courseId === 45;
  const isCourse46 = courseId === 46;
  const isCourse47 = courseId === 47;
  const isCourse48 = courseId === 48;
  const isCourse49 = courseId === 49;
  const isCourse50 = courseId === 50;

  let finishDistance = 14200 + (tier - 2) * 2800 + inTier * 520;
  if (isCourse22) finishDistance = 17520;
  if (isCourse23 || isCourse24) finishDistance = 18000;
  if (isCourse26 || isCourse27 || isCourse28 || isCourse31 || isCourse32) finishDistance = 20250;
  if (isCourse33) finishDistance = 22050;
  if (isCourse34) finishDistance = 20250;
  if (isCourse35) finishDistance = 20250;
  if (isCourse36) finishDistance = 22500;
  if (isCourse37) finishDistance = 22500;
  if (isCourse38) finishDistance = 23400;
  if (isCourse39) finishDistance = 23850;
  if (isCourse40) finishDistance = 24750;
  if (isCourse41) finishDistance = 22500;
  if (isCourse42) finishDistance = COURSE_42_UNDERGROUND_DIST;
  if (isCourse43) finishDistance = 22500;
  if (isCourse44) finishDistance = 25200;
  if (isCourse45) finishDistance = COURSE_45_FINISH_DIST;
  if (isCourse46) finishDistance = COURSE_45_FINISH_DIST;
  if (isCourse47) finishDistance = COURSE_47_FINISH_DIST;
  if (isCourse48) finishDistance = COURSE_47_FINISH_DIST;
  if (isCourse49) finishDistance = COURSE_49_PRELUDE_DIST;
  if (isCourse50) finishDistance = COURSE_50_FINISH_DIST;
  if (isCourse29) finishDistance = 27000;
  if (isCourse30) finishDistance = 22500;

  let events;
  if (isCourse12) {
    events = generateCourse12Events();
  } else if (isCourse13) {
    events = generateCourse13Events();
  } else if (isCourse14) {
    events = generateCourse14Events();
  } else if (isCourse15) {
    events = generateCourse15Events();
  } else if (isCourse16) {
    events = generateCourse16Events();
  } else if (isCourse18) {
    events = generateCourse18Events();
  } else if (isCourse19) {
    events = generateCourse19Events();
  } else if (isCourse20) {
    events = generateCourse20Events(finishDistance);
  } else if (isCourse21) {
    events = generateCourse21Events(finishDistance);
  } else if (isCourse22) {
    events = generateCourse22Events(finishDistance);
  } else if (isCourse23) {
    events = generateCourse23Events(finishDistance);
  } else if (isCourse24) {
    events = generateCourse24Events(finishDistance);
  } else if (isCourse25) {
    events = generateCourse25Events(finishDistance, courseId, profile);
  } else if (isCourse26) {
    events = generateCourse26Events();
  } else if (isCourse27) {
    events = generateCourse27Events(finishDistance);
  } else if (isCourse28) {
    events = generateCourse28Events(finishDistance);
  } else if (isCourse29) {
    events = generateCourse29Events(finishDistance);
  } else if (isCourse30) {
    events = generateCourse30Events(finishDistance);
  } else if (isCourse31) {
    events = generateCourse31Events(finishDistance);
  } else if (isCourse32) {
    events = generateCourse32Events(finishDistance);
  } else if (isCourse34) {
    events = generateCourse34UndergroundEvents(finishDistance);
  } else if (isCourse35) {
    events = generateCourse35Events(finishDistance);
  } else if (isCourse36) {
    events = generateCourse36Events(finishDistance);
  } else if (isCourse37) {
    events = generateCourse37Events(finishDistance);
  } else if (isCourse38) {
    events = generateCourse38Events(finishDistance);
  } else if (isCourse39) {
    events = generateCourse39Events(finishDistance);
  } else if (isCourse40) {
    events = generateCourse40Events(finishDistance);
  } else if (isCourse41) {
    events = generateCourse41Events(finishDistance);
  } else if (isCourse42) {
    events = generateCourse42UndergroundEvents();
  } else if (isCourse43) {
    events = generateCourse43Events(finishDistance);
  } else if (isCourse45) {
    events = [];
  } else if (isCourse46) {
    events = generateCourse46Events(finishDistance);
  } else if (isCourse47) {
    events = generateCourse47Events(finishDistance);
  } else if (isCourse48) {
    events = generateCourse48Events(finishDistance);
  } else if (isCourse49) {
    events = generateCourse49Events(finishDistance);
  } else if (isCourse50) {
    events = generateCourse50Events(finishDistance);
  } else {
    events = generateEvents(courseId, finishDistance, profile);
  }

  const speedBoost = isCourse19
    ? 0.36
    : isCourse20
      ? 0.32
      : isCourse18
        ? 0.22
        : isCourse27
          ? 0.4
          : 0;
  const runSpeed =
    isCourse35
      ? 9
      : isCourse31
      ? 5.35
      : isCourse50
        ? 4.85
      : isCourse32 || isCourse41
        ? 5.15
        : isCourse28 || isCourse29 || isCourse30
          ? 5
          : Math.min(5.45, speed + speedBoost);
  const courseGapMin = isCourse27 ? 112 : isCourse29 ? 108 : isCourse35 ? 96 : gapMin;

  return {
    id: courseId,
    finishDistance,
    finishLineAhead: isCourse26 ? 1200 : 1000,
    ...(isCourse26
      ? {
          isBoss: true,
          runBgId: "ufo_night",
          bossFight: {
            graceSec: 1.3,
            laserIntervalMin: 0.42,
            laserIntervalMax: 0.86,
            retreatAtRemaining: 1200,
          },
        }
      : {}),
    ...(isCourse40
      ? {
          isBoss: true,
          runBgId: "bank_sunrise",
          bossFight: {
            type: "boulder",
            boulderGap: 250,
            boulderGapMax: 300,
            catchDistance: 54,
            creepPerSec: 28,
            reliefDurationSec: 5,
            reliefRetreatPerSec: 26,
            graceSec: 2.5,
            retreatAtRemaining: 1100,
          },
        }
      : {}),
    ...(isCourse49
      ? {
          isBoss: true,
          runBgId: "twilight_plain",
          dragonBoss: true,
          bossFight: {
            type: "dragon",
            hp: 9,
            graceSec: 0,
          },
        }
      : {}),
    ...(isCourse50 ? { paradeRun: true } : {}),
    ...(isCourse31 || isCourse32 || isCourse48 || isCourse49 ? { noCloudInvuln: true } : {}),
    ...(isCourse34
      ? {
          surfacePrelude: true,
          surfaceEvents: generateCourse34SurfaceEvents(),
          undergroundTheme: { ...COURSE_34_CAVE_THEME },
        }
      : {}),
    ...(isCourse42
      ? {
          surfacePrelude: true,
          surfaceInfinite: true,
          surfacePhaseDistance: COURSE_42_SURFACE_DIST,
          undergroundFinishDistance: COURSE_42_UNDERGROUND_DIST,
          surfaceEvents: generateCourse42SurfaceEvents(),
          undergroundTheme: { ...COURSE_42_VOID_THEME },
        }
      : {}),
    ...(isCourse44 || isCourse47 || isCourse48 ? { earthquakeShake: true } : {}),
    ...(isCourse45
      ? {
          portalDetour: true,
          portalPreludeDistance: COURSE_45_PORTAL_DIST,
          portalPreludeEvents: generateCourse45PortalPreludeEvents(COURSE_45_PORTAL_DIST),
        }
      : {}),
    theme: isCourse12
      ? { ...COURSE_12_THEME }
      : isCourse30
        ? { ...COURSE_30_VOLCANO_THEME }
      : isCourse31
        ? { ...COURSE_31_SNOW_THEME }
      : isCourse32
        ? { ...COURSE_32_CLOUD_THEME }
      : isCourse36
        ? { ...COURSE_32_CLOUD_THEME }
      : isCourse37
        ? { ...BG_RUN_THEMES.farm_hills }
      : isCourse38
        ? { ...BG_RUN_THEMES.vault_neon }
      : isCourse40
        ? { ...BG_RUN_THEMES.bank_sunrise }
      : isCourse41
        ? { ...BG_RUN_THEMES.royal_hall }
      : isCourse42
        ? { ...themeForCourse(courseId, reward), ...COURSE_42_BLACK_OBSTACLES }
      : isCourse43
        ? { ...BG_RUN_THEMES.cave }
      : isCourse46
        ? { ...BG_RUN_THEMES.medieval_castle }
      : isCourse47
        ? { ...BG_RUN_THEMES.dense_forest }
      : isCourse48
        ? { ...BG_RUN_THEMES.dense_forest, ...COURSE_48_RED_OBSTACLES }
      : isCourse49
        ? { ...BG_RUN_THEMES.twilight_plain }
      : isCourse50
        ? { ...COURSE_50_VILLAGE_THEME }
      : isCourse34
        ? { ...COURSE_34_SURFACE_THEME }
      : isCourse20
        ? { ...BG_RUN_THEMES.vault_neon }
        : isCourse26
          ? { ...BG_RUN_THEMES.ufo_night }
          : themeForCourse(courseId, reward),
    tuningOverrides: {
      speed: runSpeed,
      ...(isCourse35 ? { maxSpeed: 9 } : {}),
      gapMin: courseGapMin,
      gapMax: courseGapMin + (isCourse27 || isCourse29 ? 58 : 66),
      pointsPerSecond: 11 + Math.floor(courseId / 15),
    },
    ...(isCourse38
      ? {
          disableBankWheel: false,
          bankWheelAtDist: 3600,
          mandatoryBankWheel: true,
          bankWheelEffects: [
            { id: "malus_course38_long", kind: "malus" },
            { id: "malus_course38_more_obstacles", kind: "malus" },
            { id: "malus_course38_more_pits", kind: "malus" },
          ],
        }
      : { disableBankWheel: true }),
    disablePortal: true,
    disableCloud: !isCourse41,
    disableRandomObstacles: true,
    disablePits: true,
    disablePlatforms: !(isCourse15 || isCourse20 || isCourse41),
    events,
    reward,
  };
}

export function buildGeneratedCourses(fromId, toId) {
  const courses = [];
  for (let id = fromId; id <= toId; id += 1) {
    courses.push(buildGeneratedCourse(id));
  }
  return courses;
}
