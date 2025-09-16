// Data Management Module
class DataManager {
  constructor() {
    this.avatar_battle = window.avatarBattle;
    this.add_prop = window.addProp;
    this.coreskillbonus = window.coreskillbonus;
    this.weapon = window.weaponData;
    this.weapon_star = window.weaponStar;
    this.weapon_lvl = window.weaponLevel;
    this.equip_suit = window.equipSuit;
    this._processEquipSuitData();
  }

  _processEquipSuitData() {
    this.equip_suit = this.equip_suit.map((row) => {
      return {
        id: Math.floor(row.id / 100),
        property: parseInt(
          row.primary_suit_propertys_property.replace(/[\[\]]/g, "") || "0",
          10,
        ),
        value: parseInt(
          row.primary_suit_propertys_value.replace(/[\[\]]/g, "") || "0",
          10,
        ),
        special_property: row.GAEMLCKPDPK.replace(/[\[\]]/g, ""),
      };
    });
  }
}

// Load TSV files
async function loadTSVFiles() {
  const tsvFiles = [
    {
      name: "AvatarBattleTemplateTb",
      url: "https://raw.githubusercontent.com/Zebra2711/zebra2711.github.io/refs/heads/master/data/Filecfg/AvatarBattleTemplateTb.tsv",
      target: "avatarBattle",
    },
    {
      name: "AvatarLevelAdvanceTemplateTb",
      url: "https://raw.githubusercontent.com/Zebra2711/zebra2711.github.io/refs/heads/master/data/Filecfg/AvatarLevelAdvanceTemplateTb.tsv",
      target: "addProp",
    },
    {
      name: "AvatarPassiveSkillTemplateTb",
      url: "https://raw.githubusercontent.com/Zebra2711/zebra2711.github.io/refs/heads/master/data/Filecfg/AvatarPassiveSkillTemplateTb.tsv",
      target: "coreskillbonus",
    },
    {
      name: "WeaponTemplateTb",
      url: "https://raw.githubusercontent.com/Zebra2711/zebra2711.github.io/refs/heads/master/data/Filecfg/WeaponTemplateTb.tsv",
      target: "weaponData",
    },
    {
      name: "WeaponStarTemplateTb",
      url: "https://raw.githubusercontent.com/Zebra2711/zebra2711.github.io/refs/heads/master/data/Filecfg/WeaponStarTemplateTb.tsv",
      target: "weaponStar",
    },
    {
      name: "WeaponLevelTemplateTb",
      url: "https://raw.githubusercontent.com/Zebra2711/zebra2711.github.io/refs/heads/master/data/Filecfg/WeaponLevelTemplateTb.tsv",
      target: "weaponLevel",
    },
    {
      name: "EquipmentSuitTemplateTb",
      url: "https://raw.githubusercontent.com/Zebra2711/zebra2711.github.io/refs/heads/master/data/Filecfg/EquipmentSuitTemplateTb.tsv",
      target: "equipSuit",
    },
  ];

  try {
    const fetchPromises = tsvFiles.map(async (file) => {
      const response = await fetch(file.url);
      if (!response.ok)
        throw new Error(`Failed to fetch ${file.name}: ${response.statusText}`);
      const text = await response.text();
      const parsed = window.TSV.parse(text);
      window[file.target] = parsed;
      console.log(`Loaded ${file.name}, length: ${parsed.length}`);
      //console.log('First few avatarBattle entries:', parsed.slice(0, 3));
    });
    fetch(
        "https://raw.githubusercontent.com/Zebra2711/zebra2711.github.io/refs/heads/master/discInfo.json",
      )
        .then((res) => res.json())
        .then((data) => {
          discInfo = data;
        })
        .catch((err) => console.error("Failed to load disc info:", err));
    
    await Promise.all(fetchPromises);
  } catch (error) {
    console.error("Error loading TSV files:", error);
    tsvFiles.forEach((file) => (window[file.target] = []));
  }
}

function parsePropertyList(value) {
  if (typeof value === "string") {
    // Remove square brackets and replace | with comma, then split and filter out empty strings
    return value
      .replace(/[\[\]]/g, "") // Remove [ and ]
      .replace(/\|/g, ",") // Replace | with ,
      .split(",") // Split by comma
      .filter((v) => v.trim()) // Filter out empty or whitespace-only strings
      .map((v) => parseInt(v.trim(), 10)); // Convert to integers
  } else if (Array.isArray(value) || value instanceof Array) {
    // Handle arrays (no tuple equivalent in JS, but Array.isArray is sufficient)
    return value.map((v) => parseInt(v, 10)).filter((num) => !isNaN(num));
  } else {
    // Handle single value case, ensuring it's a valid number
    const parsed = parseInt(value, 10);
    return isNaN(parsed) ? [] : [parsed];
  }
}
