let selectedAvatar = null;
let selectedWeapon = null;
let discs = Array(6)
  .fill()
  .map((_, i) => ({
    disc_name: "",
    main_property: "",
    sub_properties: [],
    slot: i,
  }));
let discInfo = {};
let currentDiscIndex = 0;
let isDataLoaded = false; // Track TSV loading status
let avatar_mindscape = 6; // For config generation only (not used in calculations)
let weapon_refine_level = 1;

window.avatarBattle = [];
window.addProp = [];
window.coreskillbonus = 6;
window.weaponData = [];
window.weaponStar = [];
window.weaponLevel = [];
window.equipSuit = [];

function generateConfig(avatar, equip, discs) {
  let configLines = [];
  configLines.push(".{");
  configLines.push(`    .id = ${avatar.id}, // ${avatarNames[avatar.id]}`);
  configLines.push(`    .level = 60,`);
  configLines.push(`    .unlocked_talent_num = ${avatar_mindscape},`);

  if (equip && equip.id) {
    configLines.push("    .weapon = .{");
    configLines.push(`        .id = ${equip.id}, // ${WEAPON_NAME[equip.id]}`);
    configLines.push(`        .level = 60,`);
    configLines.push(`        .star = 5,`);
    configLines.push(`        .refine_level = ${weapon_refine_level || 1},`);
    configLines.push("    },");
  }

  const validDiscs = discs.filter(
    (disc) =>
      disc.disc_name && disc.main_property && disc.sub_properties.length > 0,
  );
  if (validDiscs.length > 0) {
    configLines.push("    .equipment = .{");
    validDiscs.forEach((disc, index) => {
      const set_id = dicsSet[disc.disc_name];
      const piece_id = set_id * 100 + (disc.slot + 1) + 40;
      configLines.push(`        .{${disc.slot},`);
      configLines.push("            .{");
      configLines.push(
        `                .id = ${piece_id}, // ${discSet_id2name[set_id]} [${disc.slot + 1}]`,
      );
      configLines.push(`                .level = 15,`);
      configLines.push(`                .star = 1,`);
      const main_id = dicsPropertyTypeId[disc.main_property];
      const main_base = dicsPropertyType[main_id][1];
      configLines.push(`                .properties = .{`);
      configLines.push(
        `                    .{${main_id}, ${main_base}, 0}, // ${disc.main_property}`,
      );
      configLines.push(`                },`);
      configLines.push(`                .sub_properties = .{`);
      disc.sub_properties.forEach(([prop, level]) => {
        const sub_id = dicsPropertyTypeId[prop];
        const sub_base = dicsPropertyType[sub_id][2];
        configLines.push(
          `                    .{${sub_id}, ${sub_base}, ${level}}, // ${prop}`,
        );
      });
      configLines.push("                },");
      configLines.push("            },");
      configLines.push("        },");
    });
    configLines.push("    },");
  }

  configLines.push("},");
  return configLines.join("\n");
}

function generateDicsConf() {
  const avatar = selectedAvatar || { id: 1371 };
  const weapon = selectedWeapon || {};
  const validDiscs = discs.filter(
    (disc) =>
      disc.disc_name && disc.main_property && disc.sub_properties.length > 0,
  );
  const config = generateConfig(avatar, weapon, validDiscs);
  document.getElementById("outputText").value = config;
  document.getElementById("copyBtn").style.display = "block";
}

function copyToClipboard() {
  const outputText = document.getElementById("outputText");
  outputText.select();
  outputText.setSelectionRange(0, 99999);
  navigator.clipboard.writeText(outputText.value).then(() => {
    const copyBtn = document.getElementById("copyBtn");
    const originalText = copyBtn.textContent;
    copyBtn.textContent = "Copied!";
    copyBtn.classList.remove("bg-green-600", "hover:bg-green-700");
    copyBtn.classList.add("bg-green-800");
    setTimeout(() => {
      copyBtn.textContent = originalText;
      copyBtn.classList.remove("bg-green-800");
      copyBtn.classList.add("bg-green-600", "hover:bg-green-700");
    }, 2000);
  });
}

function validateForm(discIndex) {
  const disc = discs[discIndex];
  const generateBtn = document.getElementById("generateBtn");
  const isValid = discs.some(
    (d) => d.disc_name && d.main_property && d.sub_properties.length > 0,
  );
  generateBtn.disabled = !isValid;
  generateBtn.classList.toggle("bg-gray-600", !isValid);
  generateBtn.classList.toggle("bg-blue-600", isValid);
  generateBtn.classList.toggle("hover:bg-blue-700", isValid);
}

function updateStats() {
  const statsSection = document.getElementById("statsSection");
  if (!selectedAvatar) {
    statsSection.classList.add("hidden");
    return;
  }

  if (!window.avatarBattle || window.avatarBattle.length === 0) {
    console.warn("Avatar battle data not yet loaded");
    statsSection.classList.add("hidden");
    return;
  }

  const avatar = selectedAvatar || { id: 1371 };
  const equip = selectedWeapon || {};
  const listDics = {};

  discs.forEach((disc, index) => {
    if (disc.disc_name && disc.main_property) {
      listDics[index] = {
        suit: dicsSet[disc.disc_name],
        main: dicsPropertyTypeId[disc.main_property],
        sub: disc.sub_properties.map(([subProp, level]) => [
          dicsPropertyTypeId[subProp],
          level,
        ]),
      };
    }
  });

  const statsHtml = showStat(avatar, equip, listDics);
  const statsOutput = document.getElementById("statsOutput");
  if (statsOutput) {
    statsOutput.innerHTML = statsHtml;
    statsSection.classList.remove("hidden");
  }
}

function initializeTabs() {
  const tabs = document.querySelectorAll(".tab-btn");
  const tabContents = document.querySelectorAll(".disc-tab");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        t.classList.remove("border-blue-500", "active");
        t.classList.add("border-transparent");
      });
      tabContents.forEach((content) => content.classList.add("hidden"));

      tab.classList.add("border-blue-500", "active");
      const tabIndex = tab.dataset.tab;
      document.getElementById(`discTab${tabIndex}`).classList.remove("hidden");
      currentDiscIndex = parseInt(tabIndex);
    });
  });
}

function autoApplyAllTabConfig() {
  const set4 = document.getElementById("allSet4")?.value;
  const set2 = document.getElementById("allSet2")?.value;
  const mainProps = [
    document.getElementById("allMain4")?.value,
    document.getElementById("allMain5")?.value,
    document.getElementById("allMain6")?.value,
  ];
  const subProps = ["subPrefer1", "subPrefer2", "subPrefer3", "subPrefer4"]
    .map((id) => document.getElementById(id)?.value)
    .filter(Boolean);

  // Exit if not enough data
  if (
    !set4 ||
    !set2 ||
    mainProps.some((prop) => !prop) ||
    subProps.length === 0
  ) {
    return;
  }

  // Assign disc suits (4+2 or all same)
  const suits =
    set4 === set2 ? Array(6).fill(set4) : [set4, set4, set4, set4, set2, set2];

  // Available sub-properties
  const availableSubProps = Object.entries(dicsPropertyTypeId)
    .filter(
      ([prop, propId]) =>
        dicsPropertyType[propId] && dicsPropertyType[propId][2] > 0,
    )
    .map(([prop]) => prop);

  // Map main properties to slots
  const mainPropMap = ["HP", "ATK", "DEF", ...mainProps];

  // Initialize disc sub-properties and counts
  const discSubProperties = Array(6)
    .fill()
    .map(() => []);
  const counts = {};
  subProps.forEach((prop) => (counts[prop] = 0));

  // Distribute sub-properties across discs
  for (let slot = 0; slot < 6; slot++) {
    const main = mainPropMap[slot];
    // Filter out main property from sub-properties
    let other = subProps.filter((prop) => prop !== main);
    // Fill with random properties if needed
    while (other.length < 4) {
      const pool = availableSubProps.filter(
        (p) => p !== main && !other.includes(p),
      );
      if (pool.length === 0) break;
      const randomProp = pool[Math.floor(Math.random() * pool.length)];
      other.push(randomProp);
    }

    // Assign levels: first preferred sub-property gets 6, others get 1 (default)
    let levels = {};
    if (other.length >= 4) {
      const temp = subProps.filter((p) => other.includes(p));
      if (temp.length > 0) {
        levels[temp[0]] = 6; // First preferred sub-property gets 6 levels
        other.forEach((p) => {
          if (p !== temp[0]) levels[p] = 1; // Others get 1 level
        });
      } else {
        // If no preferred properties, assign first as dominant
        levels[other[0]] = 6;
        other.slice(1).forEach((p) => (levels[p] = 1));
      }
    }

    // Convert to sub_properties array
    discSubProperties[slot] = other.slice(0, 4).map((p) => [p, levels[p] || 1]);

    // Update counts for preferred sub-properties
    subProps.forEach((p) => {
      if (levels[p]) counts[p] += levels[p];
    });
  }

  // Calculate P and P_max
  const P = subProps.map((p) => counts[p] || 0);
  console.log(P);
  const P_max = P.slice(0, 3).reduce((a, b) => a + b, 0);

  // Update totalSub inputs and allSubTotal
  for (let i = 1; i <= 4; i++) {
    const input = document.getElementById(`totalSub${i}`);
    const prop = document.getElementById(`subPrefer${i}`)?.value;
    if (input && prop && subProps.includes(prop)) {
      input.value = counts[prop] || "";
    } else if (input) {
      input.value = "";
    }
  }
  document.getElementById("allSubTotal").textContent = P_max;

  // Output assignments to text area
  const outputText = document.getElementById("outputText");
  if (outputText) {
    let outputLines = [];
    outputLines.push(`Main Props: ${mainPropMap.join(", ")}`);
    outputLines.push(`Sub Props prefer: ${subProps.join(", ")}`);
    outputLines.push(`X = [${P.join(", ")}]`);
    outputLines.push(`Max totalSub = ${P_max}`);
    discSubProperties.forEach((subs, slot) => {
      const main = mainPropMap[slot];
      const subLabels = subs.map(([prop, level]) => `[${prop}:${level}]`);
      outputLines.push(
        `Disc ${slot} = {main: ${main}, subs: ${subLabels.join(", ")}}`,
      );
    });
    outputText.value = outputLines.join("\n");
    document.getElementById("copyBtn").style.display = "block";
  }

  // Apply to discs and update UI
  for (let slot = 0; slot < 6; slot++) {
    // Set disc suit
    const discSelectButton = document
      .getElementById(`discSelect${slot}`)
      ?.querySelector("button");
    const discDropdown =
      discSelectButton?.parentElement?.querySelector(".absolute");
    const discOption = discDropdown?.querySelector(
      `[data-value="${suits[slot]}"]`,
    );
    const infoSection = document.getElementById(`discInfoSection${slot}`);

    if (discOption && discSelectButton && infoSection) {
      handleSelection(discOption, discSelectButton, infoSection, slot);
    }

    // Set main property
    const mainSelect = document.getElementById(`mainPropertySelect${slot}`);
    const mainProp = mainPropMap[slot];
    if (mainSelect && mainProp) {
      mainSelect.value = mainProp;
      discs[slot].main_property = mainProp;
    }

    // Set sub-properties
    const discSubProps = discSubProperties[slot].map(([prop]) => prop);
    const discSubLevels = discSubProperties[slot].map(([_, lvl]) => lvl);
    console.log(discSubProps);
    console.log(discSubLevels);

    // Update UI
    for (let i = 0; i < 4; i++) {
      const subSelect = document.getElementById(`subProp${slot}-${i}`);
      const levelDisplay = document.getElementById(`subLevel${slot}-${i}`);

      if (subSelect && i < discSubProps.length && discSubProps[i]) {
        subSelect.value = discSubProps[i];
        if (levelDisplay) levelDisplay.textContent = discSubLevels[i];
      } else if (subSelect) {
        subSelect.value = "";
        if (levelDisplay) levelDisplay.textContent = "1";
      }
    }

    discs[slot].sub_properties = discSubProps
      .map((prop, i) => (prop ? [prop, discSubLevels[i]] : null))
      .filter(Boolean);

    updateSubPropertyOptions(slot);
    updateTotalLevel(slot);
    updateDiscData(slot);
  }

  updateStats();
  validateForm(currentDiscIndex);
}

function initializeAllTab() {
  // Disc suit selects
  const set4 = document.getElementById("allSet4");
  const set2 = document.getElementById("allSet2");
  if (set4 && set2) {
    set4.innerHTML = '<option value="">----</option>';
    set2.innerHTML = '<option value="">----</option>';
    Object.keys(dicsSet).forEach((suit) => {
      const opt4 = document.createElement("option");
      opt4.value = suit;
      //const bonus = discInfo[dicsSet[suit]].split("\n")[0].replace("2-Pc:", "");
      const bonus = window.equipSuit.filter(
        (r) => r.id === (parseInt(dicsSet[suit], 10)*100),
      );
      const raw = bonus[0].primary_suit_propertys_property ?? "";
      const id_prop = parseInt(raw.replace(/\[|\]/g, ""), 10);
      //console.log(dicsSet[suit])
      //console.log(bonus[0])
      console.log(id_prop)
      opt4.textContent = `${suit} ${id_to_prop[id_prop]}`;
      set4.appendChild(opt4);
      const opt2 = document.createElement("option");
      opt2.value = suit;
      opt2.textContent = `${suit} ${id_to_prop[id_prop]}`;
      set2.appendChild(opt2);
    });
  }

  // Main property selects with slot-specific filtering
  ["allMain4", "allMain5", "allMain6"].forEach((id, idx) => {
    const sel = document.getElementById(id);
    if (sel) {
      const slot = idx + 4; // Slots 4, 5, 6
      sel.innerHTML = '<option value="">----</option>';
      Object.entries(dicsPropertyTypeId).forEach(([prop, propId]) => {
        const [propSlot, mainBase] = dicsPropertyType[propId];
        if (mainBase === 0) return;
        if (propSlot === slot || (propSlot === 7 && slot >= 4 && slot <= 6)) {
          const option = document.createElement("option");
          option.value = prop;
          option.textContent = prop;
          sel.appendChild(option);
        }
      });
    }
  });

  // Sub property selects with uniqueness enforcement
  const subSelects = ["subPrefer1", "subPrefer2", "subPrefer3", "subPrefer4"];
  subSelects.forEach((id, index) => {
    const sel = document.getElementById(id);
    if (sel) {
      sel.innerHTML = '<option value="">---</option>';
      Object.entries(dicsPropertyTypeId).forEach(([prop, propId]) => {
        const subBase = dicsPropertyType[propId]
          ? dicsPropertyType[propId][2]
          : 0;
        if (subBase > 0) {
          const opt = document.createElement("option");
          opt.value = prop;
          opt.textContent = prop;
          sel.appendChild(opt);
        }
      });

      // Apply presets only if no value is selected
      // if (!sel.value) {
      //   if (index === 0) sel.value = "%CrR";
      //   if (index === 1) sel.value = "%CrD";
      // }

      // Enforce sub-property uniqueness
      sel.addEventListener("change", () => {
        const selectedValues = subSelects
          .map((subId) => document.getElementById(subId).value)
          .filter((val) => val !== "");
        subSelects.forEach((otherId) => {
          if (otherId !== id) {
            const otherSel = document.getElementById(otherId);
            const currentValue = otherSel.value;
            otherSel.innerHTML = '<option value="">---</option>';
            Object.entries(dicsPropertyTypeId).forEach(([prop, propId]) => {
              const subBase = dicsPropertyType[propId]
                ? dicsPropertyType[propId][2]
                : 0;
              if (
                subBase > 0 &&
                (prop === currentValue || !selectedValues.includes(prop))
              ) {
                const opt = document.createElement("option");
                opt.value = prop;
                opt.textContent = prop;
                if (prop === currentValue) opt.selected = true;
                otherSel.appendChild(opt);
              }
            });
          }
        });
        autoApplyAllTabConfig();
      });
    }
  });

  // Disable totalSub inputs (read-only as they are calculated)
  for (let i = 1; i <= 4; i++) {
    const input = document.getElementById(`totalSub${i}`);
    if (input) {
      input.readOnly = true;
      input.value = ""; // Clear initially
    }
  }

  // Update total display
  document.getElementById("allSubTotal").textContent = "0";

  // Event listeners for auto-apply
  ["allMain4", "allMain5", "allMain6", "allSet4", "allSet2"].forEach((id) => {
    const sel = document.getElementById(id);
    if (sel) sel.addEventListener("change", autoApplyAllTabConfig);
  });

  subSelects.forEach((id) => {
    const sel = document.getElementById(id);
    if (sel) sel.addEventListener("change", autoApplyAllTabConfig);
  });

  // Initial apply to set up presets
  autoApplyAllTabConfig();
}

function updateAllTabVisibility() {
  const allIn1Btn = document.getElementById("allIn1Btn");
  const smartToggle = document.getElementById("smartToggle");
  const discTab0 = document.getElementById("disc_01");

  if (allIn1Btn && smartToggle) {
    allIn1Btn.style.display = smartToggle.checked ? "" : "none";
    if (smartToggle.checked) {
      allIn1Btn.click();
      setTimeout(initializeAllTab, 0);
    } else {
      discTab0.click();
    }
  }
}

function initializeUI() {
  loadTSVFiles().then(async () => {
    isDataLoaded = true;
    updateStats();
    initializeTabs();

    for (let i = 0; i < 6; i++) {
        createDiscSelect(i);
    }
    createAvatarSelect();
    createWeaponSelect();

    document
        .getElementById("generateBtn")
        .addEventListener("click", generateDicsConf);
    document.getElementById("copyBtn").addEventListener("click", copyToClipboard);

    const smartToggle = document.getElementById("smartToggle");
    if (smartToggle) {
        smartToggle.addEventListener("change", updateAllTabVisibility);
        updateAllTabVisibility();
    }
  });

}

document.addEventListener("DOMContentLoaded", initializeUI);
