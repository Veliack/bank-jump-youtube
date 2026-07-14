/** Courses linéaires — remplace progressivement le parcours du coffre. */

import { buildGeneratedCourses } from "./campaignGenerate.js";

export const CAMPAIGN_TIER_COUNT = 5;
export const CAMPAIGN_TIER_SIZE = 10;
export const CAMPAIGN_TOTAL_COURSES = CAMPAIGN_TIER_COUNT * CAMPAIGN_TIER_SIZE;

export const CAMPAIGN_COURSE_1 = {
  id: 1,
  finishDistance: 5200,
  finishLineAhead: 1000,
  theme: {
    id: "campaign_dawn",
    label: "Aube dorée",
    sky: "#ffdcb8",
    ground: "#d4926a",
    groundLine: "#a86540",
    decor: "#ffc898",
    obstacleHex: "#c45a28",
    obstacleHexLight: "#e88850",
  },
  tuningOverrides: {
    speed: 4.2,
    gapMin: 175,
    gapMax: 255,
    pointsPerSecond: 10,
  },
  disableBankWheel: true,
  disablePortal: true,
  disableCloud: true,
  disableRandomObstacles: true,
  disablePits: true,
  disablePlatforms: true,
  events: [
    { atDist: 320, type: "obstacle", size: "small" },
    { atDist: 680, type: "obstacle", size: "small" },
    { atDist: 1020, type: "pickup", pickupType: "points", yRatio: 0.22 },
    { atDist: 1480, type: "obstacle", size: "medium" },
    { atDist: 1920, type: "pit", width: 70 },
    { atDist: 2380, type: "obstacle", size: "medium" },
    { atDist: 2780, type: "obstacle", size: "small" },
    { atDist: 3180, type: "pickup", pickupType: "points", yRatio: 0.5 },
    { atDist: 3620, type: "obstacle", size: "large" },
    { atDist: 4020, type: "obstacle", size: "medium" },
    { atDist: 4380, type: "pickup", pickupType: "points", yRatio: 0.12 },
  ],
  reward: { type: "gold", amount: 20 },
};

export const CAMPAIGN_COURSE_2 = {
  id: 2,
  finishDistance: 6800,
  finishLineAhead: 1000,
  theme: {
    id: "campaign_mist",
    label: "Matin brumeux",
    sky: "#b8dce8",
    ground: "#5a9478",
    groundLine: "#3d7358",
    decor: "#8ec4aa",
    obstacleHex: "#2a6848",
    obstacleHexLight: "#449868",
  },
  tuningOverrides: {
    speed: 4.35,
    gapMin: 162,
    gapMax: 242,
    pointsPerSecond: 10,
  },
  disableBankWheel: true,
  disablePortal: true,
  disableCloud: true,
  disableRandomObstacles: true,
  disablePits: true,
  disablePlatforms: true,
  events: [
    { atDist: 360, type: "obstacle", size: "small" },
    { atDist: 740, type: "obstacle", size: "small" },
    { atDist: 1120, type: "obstacle", size: "medium" },
    { atDist: 1520, type: "pickup", pickupType: "points", yRatio: 0.28 },
    { atDist: 1980, type: "obstacle", size: "medium" },
    { atDist: 2420, type: "pit", width: 72 },
    { atDist: 2880, type: "obstacle", size: "small" },
    { atDist: 3280, type: "obstacle", size: "medium" },
    { atDist: 3680, type: "pickup", pickupType: "points", yRatio: 0.52 },
    { atDist: 4120, type: "obstacle", size: "large" },
    { atDist: 4520, type: "obstacle", size: "medium" },
    { atDist: 4920, type: "pit", width: 68 },
    { atDist: 5320, type: "obstacle", size: "medium" },
    { atDist: 5680, type: "pickup", pickupType: "points", yRatio: 0.14 },
  ],
  reward: { type: "gold", amount: 40 },
};

export const CAMPAIGN_COURSE_3 = {
  id: 3,
  finishDistance: 8600,
  finishLineAhead: 1000,
  theme: {
    id: "campaign_dusk",
    label: "Soir violet",
    sky: "#c8b0e8",
    ground: "#6a5888",
    groundLine: "#4e3c68",
    decor: "#a890c8",
    obstacleHex: "#5a3878",
    obstacleHexLight: "#7a58a0",
  },
  tuningOverrides: {
    speed: 4.5,
    gapMin: 155,
    gapMax: 232,
    pointsPerSecond: 11,
  },
  disableBankWheel: true,
  disablePortal: true,
  disableCloud: true,
  disableRandomObstacles: true,
  disablePits: true,
  disablePlatforms: true,
  events: [
    { atDist: 380, type: "obstacle", size: "small" },
    { atDist: 780, type: "obstacle", size: "small" },
    { atDist: 1180, type: "obstacle", size: "medium" },
    { atDist: 1580, type: "pickup", pickupType: "points", yRatio: 0.26 },
    { atDist: 2040, type: "obstacle", size: "medium" },
    { atDist: 2500, type: "pit", width: 72 },
    { atDist: 2960, type: "obstacle", size: "small" },
    { atDist: 3380, type: "obstacle", size: "medium" },
    { atDist: 3820, type: "pickup", pickupType: "points", yRatio: 0.5 },
    { atDist: 4260, type: "obstacle", size: "large" },
    { atDist: 4680, type: "obstacle", size: "medium" },
    { atDist: 5120, type: "pit", width: 70 },
    { atDist: 5560, type: "obstacle", size: "medium" },
    { atDist: 5980, type: "obstacle", size: "large" },
    { atDist: 6380, type: "pickup", pickupType: "points", yRatio: 0.12 },
    { atDist: 6820, type: "obstacle", size: "medium" },
    { atDist: 7180, type: "pit", width: 68 },
    { atDist: 7480, type: "obstacle", size: "small" },
  ],
  reward: { type: "shape", shapeId: "triangle_coin" },
};

export const CAMPAIGN_COURSE_4 = {
  id: 4,
  finishDistance: 10400,
  finishLineAhead: 1000,
  theme: {
    id: "campaign_night",
    label: "Nuit d'été",
    sky: "#2a3858",
    ground: "#4a5a72",
    groundLine: "#323f55",
    decor: "#6a7a98",
    obstacleHex: "#8a4a28",
    obstacleHexLight: "#b87048",
  },
  tuningOverrides: {
    speed: 4.58,
    gapMin: 148,
    gapMax: 224,
    pointsPerSecond: 11,
  },
  disableBankWheel: true,
  disablePortal: true,
  disableCloud: true,
  disableRandomObstacles: true,
  disablePits: true,
  disablePlatforms: true,
  events: [
    { atDist: 400, type: "obstacle", size: "small" },
    { atDist: 800, type: "obstacle", size: "small" },
    { atDist: 1180, type: "obstacle", size: "medium" },
    { atDist: 1580, type: "pickup", pickupType: "points", yRatio: 0.24 },
    { atDist: 2040, type: "obstacle", size: "medium" },
    { atDist: 2500, type: "pit", width: 73 },
    { atDist: 2960, type: "obstacle", size: "small" },
    { atDist: 3380, type: "obstacle", size: "medium" },
    { atDist: 3820, type: "pickup", pickupType: "points", yRatio: 0.5 },
    { atDist: 4260, type: "obstacle", size: "large" },
    { atDist: 4700, type: "obstacle", size: "medium" },
    { atDist: 5140, type: "pit", width: 71 },
    { atDist: 5580, type: "obstacle", size: "large" },
    { atDist: 6000, type: "obstacle", size: "medium" },
    { atDist: 6440, type: "pickup", pickupType: "points", yRatio: 0.1 },
    { atDist: 6880, type: "obstacle", size: "medium" },
    { atDist: 7300, type: "pit", width: 69 },
    { atDist: 7720, type: "obstacle", size: "large" },
    { atDist: 8120, type: "obstacle", size: "medium" },
    { atDist: 8520, type: "obstacle", size: "small" },
    { atDist: 8920, type: "obstacle", size: "medium" },
    { atDist: 9280, type: "obstacle", size: "small" },
  ],
  reward: { type: "shape", shapeId: "square_crown" },
};

export const CAMPAIGN_COURSE_5 = {
  id: 5,
  finishDistance: 12200,
  finishLineAhead: 1000,
  theme: {
    id: "campaign_ember",
    label: "Forge ardente",
    sky: "#482828",
    ground: "#8a4840",
    groundLine: "#6a3028",
    decor: "#b86858",
    obstacleHex: "#3a2018",
    obstacleHexLight: "#5a3830",
  },
  tuningOverrides: {
    speed: 4.65,
    gapMin: 142,
    gapMax: 218,
    pointsPerSecond: 11,
  },
  disableBankWheel: true,
  disablePortal: true,
  disableCloud: true,
  disableRandomObstacles: true,
  disablePits: true,
  disablePlatforms: true,
  events: [
    { atDist: 400, type: "obstacle", size: "small" },
    { atDist: 820, type: "obstacle", size: "small" },
    { atDist: 1240, type: "obstacle", size: "medium" },
    { atDist: 1640, type: "pickup", pickupType: "points", yRatio: 0.22 },
    { atDist: 2100, type: "obstacle", size: "medium" },
    { atDist: 2560, type: "pit", width: 74 },
    { atDist: 3020, type: "obstacle", size: "small" },
    { atDist: 3440, type: "obstacle", size: "medium" },
    { atDist: 3880, type: "pickup", pickupType: "points", yRatio: 0.48 },
    { atDist: 4320, type: "obstacle", size: "large" },
    { atDist: 4760, type: "obstacle", size: "medium" },
    { atDist: 5200, type: "pit", width: 72 },
    { atDist: 5640, type: "obstacle", size: "large" },
    { atDist: 6060, type: "obstacle", size: "medium" },
    { atDist: 6480, type: "pickup", pickupType: "points", yRatio: 0.1 },
    { atDist: 6920, type: "obstacle", size: "medium" },
    { atDist: 7340, type: "pit", width: 70 },
    { atDist: 7760, type: "obstacle", size: "large" },
    { atDist: 8160, type: "obstacle", size: "medium" },
    { atDist: 8560, type: "obstacle", size: "small" },
    { atDist: 8960, type: "obstacle", size: "medium" },
    { atDist: 9360, type: "obstacle", size: "large" },
    { atDist: 9880, type: "obstacle", size: "medium" },
  ],
  reward: { type: "shape", shapeId: "circle_hat" },
};

export const CAMPAIGN_COURSE_6 = {
  id: 6,
  finishDistance: 14000,
  finishLineAhead: 1000,
  theme: {
    id: "campaign_aurora",
    label: "Aurore boréale",
    sky: "#182848",
    ground: "#3a6878",
    groundLine: "#284858",
    decor: "#58a8b8",
    obstacleHex: "#1a4858",
    obstacleHexLight: "#3a8898",
  },
  tuningOverrides: {
    speed: 4.72,
    gapMin: 136,
    gapMax: 212,
    pointsPerSecond: 12,
  },
  disableBankWheel: true,
  disablePortal: true,
  disableCloud: true,
  disableRandomObstacles: true,
  disablePits: true,
  disablePlatforms: true,
  events: [
    { atDist: 420, type: "obstacle", size: "small" },
    { atDist: 860, type: "obstacle", size: "small" },
    { atDist: 1280, type: "obstacle", size: "medium" },
    { atDist: 1680, type: "pickup", pickupType: "points", yRatio: 0.2 },
    { atDist: 2140, type: "obstacle", size: "medium" },
    { atDist: 2600, type: "pit", width: 75 },
    { atDist: 3060, type: "obstacle", size: "small" },
    { atDist: 3480, type: "obstacle", size: "medium" },
    { atDist: 3920, type: "pickup", pickupType: "points", yRatio: 0.46 },
    { atDist: 4360, type: "obstacle", size: "large" },
    { atDist: 4800, type: "obstacle", size: "medium" },
    { atDist: 5240, type: "pit", width: 73 },
    { atDist: 5680, type: "obstacle", size: "large" },
    { atDist: 6100, type: "obstacle", size: "medium" },
    { atDist: 6520, type: "pickup", pickupType: "points", yRatio: 0.1 },
    { atDist: 6960, type: "obstacle", size: "medium" },
    { atDist: 7380, type: "pit", width: 71 },
    { atDist: 7800, type: "obstacle", size: "large" },
    { atDist: 8200, type: "obstacle", size: "medium" },
    { atDist: 8600, type: "obstacle", size: "small" },
    { atDist: 9000, type: "obstacle", size: "medium" },
    { atDist: 9400, type: "obstacle", size: "large" },
    { atDist: 9800, type: "pickup", pickupType: "points", yRatio: 0.34 },
    { atDist: 10240, type: "obstacle", size: "medium" },
    { atDist: 10640, type: "pit", width: 70 },
    { atDist: 11080, type: "obstacle", size: "large" },
    { atDist: 11480, type: "obstacle", size: "medium" },
    { atDist: 11880, type: "obstacle", size: "small" },
    { atDist: 12280, type: "obstacle", size: "medium" },
    { atDist: 12680, type: "obstacle", size: "large" },
  ],
  reward: { type: "color", colorId: "teal" },
};

export const CAMPAIGN_COURSE_7 = {
  id: 7,
  finishDistance: 15800,
  finishLineAhead: 1000,
  theme: {
    id: "cityscape",
    label: "Ville",
    ground: "#8a939f",
    obstacleHex: "#485868",
    obstacleHexLight: "#687888",
  },
  tuningOverrides: {
    speed: 4.78,
    gapMin: 130,
    gapMax: 206,
    pointsPerSecond: 12,
  },
  disableBankWheel: true,
  disablePortal: true,
  disableCloud: true,
  disableRandomObstacles: true,
  disablePits: true,
  disablePlatforms: true,
  events: [
    { atDist: 440, type: "obstacle", size: "small" },
    { atDist: 900, type: "obstacle", size: "small" },
    { atDist: 1340, type: "obstacle", size: "medium" },
    { atDist: 1760, type: "pickup", pickupType: "points", yRatio: 0.18 },
    { atDist: 2220, type: "obstacle", size: "medium" },
    { atDist: 2680, type: "pit", width: 76 },
    { atDist: 3140, type: "obstacle", size: "small" },
    { atDist: 3560, type: "obstacle", size: "medium" },
    { atDist: 4000, type: "pickup", pickupType: "points", yRatio: 0.44 },
    { atDist: 4440, type: "obstacle", size: "large" },
    { atDist: 4880, type: "obstacle", size: "medium" },
    { atDist: 5320, type: "pit", width: 74 },
    { atDist: 5760, type: "obstacle", size: "large" },
    { atDist: 6180, type: "obstacle", size: "medium" },
    { atDist: 6600, type: "pickup", pickupType: "points", yRatio: 0.08 },
    { atDist: 7040, type: "obstacle", size: "medium" },
    { atDist: 7460, type: "pit", width: 72 },
    { atDist: 7880, type: "obstacle", size: "large" },
    { atDist: 8280, type: "obstacle", size: "medium" },
    { atDist: 8680, type: "obstacle", size: "small" },
    { atDist: 9080, type: "obstacle", size: "medium" },
    { atDist: 9480, type: "obstacle", size: "large" },
    { atDist: 9880, type: "pickup", pickupType: "points", yRatio: 0.32 },
    { atDist: 10320, type: "obstacle", size: "medium" },
    { atDist: 10720, type: "pit", width: 71 },
    { atDist: 11160, type: "obstacle", size: "large" },
    { atDist: 11560, type: "obstacle", size: "medium" },
    { atDist: 11960, type: "obstacle", size: "small" },
    { atDist: 12360, type: "obstacle", size: "medium" },
    { atDist: 12760, type: "obstacle", size: "large" },
    { atDist: 13160, type: "pickup", pickupType: "points", yRatio: 0.52 },
    { atDist: 13600, type: "obstacle", size: "medium" },
    { atDist: 14000, type: "pit", width: 70 },
    { atDist: 14440, type: "obstacle", size: "large" },
    { atDist: 14840, type: "obstacle", size: "medium" },
    { atDist: 15240, type: "obstacle", size: "large" },
  ],
  reward: { type: "bg", bgId: "cityscape" },
};

export const CAMPAIGN_COURSE_8 = {
  id: 8,
  finishDistance: 15800,
  finishLineAhead: 1000,
  theme: {
    id: "campaign_streets",
    label: "Rues pressées",
    sky: "#1a2438",
    ground: "#5c6672",
    groundLine: "#444e58",
    decor: "#788290",
    obstacleHex: "#e8c547",
    obstacleHexLight: "#f5dc6a",
  },
  tuningOverrides: {
    speed: 4.78,
    gapMin: 130,
    gapMax: 206,
    pointsPerSecond: 12,
  },
  disableBankWheel: true,
  disablePortal: true,
  disableCloud: true,
  disableRandomObstacles: true,
  disablePits: true,
  disablePlatforms: true,
  events: [
    { atDist: 440, type: "obstacle", size: "small" },
    { atDist: 900, type: "obstacle", size: "small" },
    { atDist: 1340, type: "obstacle", size: "medium" },
    { atDist: 1760, type: "pickup", pickupType: "points", yRatio: 0.18 },
    { atDist: 2220, type: "obstacle", size: "medium" },
    { atDist: 2680, type: "obstacle", size: "medium" },
    { atDist: 3140, type: "obstacle", size: "small" },
    { atDist: 3560, type: "obstacle", size: "medium" },
    { atDist: 4000, type: "pickup", pickupType: "points", yRatio: 0.44 },
    { atDist: 4440, type: "obstacle", size: "large" },
    { atDist: 4880, type: "obstacle", size: "medium" },
    { atDist: 5320, type: "obstacle", size: "large" },
    { atDist: 5760, type: "obstacle", size: "large" },
    { atDist: 6180, type: "obstacle", size: "medium" },
    { atDist: 6600, type: "pickup", pickupType: "points", yRatio: 0.08 },
    { atDist: 7040, type: "obstacle", size: "medium" },
    { atDist: 7460, type: "obstacle", size: "medium" },
    { atDist: 7880, type: "obstacle", size: "large" },
    { atDist: 8280, type: "obstacle", size: "medium" },
    { atDist: 9080, type: "obstacle", size: "medium" },
    { atDist: 9480, type: "obstacle", size: "large" },
    { atDist: 9880, type: "pickup", pickupType: "points", yRatio: 0.32 },
    { atDist: 10320, type: "obstacle", size: "medium" },
    { atDist: 10720, type: "obstacle", size: "large" },
    { atDist: 11160, type: "obstacle", size: "large" },
    { atDist: 11560, type: "obstacle", size: "medium" },
    { atDist: 12360, type: "obstacle", size: "medium" },
    { atDist: 12760, type: "obstacle", size: "large" },
    { atDist: 13160, type: "pickup", pickupType: "points", yRatio: 0.52 },
    { atDist: 13600, type: "obstacle", size: "medium" },
    { atDist: 14000, type: "obstacle", size: "medium" },
    { atDist: 14440, type: "obstacle", size: "large" },
    { atDist: 14840, type: "obstacle", size: "medium" },
    { atDist: 15240, type: "obstacle", size: "large" },
  ],
  reward: { type: "gold", amount: 100 },
};

export const CAMPAIGN_COURSE_9 = {
  id: 9,
  finishDistance: 15800,
  finishLineAhead: 1000,
  theme: {
    id: "forest",
    label: "Forêt",
    ground: "#5a8a58",
    obstacleHex: "#2a6848",
    obstacleHexLight: "#449868",
  },
  tuningOverrides: {
    speed: 4.78,
    gapMin: 130,
    gapMax: 206,
    pointsPerSecond: 12,
  },
  disableBankWheel: true,
  disablePortal: true,
  disableCloud: true,
  disableRandomObstacles: true,
  disablePits: true,
  disablePlatforms: true,
  events: [
    { atDist: 460, type: "obstacle", size: "small" },
    { atDist: 920, type: "obstacle", size: "small" },
    { atDist: 1380, type: "obstacle", size: "medium" },
    { atDist: 1800, type: "pickup", pickupType: "points", yRatio: 0.2 },
    { atDist: 2260, type: "obstacle", size: "medium" },
    { atDist: 2720, type: "pit", width: 72 },
    { atDist: 3180, type: "obstacle", size: "small" },
    { atDist: 3600, type: "obstacle", size: "medium" },
    { atDist: 4040, type: "pickup", pickupType: "points", yRatio: 0.46 },
    { atDist: 4480, type: "obstacle", size: "large" },
    { atDist: 4920, type: "obstacle", size: "medium" },
    { atDist: 5360, type: "obstacle", size: "large" },
    { atDist: 5800, type: "obstacle", size: "medium" },
    { atDist: 6220, type: "pickup", pickupType: "points", yRatio: 0.1 },
    { atDist: 6660, type: "obstacle", size: "medium" },
    { atDist: 7100, type: "pit", width: 70 },
    { atDist: 7540, type: "obstacle", size: "large" },
    { atDist: 7940, type: "obstacle", size: "medium" },
    { atDist: 8340, type: "obstacle", size: "small" },
    { atDist: 8740, type: "obstacle", size: "medium" },
    { atDist: 9140, type: "obstacle", size: "large" },
    { atDist: 9540, type: "pickup", pickupType: "points", yRatio: 0.34 },
    { atDist: 9980, type: "obstacle", size: "medium" },
    { atDist: 10400, type: "obstacle", size: "large" },
    { atDist: 10820, type: "pit", width: 69 },
    { atDist: 11240, type: "obstacle", size: "large" },
    { atDist: 11640, type: "obstacle", size: "medium" },
    { atDist: 12040, type: "obstacle", size: "small" },
    { atDist: 12440, type: "obstacle", size: "medium" },
    { atDist: 12840, type: "obstacle", size: "large" },
    { atDist: 13240, type: "pickup", pickupType: "points", yRatio: 0.5 },
    { atDist: 13680, type: "obstacle", size: "medium" },
    { atDist: 14080, type: "obstacle", size: "large" },
    { atDist: 14480, type: "obstacle", size: "medium" },
    { atDist: 14880, type: "obstacle", size: "small" },
    { atDist: 15280, type: "obstacle", size: "large" },
  ],
  reward: { type: "bg", bgId: "forest" },
};

export const CAMPAIGN_COURSE_10 = {
  id: 10,
  finishDistance: 15800,
  finishLineAhead: 1000,
  theme: {
    id: "campaign_gorge",
    label: "Gouffres",
    sky: "#2a2838",
    ground: "#5a4a42",
    groundLine: "#3e322c",
    decor: "#7a6a5a",
    obstacleHex: "#4a3a32",
    obstacleHexLight: "#6a5a4a",
  },
  tuningOverrides: {
    speed: 4.78,
    gapMin: 130,
    gapMax: 206,
    pointsPerSecond: 12,
  },
  disableBankWheel: true,
  disablePortal: true,
  disableCloud: true,
  disableRandomObstacles: true,
  disablePits: true,
  disablePlatforms: true,
  events: [
    { atDist: 400, type: "pit", width: 70 },
    { atDist: 700, type: "pit", width: 68 },
    { atDist: 1000, type: "pickup", pickupType: "points", yRatio: 0.2 },
    { atDist: 1300, type: "pit", width: 72 },
    { atDist: 1700, type: "pit", width: 68 },
    { atDist: 2100, type: "pit", width: 74 },
    { atDist: 2500, type: "pit", width: 70 },
    { atDist: 2900, type: "pickup", pickupType: "points", yRatio: 0.44 },
    { atDist: 3300, type: "pit", width: 72 },
    { atDist: 3700, type: "pit", width: 68 },
    { atDist: 4100, type: "pit", width: 74 },
    { atDist: 4500, type: "pit", width: 70 },
    { atDist: 4900, type: "pickup", pickupType: "points", yRatio: 0.1 },
    { atDist: 5300, type: "pit", width: 76 },
    { atDist: 5700, type: "pit", width: 70 },
    { atDist: 6100, type: "pit", width: 72 },
    { atDist: 6500, type: "pit", width: 68 },
    { atDist: 6900, type: "pickup", pickupType: "points", yRatio: 0.32 },
    { atDist: 7300, type: "pit", width: 74 },
    { atDist: 7700, type: "pit", width: 70 },
    { atDist: 8100, type: "pit", width: 72 },
    { atDist: 8500, type: "pit", width: 68 },
    { atDist: 8900, type: "pit", width: 74 },
    { atDist: 9300, type: "pit", width: 70 },
    { atDist: 9700, type: "pit", width: 72 },
    { atDist: 10100, type: "pit", width: 68 },
    { atDist: 10500, type: "pit", width: 74 },
    { atDist: 10900, type: "pickup", pickupType: "points", yRatio: 0.5 },
    { atDist: 11300, type: "pit", width: 70 },
    { atDist: 11700, type: "pit", width: 72 },
    { atDist: 12100, type: "pit", width: 68 },
    { atDist: 12500, type: "pit", width: 74 },
    { atDist: 12900, type: "pickup", pickupType: "points", yRatio: 0.24 },
    { atDist: 13300, type: "pit", width: 72 },
    { atDist: 13700, type: "pit", width: 68 },
    { atDist: 14100, type: "pit", width: 70 },
    { atDist: 14500, type: "pit", width: 74 },
    { atDist: 14900, type: "pit", width: 72 },
  ],
  reward: { type: "shape", shapeId: "diamond_pin" },
};

const GENERATED_CAMPAIGN_COURSES = buildGeneratedCourses(11, CAMPAIGN_TOTAL_COURSES);

export const CAMPAIGN_COURSES = [
  CAMPAIGN_COURSE_1,
  CAMPAIGN_COURSE_2,
  CAMPAIGN_COURSE_3,
  CAMPAIGN_COURSE_4,
  CAMPAIGN_COURSE_5,
  CAMPAIGN_COURSE_6,
  CAMPAIGN_COURSE_7,
  CAMPAIGN_COURSE_8,
  CAMPAIGN_COURSE_9,
  CAMPAIGN_COURSE_10,
  ...GENERATED_CAMPAIGN_COURSES,
];

/** @deprecated Conservé pour compatibilité — toutes les courses sont jouables. */
export const CAMPAIGN_LOCKED_PREVIEW = [];

export function getCourseTier(courseId) {
  return Math.ceil(Math.max(1, Number(courseId) || 1) / CAMPAIGN_TIER_SIZE);
}

export function getTierCourseRange(tier) {
  const t = Math.max(1, Math.min(CAMPAIGN_TIER_COUNT, Math.floor(Number(tier) || 1)));
  const start = (t - 1) * CAMPAIGN_TIER_SIZE + 1;
  return { start, end: start + CAMPAIGN_TIER_SIZE - 1 };
}

export function getTierProgress(state, tier) {
  const { start, end } = getTierCourseRange(tier);
  let done = 0;
  for (let id = start; id <= end; id += 1) {
    if (isCourseCompleted(state, id)) done += 1;
  }
  return { done, total: CAMPAIGN_TIER_SIZE, start, end };
}

/** Étoiles gagnées sur le palier (max 3 par course). */
export function getTierStarsProgress(state, tier) {
  normalizeCampaignProgress(state);
  const { start, end } = getTierCourseRange(tier);
  let earned = 0;
  for (let id = start; id <= end; id += 1) {
    earned += getCourseBestStars(state, id);
  }
  return { earned, total: CAMPAIGN_TIER_SIZE * 3, start, end };
}

export function isTierUnlocked(state, tier) {
  normalizeCampaignProgress(state);
  const t = Math.floor(Number(tier) || 1);
  if (t <= 1) return true;
  const prev = getTierCourseRange(t - 1);
  return isCourseCompleted(state, prev.end);
}

export function isTierCompleted(state, tier) {
  const { done, total } = getTierProgress(state, tier);
  return done >= total;
}

export function getCourseById(id) {
  return CAMPAIGN_COURSES.find((c) => c.id === id) ?? null;
}

export function getCampaignCourseForShape(shapeId) {
  const course = CAMPAIGN_COURSES.find(
    (c) => c.reward?.type === "shape" && c.reward.shapeId === shapeId
  );
  return course?.id ?? null;
}

export function getCampaignCourseForColor(colorId) {
  const course = CAMPAIGN_COURSES.find(
    (c) => c.reward?.type === "color" && c.reward.colorId === colorId
  );
  return course?.id ?? null;
}

export function getCampaignCourseForBg(bgId) {
  const course = CAMPAIGN_COURSES.find(
    (c) => c.reward?.type === "bg" && c.reward.bgId === bgId
  );
  return course?.id ?? null;
}

export function getCampaignCourseForTrail(trailId) {
  const course = CAMPAIGN_COURSES.find(
    (c) => c.reward?.type === "trail" && c.reward.trailId === trailId
  );
  return course?.id ?? null;
}

export function getCampaignCourseForSavings(accountId) {
  const course = CAMPAIGN_COURSES.find(
    (c) => c.reward?.type === "savings" && c.reward.accountId === accountId
  );
  return course?.id ?? null;
}

export function courseLengthMeters(course) {
  if (course?.surfacePhaseDistance && course?.undergroundFinishDistance) {
    return (
      Math.ceil(course.surfacePhaseDistance / 45) +
      Math.ceil(course.undergroundFinishDistance / 45)
    );
  }
  const dist = course?.finishDistance ?? 0;
  return Math.max(1, Math.ceil(dist / 45));
}

export function countCoursePointBonuses(course) {
  const events = course?.portalDetour
    ? course.portalPreludeEvents ?? []
    : course?.events ?? [];
  return events.filter(
    (e) => e.type === "pickup" && (e.pickupType ?? "points") === "points"
  ).length;
}

/** 3★ = tous les bonus pts · 2★ = au moins un · 1★ = arrivée sans bonus */
export function computeCourseStars(course, stats) {
  const total = countCoursePointBonuses(course);
  let collected = stats?.pickupsPoints ?? 0;
  if (course?.portalDetour && stats?.detourPickupsBase != null) {
    collected = Math.max(0, collected - stats.detourPickupsBase);
  }
  if (total <= 0) return 1;
  if (collected >= total) return 3;
  if (collected >= 1) return 2;
  return 1;
}

export function normalizeCampaignProgress(state) {
  if (!Array.isArray(state.campaignCompleted)) {
    state.campaignCompleted = [];
  }
  if (!state.campaignStars || typeof state.campaignStars !== "object") {
    state.campaignStars = {};
  }
  syncCampaignShapeRewards(state);
  syncCampaignColorRewards(state);
  syncCampaignBgRewards(state);
  syncCampaignTrailRewards(state);
  syncCampaignSavingsRewards(state);
  syncCampaignBadgeRewards(state);
}

/** Débloque les skins des courses déjà terminées (rétroactif si récompense changée). */
export function syncCampaignShapeRewards(state) {
  if (!state || !Array.isArray(state.campaignCompleted)) return;
  if (!Array.isArray(state.unlockedShapes)) state.unlockedShapes = [];
  for (const course of CAMPAIGN_COURSES) {
    if (!state.campaignCompleted.includes(course.id)) continue;
    if (course.reward?.type !== "shape" || !course.reward.shapeId) continue;
    if (!state.unlockedShapes.includes(course.reward.shapeId)) {
      state.unlockedShapes.push(course.reward.shapeId);
    }
  }
}

/** Débloque les couleurs des courses déjà terminées (rétroactif). */
export function syncCampaignColorRewards(state) {
  if (!state || !Array.isArray(state.campaignCompleted)) return;
  if (!Array.isArray(state.unlockedColors)) state.unlockedColors = [];
  for (const course of CAMPAIGN_COURSES) {
    if (!state.campaignCompleted.includes(course.id)) continue;
    if (course.reward?.type !== "color" || !course.reward.colorId) continue;
    if (!state.unlockedColors.includes(course.reward.colorId)) {
      state.unlockedColors.push(course.reward.colorId);
    }
  }
}

/** Débloque les traînées des courses déjà terminées (rétroactif). */
export function syncCampaignTrailRewards(state) {
  if (!state || !Array.isArray(state.campaignCompleted)) return;
  if (!Array.isArray(state.unlockedTrails)) state.unlockedTrails = [];
  for (const course of CAMPAIGN_COURSES) {
    if (!state.campaignCompleted.includes(course.id)) continue;
    if (course.reward?.type !== "trail" || !course.reward.trailId) continue;
    if (!state.unlockedTrails.includes(course.reward.trailId)) {
      state.unlockedTrails.push(course.reward.trailId);
    }
  }
}

/** Débloque le 2e compte épargne si la course récompense est déjà terminée. */
export function syncCampaignSavingsRewards(state) {
  if (!state || !Array.isArray(state.campaignCompleted)) return;
  for (const course of CAMPAIGN_COURSES) {
    if (!state.campaignCompleted.includes(course.id)) continue;
    if (course.reward?.type !== "savings") continue;
    state.savingsBonusUnlocked = true;
  }
}

/** Réattribue les badges des courses déjà terminées (rétroactif). */
export function syncCampaignBadgeRewards(state) {
  if (!state || !Array.isArray(state.campaignCompleted)) return;
  if (!Array.isArray(state.milestoneBadges)) state.milestoneBadges = [];
  for (const course of CAMPAIGN_COURSES) {
    if (!state.campaignCompleted.includes(course.id)) continue;
    if (course.reward?.type !== "badge" || !course.reward.badgeId) continue;
    const key = `badge:${course.reward.badgeId}`;
    if (!state.milestoneBadges.includes(key)) {
      state.milestoneBadges.push(key);
    }
  }
}

/** Débloque les fonds des courses déjà terminées (rétroactif). */
export function syncCampaignBgRewards(state) {
  if (!state || !Array.isArray(state.campaignCompleted)) return;
  if (!Array.isArray(state.unlockedBgs)) state.unlockedBgs = [];
  for (const course of CAMPAIGN_COURSES) {
    if (!state.campaignCompleted.includes(course.id)) continue;
    if (course.reward?.type !== "bg" || !course.reward.bgId) continue;
    if (!state.unlockedBgs.includes(course.reward.bgId)) {
      state.unlockedBgs.push(course.reward.bgId);
    }
  }
}

export function getCourseBestStars(state, courseId) {
  normalizeCampaignProgress(state);
  return Math.max(0, Math.min(3, Math.floor(Number(state.campaignStars[courseId]) || 0)));
}

export function recordCourseStars(state, courseId, stars) {
  normalizeCampaignProgress(state);
  const next = Math.max(0, Math.min(3, Math.floor(Number(stars) || 0)));
  const prev = getCourseBestStars(state, courseId);
  if (next > prev) state.campaignStars[courseId] = next;
}

export function isCourseUnlocked(state, courseId) {
  normalizeCampaignProgress(state);
  const id = Math.floor(Number(courseId) || 0);
  if (id <= 1) return true;
  if (!isTierUnlocked(state, getCourseTier(id))) return false;
  return state.campaignCompleted.includes(id - 1);
}

/** Première course débloquée mais pas encore terminée (ou la dernière si tout est fait). */
export function getCurrentCampaignCourseId(state) {
  normalizeCampaignProgress(state);
  for (const course of CAMPAIGN_COURSES) {
    if (isCourseUnlocked(state, course.id) && !isCourseCompleted(state, course.id)) {
      return course.id;
    }
  }
  const last = CAMPAIGN_COURSES[CAMPAIGN_COURSES.length - 1];
  return last?.id ?? 1;
}

export function isCourseCompleted(state, courseId) {
  normalizeCampaignProgress(state);
  return state.campaignCompleted.includes(courseId);
}

export function getCampaignCompletedCount(state) {
  normalizeCampaignProgress(state);
  return state.campaignCompleted?.length ?? 0;
}

/** Course campagne dont la victoire débloque le palier de pari Fou. */
export const CRAZY_BET_UNLOCK_COURSE_ID = 26;

export function isCrazyBetUnlocked(state) {
  return isCourseCompleted(state, CRAZY_BET_UNLOCK_COURSE_ID);
}

export function grantCourseReward(state, course) {
  normalizeCampaignProgress(state);
  if (!course) return { ok: false };
  if (isCourseCompleted(state, course.id)) {
    return { ok: true, alreadyDone: true, reward: null };
  }
  state.campaignCompleted.push(course.id);
  state.campaignCompleted.sort((a, b) => a - b);
  let reward = null;
  if (course.reward?.type === "gold" && course.reward.amount > 0) {
    state.coins = (state.coins ?? 0) + course.reward.amount;
    reward = course.reward;
  } else if (course.reward?.type === "shape" && course.reward.shapeId) {
    if (!Array.isArray(state.unlockedShapes)) state.unlockedShapes = [];
    if (!state.unlockedShapes.includes(course.reward.shapeId)) {
      state.unlockedShapes.push(course.reward.shapeId);
    }
    state.avatarShape = course.reward.shapeId;
    reward = course.reward;
  } else if (course.reward?.type === "color" && course.reward.colorId) {
    if (!Array.isArray(state.unlockedColors)) state.unlockedColors = [];
    if (!state.unlockedColors.includes(course.reward.colorId)) {
      state.unlockedColors.push(course.reward.colorId);
    }
    state.avatarColor = course.reward.colorId;
    state.obstacleColor = course.reward.colorId;
    reward = course.reward;
  } else if (course.reward?.type === "bg" && course.reward.bgId) {
    if (!Array.isArray(state.unlockedBgs)) state.unlockedBgs = [];
    if (!state.unlockedBgs.includes(course.reward.bgId)) {
      state.unlockedBgs.push(course.reward.bgId);
    }
    state.gameBg = course.reward.bgId;
    reward = course.reward;
  } else if (course.reward?.type === "trail" && course.reward.trailId) {
    if (!Array.isArray(state.unlockedTrails)) state.unlockedTrails = [];
    if (!state.unlockedTrails.includes(course.reward.trailId)) {
      state.unlockedTrails.push(course.reward.trailId);
    }
    state.runnerTrail = course.reward.trailId;
    reward = course.reward;
  } else if (course.reward?.type === "savings") {
    state.savingsBonusUnlocked = true;
    reward = course.reward;
  } else if (course.reward?.type === "badge" && course.reward.badgeId) {
    if (!Array.isArray(state.milestoneBadges)) state.milestoneBadges = [];
    const key = `badge:${course.reward.badgeId}`;
    if (!state.milestoneBadges.includes(key)) {
      state.milestoneBadges.push(key);
    }
    reward = course.reward;
  }
  return { ok: true, alreadyDone: false, reward };
}

export function getCampaignRewardLabelKey(course) {
  if (course?.reward?.type === "gold") {
    return "campaign.rewardGold";
  }
  if (course?.reward?.type === "shape" && course.reward.shapeId) {
    return `avatar.shape.${course.reward.shapeId}`;
  }
  if (course?.reward?.type === "color" && course.reward.colorId) {
    return `avatar.color.${course.reward.colorId}`;
  }
  if (course?.reward?.type === "bg" && course.reward.bgId) {
    return `theme.${course.reward.bgId}`;
  }
  if (course?.reward?.type === "trail" && course.reward.trailId) {
    return `trail.${course.reward.trailId}`;
  }
  if (course?.reward?.type === "savings") {
    return "campaign.rewardSavingsBonus";
  }
  if (course?.reward?.type === "badge" && course.reward.badgeId) {
    return `badge.${course.reward.badgeId}`;
  }
  return "campaign.rewardUnknown";
}

export function isCampaignShapeReward(course) {
  return course?.reward?.type === "shape" && !!course.reward.shapeId;
}

export function formatCampaignStarsHtml(stars, max = 3, extraClass = "") {
  const earned = Math.max(0, Math.min(max, Math.floor(Number(stars) || 0)));
  const cls = extraClass ? ` campaign-stars ${extraClass}` : " campaign-stars";
  let html = `<span class="${cls.trim()}" aria-label="${earned}/${max}">`;
  for (let i = 1; i <= max; i += 1) {
    const starCls = i <= earned ? "campaign-star is-earned" : "campaign-star is-empty";
    html += `<span class="${starCls}" aria-hidden="true">★</span>`;
  }
  html += "</span>";
  return html;
}
