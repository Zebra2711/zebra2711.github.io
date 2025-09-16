// Stat Calculation Classes
class StatComponent {
  constructor() {
    this.base = 0;
    this.ratio = 0;
    this.delta = 0;
    this.battle = 0;
    this.growth = 0;
    this.advance = 0;
  }

  calcBattleValue(isHp = false) {
    const divisor = 10000.0;
    let scaledBase = (this.base * this.ratio) / divisor;
    if (isHp) {
      scaledBase = Math.ceil(scaledBase);
    }
    this.battle = Math.floor(this.base + scaledBase + this.delta);
    return this.battle;
  }

  addBase(value) {
    this.base += value;
  }

  addRatio(value) {
    this.ratio += value;
  }

  addDelta(value) {
    this.delta += value;
  }

  growByLevel(level) {
    if (this.growth > 0) {
      const divisor = 10000.0;
      const addValue = Math.floor(((level - 1) * this.growth) / divisor);
      this.base = this.base + addValue + this.advance;
    }
  }
}

class HpMax extends StatComponent {
  calcBattleValue() {
    return super.calcBattleValue(true);
  }
}

class Atk extends StatComponent {}
class Def extends StatComponent {}
class Impact extends StatComponent {}
class SheerForce extends StatComponent {}
class Crit extends StatComponent {}
class CritDmg extends StatComponent {}
class Pen extends StatComponent {}
class PenValue extends StatComponent {}
class SpMax extends StatComponent {}
class SpRecover extends StatComponent {}
class RpMax extends StatComponent {}
class RpRecover extends StatComponent {}
class ElementMystery extends StatComponent {}
class ElementAbnormalPower extends StatComponent {}
class DamageBonus extends StatComponent {}
class DamageBonusPhysics extends StatComponent {}
class DamageBonusFire extends StatComponent {}
class DamageBonusIce extends StatComponent {}
class DamageBonusElec extends StatComponent {}
class DamageBonusEther extends StatComponent {}
class SheerForceDamageRatio extends StatComponent {}

class CharacterStats {
  constructor() {
    this.hp_max = new HpMax();
    this.atk = new Atk();
    this.def_ = new Def();
    this.impact = new Impact();
    this.sheer_force = new SheerForce();
    this.crit = new Crit();
    this.crit_dmg = new CritDmg();
    this.pen = new Pen();
    this.pen_value = new PenValue();
    this.sp_max = new SpMax();
    this.sp_recover = new SpRecover();
    this.rp_max = new RpMax();
    this.rp_recover = new RpRecover();
    this.element_mystery = new ElementMystery();
    this.element_abnormal_power = new ElementAbnormalPower();
    this.damage_bonus = new DamageBonus();
    this.damage_bonus_physics = new DamageBonusPhysics();
    this.damage_bonus_fire = new DamageBonusFire();
    this.damage_bonus_ice = new DamageBonusIce();
    this.damage_bonus_elec = new DamageBonusElec();
    this.damage_bonus_ether = new DamageBonusEther();
    this.sheer_force_damage_ratio = new SheerForceDamageRatio();
  }
}

class DiscCalculator {
  constructor(dataManager) {
    this.data_manager = dataManager;
  }

  calculateDiscStats(discConfig, stats) {
    const suitCounts = {};
    for (const key in discConfig) {
      const discData = discConfig[key];
      this._processDisc(discData, stats, suitCounts);
    }
    this._suitBonuses(suitCounts, stats);
  }

  _processDisc(discData, stats, suitCounts) {
    const suitId = discData.suit;
    suitCounts[suitId] = (suitCounts[suitId] || 0) + 1;
    const mainPropId = discData.main;
    const mainValue = DISC_MAIN_STAT_MAX_VALUES[mainPropId] || 0;
    this._propertyToStats(mainPropId, mainValue, stats);
    for (const [subPropId, subValue] of discData.sub) {
      const baseValue = DISC_SUB_VALUES[subPropId] || 0;
      if (baseValue > 0) {
        const totalValue = Math.floor(baseValue * subValue);
        this._propertyToStats(subPropId, totalValue, stats);
      }
    }
  }

  _suitBonuses(suitCounts, stats) {
    for (const suitId in suitCounts) {
      const count = suitCounts[suitId];
      if (count >= 2) {
        const suitRows = this.data_manager.equip_suit.filter(
          (r) => r.id === parseInt(suitId, 10),
        );
        if (suitRows.length > 0) {
          const row = suitRows[0];
          const propId = row.property;
          const bonusValue = row.value;
          this._propertyToStats(propId, bonusValue, stats);
        }
      }
    }
  }

  _propertyToStats(propId, value, stats) {
    const propName = PROPERTY_ID_TO_NAME[propId];
    if (!propName) {
      console.log(`    Property ID ${propId} not found in PROPERTY_ID_TO_NAME`);
      return;
    }
    console.log(`    Mapping ${propId} (${propName}) = ${value}`);
    const statMapping = {
      HpMaxBase: [stats.hp_max, "base"],
      HpMaxRatio: [stats.hp_max, "ratio"],
      HpMaxDelta: [stats.hp_max, "delta"],
      HpMaxGrowth: [stats.hp_max, "growth"],
      HpMaxAdvance: [stats.hp_max, "advance"],
      AtkBase: [stats.atk, "base"],
      AtkRatio: [stats.atk, "ratio"],
      AtkDelta: [stats.atk, "delta"],
      AtkGrowth: [stats.atk, "growth"],
      AtkAdvance: [stats.atk, "advance"],
      DefBase: [stats.def_, "base"],
      DefRatio: [stats.def_, "ratio"],
      DefDelta: [stats.def_, "delta"],
      DefGrowth: [stats.def_, "growth"],
      DefAdvance: [stats.def_, "advance"],
      ImpactBase: [stats.impact, "base"],
      ImpactRatio: [stats.impact, "ratio"],
      ImpactDelta: [stats.impact, "delta"],
      SheerForceBase: [stats.sheer_force, "base"],
      SheerForceDelta: [stats.sheer_force, "delta"],
      CritBase: [stats.crit, "base"],
      CritDelta: [stats.crit, "delta"],
      CritDmgBase: [stats.crit_dmg, "base"],
      CritDmgDelta: [stats.crit_dmg, "delta"],
      PenBase: [stats.pen, "base"],
      PenDelta: [stats.pen, "delta"],
      PenValueBase: [stats.pen_value, "base"],
      PenValueDelta: [stats.pen_value, "delta"],
      SpMaxBase: [stats.sp_max, "base"],
      SpMaxDelta: [stats.sp_max, "delta"],
      SpRecoverBase: [stats.sp_recover, "base"],
      SpRecoverRatio: [stats.sp_recover, "ratio"],
      SpRecoverDelta: [stats.sp_recover, "delta"],
      RpMaxBase: [stats.rp_max, "base"],
      RpRecoverBase: [stats.rp_recover, "base"],
      RpRecoverRatio: [stats.rp_recover, "ratio"],
      RpRecoverDelta: [stats.rp_recover, "delta"],
      ElementMysteryBase: [stats.element_mystery, "base"],
      ElementMysteryDelta: [stats.element_mystery, "delta"],
      ElementAbnormalPowerBase: [stats.element_abnormal_power, "base"],
      ElementAbnormalPowerRatio: [stats.element_abnormal_power, "ratio"],
      ElementAbnormalPowerDelta: [stats.element_abnormal_power, "delta"],
      DamageBonus1: [stats.damage_bonus, "base"],
      DamageBonus3: [stats.damage_bonus, "delta"],
      DamageBonusPhysics1: [stats.damage_bonus_physics, "base"],
      DamageBonusPhysics3: [stats.damage_bonus_physics, "delta"],
      DamageBonusFire1: [stats.damage_bonus_fire, "base"],
      DamageBonusFire3: [stats.damage_bonus_fire, "delta"],
      DamageBonusIce1: [stats.damage_bonus_ice, "base"],
      DamageBonusIce3: [stats.damage_bonus_ice, "delta"],
      DamageBonusElec1: [stats.damage_bonus_elec, "base"],
      DamageBonusElec3: [stats.damage_bonus_elec, "delta"],
      DamageBonusEther1: [stats.damage_bonus_ether, "base"],
      DamageBonusEther3: [stats.damage_bonus_ether, "delta"],
      SheerForceDamageRatio1: [stats.sheer_force_damage_ratio, "base"],
      SheerForceDamageRatio3: [stats.sheer_force_damage_ratio, "delta"],
    };
    const component = statMapping[propName];
    if (component) {
      const [statObj, compType] = component;
      const oldValue = statObj[compType];
      if (compType === "base") statObj.addBase(value);
      else if (compType === "ratio") statObj.addRatio(value);
      else if (compType === "delta") statObj.addDelta(value);
      else if (compType === "growth") statObj.growth = value;
      else if (compType === "advance") statObj.advance = value;
      console.log(`      ${propName} ${compType}: ${oldValue} -> ${statObj[compType]}`);
    } else {
      console.log(`    No mapping found for ${propName}`);
    }
  }
}

class WeaponCalculator {
  constructor(dataManager) {
    this.data_manager = dataManager;
  }

  calcWeaponStats(weaponId, level, star, refineLevel, stats) {
    if (!weaponId) return;
    const weaponRow = this.data_manager.weapon.find((r) => r.id === weaponId);
    if (!weaponRow) return;
    const lvlRow = this.data_manager.weapon_lvl.find((r) => r.level === level);
    const levelRate = lvlRow ? lvlRow.rate : 0;
    const starRow = this.data_manager.weapon_star.find((r) => r.star === star);
    const starRate = starRow ? starRow.star_rate : 0;
    const randRate = starRow ? starRow.rand_rate : 0;
    const divisor = 10000.0;
    this._calcBaseProperty(weaponRow, levelRate, starRate, divisor, stats);
    this._calcRandProperty(weaponRow, randRate, divisor, stats);
    // Note: refineLevel is not currently used in calculations as the game data doesn't include refine-specific rates
    // This parameter is kept for future implementation if refine data becomes available
  }

  _calcBaseProperty(weaponRow, levelRate, starRate, divisor, stats) {
    const baseValue = parseFloat(weaponRow.base_property_value);
    const levelAdd = Math.floor((baseValue * levelRate) / divisor);
    const starAdd = Math.floor((baseValue * starRate) / divisor);
    const propId = parseInt(weaponRow.base_property_property, 10);
    const total = Math.floor(baseValue + levelAdd + starAdd);
    new DiscCalculator(this.data_manager)._propertyToStats(
      propId,
      total,
      stats,
    );
  }

  _calcRandProperty(weaponRow, randRate, divisor, stats) {
    const baseValue = parseFloat(weaponRow.rand_property_value);
    const rateAdd = Math.floor((baseValue * randRate) / divisor);
    const propId = parseInt(weaponRow.rand_property_property, 10);
    const total = Math.floor(baseValue + rateAdd);
    new DiscCalculator(this.data_manager)._propertyToStats(
      propId,
      total,
      stats,
    );
  }
}

class CharacterCalculator {
  constructor() {
    this.data_manager = new DataManager();
    this.disc_calculator = new DiscCalculator(this.data_manager);
    this.weapon_calculator = new WeaponCalculator(this.data_manager);
  }

  calcStats(avatarConfig, weaponConfig, discConfig) {
    const avatarId = avatarConfig.id;
    const level = 60; // Constant level
    const coreLevel = 6; // Constant core level
    const stats = new CharacterStats();

    this._baseProperties(avatarId, stats);
    this._levelAdvance(avatarId, level, stats);
    this._levelGrowth(stats, level);
    this._corePassive(avatarId, coreLevel, stats);

    // Equipments
    if (weaponConfig?.id)
      this.weapon_calculator.calcWeaponStats(
        weaponConfig.id,
        60,
        5,
        weaponConfig.refine_level || 1,
        stats,
      );
    if (discConfig) this.disc_calculator.calculateDiscStats(discConfig, stats);

    this._coreSkillSpecials(avatarId, coreLevel, stats);
    this._sheerforceBonuses(stats);
    this._calcBattleValues(stats);

    return stats;
  }

  _cloneStats(stats) {
    const cloned = new CharacterStats();
    // Clone all stat components
    Object.keys(stats).forEach((key) => {
      if (
        stats[key] &&
        typeof stats[key] === "object" &&
        stats[key].constructor.name.includes("StatComponent")
      ) {
        cloned[key] = {
          base: stats[key].base,
          ratio: stats[key].ratio,
          delta: stats[key].delta,
          battle: stats[key].battle,
          growth: stats[key].growth,
          advance: stats[key].advance,
        };
      }
    });
    return cloned;
  }

  _baseProperties(avatarId, stats) {
    const avatarData = this.data_manager.avatar_battle.find(
      (r) => r.id === avatarId,
    );
    if (!avatarData)
      throw new Error(`No battle template found for avatar ID ${avatarId}`);
    stats.hp_max.base = parseInt(avatarData.hp_max);
    stats.hp_max.growth = parseInt(avatarData.health_growth);
    stats.atk.base = parseInt(avatarData.attack);
    stats.atk.growth = parseInt(avatarData.attack_growth);
    stats.def_.base = parseInt(avatarData.defence);
    stats.def_.growth = parseInt(avatarData.defence_growth);
    stats.impact.base = parseInt(avatarData.break_stun);
    stats.crit.base = parseInt(avatarData.crit);
    stats.crit_dmg.base = parseInt(avatarData.crit_damage);
    stats.sp_max.base = parseInt(avatarData.sp_bar_point);
    stats.sp_recover.base = parseInt(avatarData.sp_recover);
    stats.element_mystery.base = parseInt(avatarData.element_mystery);
    stats.element_abnormal_power.base = parseInt(
      avatarData.element_abnormal_power,
    );
    stats.rp_max.base = parseInt(avatarData.rp_max);
    stats.rp_recover.base = parseInt(avatarData.rp_recover);
  }

  _levelAdvance(avatarId, level, stats) {
    const levelAdvanceData = this.data_manager.add_prop.find(
      (r) =>
        r.avatar_id === avatarId &&
        r.min_level <= level &&
        r.max_level >= level,
    );
    if (levelAdvanceData) {
      stats.hp_max.advance = parseInt(levelAdvanceData.hp_max);
      stats.atk.advance = parseInt(levelAdvanceData.attack);
      stats.def_.advance = parseInt(levelAdvanceData.defence);
    }
  }

  _levelGrowth(stats, level) {
    stats.hp_max.growByLevel(level);
    stats.atk.growByLevel(level);
    stats.def_.growByLevel(level);
  }

  _corePassive(avatarId, coreLevel, stats) {
    const rows = this.data_manager.coreskillbonus.filter(
      (r) => r.avatar_id === avatarId && r.min_passive_skill_level <= coreLevel,
    );
    //console.log(`_corePassive: Avatar ${avatarId}, Core Level ${coreLevel}, Found ${rows.length} rows`);

    for (const row of rows) {
      //console.log(`  Row: Level ${row.min_passive_skill_level}, Properties: ${row.propertys_property}, Values: ${row.propertys_number}`);
      if (row.min_passive_skill_level === coreLevel) {
        const propIds = parsePropertyList(row.propertys_property);
        const values = parsePropertyList(row.propertys_number);
        //console.log(`  Applying core passive: Property IDs: ${propIds}, Values: ${values}`);
        for (let i = 0; i < propIds.length; i++) {
          //console.log(`    Applying ${propIds[i]} = ${values[i]}`);
          this.disc_calculator._propertyToStats(propIds[i], values[i], stats);
        }
      }
    }
  }

  _coreSkillSpecials(avatarId, coreLevel, stats) {
    stats.hp_max.calcBattleValue();
    stats.def_.calcBattleValue();
    const bonus = CORE_SKILL_SPECIALS.find((b) => b.avatar_id === avatarId);
    if (bonus && coreLevel > 0) {
      const bonusProp = bonus.bonus_prop;
      const scaleProp = bonus.scale_prop;
      const ratio =
        bonus.ratio[Math.min(coreLevel - 1, bonus.ratio.length - 1)];
      let scaleValue = 0;
      if (scaleProp === "HpMax")
        scaleValue = stats.hp_max.battle;
      else if (scaleProp === "Def")
        scaleValue = stats.def_.battle;
      const bonusValue = Math.floor((scaleValue * ratio) / 100);
      if (bonusProp === "SheerForce") stats.sheer_force.addBase(bonusValue);
      else if (bonusProp === "Atk") stats.atk.addDelta(bonusValue);
    }
  }

  _sheerforceBonuses(stats) {
    stats.atk.calcBattleValue();
    if (stats.sheer_force.base) {
      const defaultSheerForce = Math.floor((stats.atk.battle * 30) / 100);
      stats.sheer_force.addBase(defaultSheerForce);
    }
  }

  _calcBattleValues(stats) {
    stats.hp_max.calcBattleValue();
    stats.atk.calcBattleValue();
    stats.def_.calcBattleValue();
    stats.impact.calcBattleValue();
    stats.sheer_force.calcBattleValue();
    stats.crit.calcBattleValue();
    stats.crit_dmg.calcBattleValue();
    stats.pen.calcBattleValue();
    stats.pen_value.calcBattleValue();
    stats.sp_max.calcBattleValue();
    stats.sp_recover.calcBattleValue();
    stats.rp_max.calcBattleValue();
    stats.rp_recover.calcBattleValue();
    stats.element_mystery.calcBattleValue();
    stats.element_abnormal_power.calcBattleValue();
    stats.damage_bonus.calcBattleValue();
    stats.damage_bonus_physics.calcBattleValue();
    stats.damage_bonus_fire.calcBattleValue();
    stats.damage_bonus_ice.calcBattleValue();
    stats.damage_bonus_elec.calcBattleValue();
    stats.damage_bonus_ether.calcBattleValue();
    stats.sheer_force_damage_ratio.calcBattleValue();
  }
}

class StatDisplayer {
  static _formatStat(
    name,
    battle,
    base,
    suffix = "",
    isComma = true,
    fixed = 0,
  ) {
    if (battle === 0) return "";
    const battleStr = isComma ? battle.toLocaleString() : battle.toFixed(fixed);
    const baseStr = isComma ? base.toLocaleString() : base.toFixed(fixed);
    const addition = battle - base;
    if (addition === battle)
      return `<p>${name}: <span class="text-green-500">${battleStr}${suffix}</span></p>`;
    if (addition === 0)
      return `<p>${name}: <span class="text-yellow-500">${battleStr}${suffix}</span></p>`;
    const addStr = isComma
      ? addition.toLocaleString()
      : addition.toFixed(fixed);
    return `<p>${name}: <span class="text-yellow-500">${battleStr}${suffix}</span> (${baseStr}${suffix} <span class="text-green-500">+${addStr}${suffix}</span>)</p>`;
  }

  static displayStats(stats, baseStats, avatarId, level, coreLevel) {
    const coreLevelMap = ["A", "B", "C", "D", "E", "F"];
    const coreLevelStr =
      coreLevel > 0 && coreLevel < coreLevelMap.length + 1
        ? coreLevelMap[coreLevel - 1]
        : coreLevel;
    let html = `<p class="text-sm text-sky-400">ID: ${avatarId}, lvl: ${level}, M${avatar_mindscape}, Core: (${coreLevelStr})</p>`;
    html += '<hr class="border-gray-600 my-2">';

    html += this._formatStat("HP", stats.hp_max.battle, baseStats.hp_max.base);
    html += this._formatStat("ATK", stats.atk.battle, baseStats.atk.base);
    html += this._formatStat("DEF", stats.def_.battle, baseStats.def_.base);
    html += this._formatStat(
      "Impact",
      stats.impact.battle,
      baseStats.impact.base,
    );
    html += this._formatStat(
      "Sheer Force",
      stats.sheer_force.battle,
      baseStats.sheer_force.base,
    );
    html += this._formatStat(
      "Crit Rate",
      stats.crit.battle / 100,
      baseStats.crit.base / 100,
      "%",
      false,
      1,
    );
    html += this._formatStat(
      "Crit Damage",
      stats.crit_dmg.battle / 100,
      baseStats.crit_dmg.base / 100,
      "%",
      false,
      1,
    );
    html += this._formatStat(
      "PEN Ratio",
      stats.pen.battle / 100,
      baseStats.pen.base / 100,
      "%",
      false,
      0,
    );
    html += this._formatStat(
      "PEN",
      stats.pen_value.battle,
      baseStats.pen_value.base,
    );
    html += this._formatStat(
      "Energy Limit",
      stats.sp_max.battle,
      baseStats.sp_max.base,
    );
    html += this._formatStat(
      "Energy Regen",
      stats.sp_recover.battle / 100,
      baseStats.sp_recover.base / 100,
      "",
      false,
      2,
    );
    html += this._formatStat(
      "RP Max",
      stats.rp_max.battle,
      baseStats.rp_max.base,
    );
    html += this._formatStat(
      "RP Recover",
      stats.rp_recover.battle / 100,
      baseStats.rp_recover.base / 100,
      "",
      false,
      1,
    );
    html += this._formatStat(
      "Anomaly Proficiency",
      stats.element_mystery.battle,
      baseStats.element_mystery.base,
    );
    html += this._formatStat(
        "Anomaly Mastery",
      stats.element_abnormal_power.battle,
      baseStats.element_abnormal_power.base,
    );
    html += this._formatStat(
      "All Damage Bonus",
      stats.damage_bonus.battle / 100,
      baseStats.damage_bonus.base / 100,
      "%",
      false,
      1,
    );
    html += this._formatStat(
      "%Physics",
      stats.damage_bonus_physics.battle / 100,
      baseStats.damage_bonus_physics.base / 100,
      "%",
      false,
      1,
    );
    html += this._formatStat(
      "%Fire",
      stats.damage_bonus_fire.battle / 100,
      baseStats.damage_bonus_fire.base / 100,
      "%",
      false,
      1,
    );
    html += this._formatStat(
      "%Ice",
      stats.damage_bonus_ice.battle / 100,
      baseStats.damage_bonus_ice.base / 100,
      "%",
      false,
      1,
    );
    html += this._formatStat(
      "%Electric",
      stats.damage_bonus_elec.battle / 100,
      baseStats.damage_bonus_elec.base / 100,
      "%",
      false,
      1,
    );
    html += this._formatStat(
      "%Ether",
      stats.damage_bonus_ether.battle / 100,
      baseStats.damage_bonus_ether.base / 100,
      "%",
      false,
      1,
    );
    html += this._formatStat(
      "%PEN",
      stats.sheer_force_damage_ratio.battle / 100,
      baseStats.sheer_force_damage_ratio.base / 100,
      "%",
      false,
      1,
    );
    return html;
  }
}

function showStat(avatar, equip, listDics) {
  const calculator = new CharacterCalculator();
  const stats = calculator.calcStats(avatar, equip, listDics);
  const baseStats = calculator.calcStats(avatar, null, null);
  return StatDisplayer.displayStats(stats, baseStats, avatar.id, 60, 6); // Constant level and core
}
