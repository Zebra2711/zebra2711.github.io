// Game Constants and Configuration
const CORE_SKILL_SPECIALS = [
  {
    avatar_id: 1051,
    bonus_prop: "SheerForce",
    scale_prop: "HpMax",
    ratio: [10, 10, 10, 10, 10, 10, 10],
  },
  {
    avatar_id: 1121,
    bonus_prop: "Atk",
    scale_prop: "Def",
    ratio: [40, 46, 52, 60, 66, 72, 80],
  },
  {
    avatar_id: 1371,
    bonus_prop: "SheerForce",
    scale_prop: "HpMax",
    ratio: [10, 10, 10, 10, 10, 10, 10],
  },
  {
    avatar_id: 1441,
    bonus_prop: "SheerForce",
    scale_prop: "HpMax",
    ratio: [10, 10, 10, 10, 10, 10, 10],
  },
];
const avatar_weapon_id = {
  1011: 13101,
  1031: 13103,
  1051: 13105,
  1061: 13106,
  1081: 13108,
  1111: 13111,
  1121: 13112,
  1131: 13113,
  1151: 13115,
  1271: 13127,
  1281: 13128,
  1351: 13135,
  1421: 13142,
  1441: 13144,
  1021: 14102,
  1041: 14104,
  1051: 14105,
  1071: 14107,
  1091: 14109,
  1101: 14110,
  1141: 14114,
  1161: 14116,
  1171: 14117,
  1181: 14118,
  1191: 14119,
  1201: 14120,
  1211: 14121,
  1221: 14122,
  1241: 14124,
  1251: 14125,
  1261: 14126,
  1291: 14129,
  1301: 14130,
  1311: 14131,
  1321: 14132,
  1331: 14133,
  1361: 14136,
  1371: 14137,
  1381: 14138,
  1391: 14139,
  1401: 14140,
  1411: 14141,
  1451: 14145,
  1461: 14146,
};
const weapon_avatar_id = Object.fromEntries(
  Object.entries(avatar_weapon_id).map(([k, v]) => [v, k]),
);

const DISC_MAIN_STAT_MAX_VALUES = {
  11103: 2200, // HP
  12103: 316, // ATK
  13103: 184, // DEF
  11102: 3000, // %HP
  12102: 3000, // %ATK
  13102: 5400, // %DEF
  21103: 4800, // %CrD
  20103: 2400, // %CrR
  31203: 92, // AP
  31402: 3000, // %AM
  30502: 6000, // %ER
  23103: 2400, // %PEN
  31503: 3000, // Physic DMG
  31603: 3000, // Fire DMG
  31703: 3000, // Ice DMG
  31803: 3000, // Electro DMG
  31903: 3000, // Ether DMG
  12202: 1800, // Impact
};

const DISC_SUB_VALUES = {
  11103: 112, // HP
  11102: 300, // %HP
  12103: 19, // ATK
  12102: 300, // %ATK
  13103: 15, // DEF
  13102: 480, // %DEF
  23203: 9, // PEN
  31203: 9, // AP
  21103: 480, // %CrD
  20103: 240, // %CrR
};

const PROPERTY_TYPES = {
  None: 0,
  Hp: 1,
  HpMax: 111,
  SpMax: 115,
  RpMax: 119,
  Atk: 121,
  Impact: 122,
  SheerForce: 123,
  Def: 131,
  Crit: 201,
  CritDmg: 211,
  Pen: 231,
  PenValue: 232,
  SpRecover: 305,
  DamageBonus: 307,
  ElementMystery: 312,
  ElementAbnormalPower: 314,
  DamageBonusPhysics: 315,
  DamageBonusFire: 316,
  DamageBonusIce: 317,
  DamageBonusElec: 318,
  DamageBonusEther: 319,
  RpRecover: 320,
  SheerForceDamageRatio: 322,
  HpMaxBattle: 1111,
  AtkBattle: 1121,
  ImpactBattle: 1122,
  SheerForceBattle: 1123,
  DefBattle: 1131,
  CritBattle: 1201,
  CritDmgBattle: 1211,
  PenRatioBattle: 1231,
  PenDeltaBattle: 1232,
  SpRecoverBattle: 1305,
  DamageBonusBattle: 1307,
  ElementMysteryBattle: 1312,
  ElementAbnormalPowerBattle: 1314,
  DamageBonusPhysicsBattle: 1315,
  DamageBonusFireBattle: 1316,
  DamageBonusIceBattle: 1317,
  DamageBonusElecBattle: 1318,
  DamageBonusEtherBattle: 1319,
  RpRecoverBattle: 1320,
  SheerForceDamageRatioBattle: 1322,
  HpMaxBase: 11101,
  SpMaxBase: 11501,
  AtkBase: 12101,
  ImpactBase: 12201,
  SheerForceBase: 12301,
  DefBase: 13101,
  CritBase: 20101,
  CritDmgBase: 21101,
  PenBase: 23101,
  PenValueBase: 23201,
  SpRecoverBase: 30501,
  ElementMysteryBase: 31201,
  ElementAbnormalPowerBase: 31401,
  RpRecoverBase: 32001,
  HpMaxRatio: 11102,
  AtkRatio: 12102,
  ImpactRatio: 12202,
  DefRatio: 13102,
  SpRecoverRatio: 30502,
  ElementAbnormalPowerRatio: 31402,
  RpRecoverRatio: 32002,
  HpMaxDelta: 11103,
  SpMaxDelta: 11503,
  AtkDelta: 12103,
  ImpactDelta: 12203,
  SheerForceDelta: 12303,
  DefDelta: 13103,
  CritDelta: 20103,
  CritDmgDelta: 21103,
  PenDelta: 23103,
  PenValueDelta: 23203,
  SpRecoverDelta: 30503,
  ElementMysteryDelta: 31203,
  ElementAbnormalPowerDelta: 31403,
  RpRecoverDelta: 32003,
  DamageBonus1: 30701,
  DamageBonus3: 30703,
  DamageBonusPhysics1: 31501,
  DamageBonusPhysics3: 31503,
  DamageBonusFire1: 31601,
  DamageBonusFire3: 31603,
  DamageBonusIce1: 31701,
  DamageBonusIce3: 31703,
  DamageBonusElec1: 31801,
  DamageBonusElec3: 31803,
  DamageBonusEther1: 31901,
  DamageBonusEther3: 31903,
  SheerForceDamageRatio1: 32201,
  SheerForceDamageRatio3: 32203,
  HpMaxGrowth: 99991110,
  AtkGrowth: 99991210,
  DefGrowth: 99991310,
  HpMaxAdvance: 99991111,
  AtkAdvance: 99991211,
  DefAdvance: 99991311,
};

const PROPERTY_ID_TO_NAME = Object.fromEntries(
  Object.entries(PROPERTY_TYPES).map(([k, v]) => [v, k]),
);

const dicsSet = {
  "Woodpecker Electro": 310,
  "Puffer Electro": 311,
  "Shockstar Disco": 312,
  "Freedom Blues": 313,
  "Hormone Punk": 314,
  "Soul Rock": 315,
  "Swing Jazz": 316,
  "Chaos Jazz": 318,
  "Proto Punk": 319,
  "Inferno Metal": 322,
  "Chaotic Metal": 323,
  "Thunder Metal": 324,
  "Polar Metal": 325,
  "Fanged Metal": 326,
  "Branch & Blade Song": 327,
  "Astral Voice": 328,
  "Shadow Harmony": 329,
  "Phaethon's Melody": 330,
  "Yunkui Tales": 331,
  "King of the Summit": 332,
  "Dawn's Bloom": 333,
  "Moonlight Lullaby": 334,
};

const discSet_id2name = Object.fromEntries(
  Object.entries(dicsSet).map(([k, v]) => [v, k]),
);

const dicsPropertyTypeId = {
  HP: 11103,
  "%HP": 11102,
  ATK: 12103,
  "%ATK": 12102,
  DEF: 13103,
  "%DEF": 13102,
  PEN: 23203,
  "%PEN": 23103,
  AM: 31402,
  AP: 31203,
  "%CrD": 21103,
  "%CrR": 20103,
  "%ER": 30502,
  Impact: 12202,
  Electro: 31803,
  Ether: 31903,
  Fire: 31603,
  Ice: 31703,
  Physic: 31503,
};

const id_to_prop = Object.fromEntries(
  Object.entries(dicsPropertyTypeId).map(([k, v]) => [v, k]),
);

const dicsPropertyType = {
  11103: [1, 550, 112],
  11102: [7, 750, 300],
  12103: [2, 79, 19],
  12102: [7, 750, 300],
  13103: [3, 46, 15],
  13102: [7, 1200, 480],
  23203: [0, 0, 9],
  23103: [5, 600, 0],
  31402: [6, 750, 0],
  31203: [4, 23, 9],
  21103: [4, 1200, 480],
  20103: [4, 600, 240],
  30502: [6, 1500, 0],
  12202: [6, 450, 0],
  31803: [5, 750, 0],
  31903: [5, 750, 0],
  31603: [5, 750, 0],
  31703: [5, 750, 0],
  31503: [5, 750, 0],
};
