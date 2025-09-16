function createAvatarSelect() {
  const container = document.getElementById("avatarSelectContainer");

  // Add mindscape input (for config generation only)
  const mindscapeInput = document.createElement("input");
  mindscapeInput.type = "number";
  mindscapeInput.min = "0";
  mindscapeInput.max = "6";
  mindscapeInput.value = avatar_mindscape || 6;
  mindscapeInput.className =
    "w-12 h-8 p-1 text-center border border-gray-600 rounded bg-gray-700 text-gray-100 text-xs mr-2";
  mindscapeInput.title = "Mindscape (for config generation)";

  mindscapeInput.addEventListener("input", (e) => {
    let value = parseInt(e.target.value);
    if (isNaN(value) || value < 0) value = 0;
    if (value > 6) value = 6;
    e.target.value = value;
    avatar_mindscape = value;
    // Note: This is only used for config generation, not for stat calculations
  });

  const wrapper = document.createElement("div");
  wrapper.className = "relative flex-1";

  const selectButton = document.createElement("div");
  selectButton.className =
    "w-full p-2 border border-gray-600 rounded-md bg-gray-700 text-gray-100 flex items-center cursor-pointer";
  selectButton.innerHTML = `<span>Select Avatar</span>`;

  const dropdown = document.createElement("div");
  dropdown.className =
    "absolute z-10 w-full bg-gray-700 border border-gray-600 rounded-md mt-1 max-h-60 overflow-y-auto hidden";

  const fragment = document.createDocumentFragment();

  Object.entries(avatarIcons).forEach(([id, icon]) => {
    let name = avatarNames[id] || `Avatar ${id}`;
    const row = window.avatarBattle.find((r) => r.id === parseInt(id));
    const sign = weapon_avatar_id[id]
      ? " (" + avatarNames[weapon_avatar_id[id]] + ")"
      : "";
    if (row && row.tags) {
      try {
        const tags = row.tags.replace(/[\[\]"]/g, "").split("|");
        if (tags.length >= 8) {
          name =
            tags[0] === tags[7] || tags[7] === "AidTypeParry"
              ? tags[0]
              : `${tags[0]} ${tags[7]}`;
        }
      } catch (error) {
        console.error(`Error parsing tags for avatar ID ${id}:`, error);
      }
    }

    const rowDiv = document.createElement("div");
    rowDiv.className = "p-2 hover:bg-gray-600 cursor-pointer flex items-center";
    rowDiv.dataset.id = id;
    rowDiv.innerHTML = `<img src="${icon}" class="w-5 h-5 mr-2" alt="${name}"><span>${name}</span>`;
    rowDiv.addEventListener("click", () => {
      selectButton.innerHTML = `<img src="${icon}" class="w-5 h-5 mr-2" alt="${name}"><span>${name}</span>`;
      dropdown.classList.add("hidden");
      selectedAvatar = { id: parseInt(id), lvl: 60, core: 6 };
      updateStats(); // Call updateStats
      document.dispatchEvent(
        new CustomEvent("avatarChange", { detail: { id } }),
      ); // Dispatch custom event

      const autoWeaponToggle = document.getElementById("autoWeaponToggle");
      if (
        autoWeaponToggle.checked ||
        (!selectedWeapon && avatar_weapon_id[id])
      ) {
        const weaponId = avatar_weapon_id[id];
        const weaponIcon = weaponIcons[weaponId];
        const weaponName = WEAPON_NAME[weaponId] || weaponId;
        const weaponSelectButton = document.querySelector(
          "#weaponSelectContainer .relative > div",
        );
        const weaponDropdown = document.querySelector(
          "#weaponSelectContainer .relative > div + div",
        );
        if (weaponSelectButton && weaponDropdown && weaponIcon) {
          selectedWeapon = {
            id: parseInt(weaponId, 10),
            lvl: 60,
            star: 5,
            refine_level: weapon_refine_level || 5,
          };
          weaponSelectButton.innerHTML = `<img src="${weaponIcon}" class="w-5 h-5 mr-2" alt=""><span>${weaponName}</span>`;
          weaponDropdown.classList.add("hidden");
          updateStats();
          const weaponIconElement = document.getElementById("weaponIcon");
          if (weaponIconElement)
            weaponIconElement.src = weaponIcon || "imgs/weapon/default.webp";
          document.dispatchEvent(
            new CustomEvent("weaponChange", { detail: { id: weaponId } }),
          );
        }
      }
    });
    fragment.appendChild(rowDiv);
  });

  dropdown.appendChild(fragment);
  wrapper.appendChild(selectButton);
  wrapper.appendChild(dropdown);

  // Create flex container
  const flexContainer = document.createElement("div");
  flexContainer.className = "flex items-center";
  flexContainer.appendChild(mindscapeInput);
  flexContainer.appendChild(wrapper);
  container.appendChild(flexContainer);

  selectButton.addEventListener("click", () => {
    dropdown.classList.toggle("hidden");
  });
}

function createWeaponSelect() {
  const container = document.getElementById("weaponSelectContainer");
  const refineInput = document.createElement("input");
  refineInput.type = "number";
  refineInput.min = "1";
  refineInput.max = "5";
  refineInput.value = weapon_refine_level || 5;
  refineInput.className =
    "w-12 h-8 p-1 text-center border border-gray-600 rounded bg-gray-700 text-gray-100 text-xs mr-2";
  refineInput.title = "Refine";

  refineInput.addEventListener("input", (e) => {
    let value = parseInt(e.target.value);
    if (isNaN(value) || value < 1) value = 1;
    if (value > 5) value = 5;
    e.target.value = value;
    weapon_refine_level = value;
    if (selectedWeapon) selectedWeapon.refine_level = weapon_refine_level;
    updateStats();
  });

  const wrapper = document.createElement("div");
  wrapper.className = "relative flex-1";
  const selectButton = document.createElement("div");
  selectButton.className =
    "w-full p-2 border border-gray-600 rounded-md bg-gray-700 text-gray-100 flex items-center cursor-pointer";
  selectButton.innerHTML = `<span>Select Weapon</span>`;
  const dropdown = document.createElement("div");
  dropdown.className =
    "absolute z-10 w-full bg-gray-700 border border-gray-600 rounded-md mt-1 max-h-60 overflow-y-auto hidden";
  const fragment = document.createDocumentFragment();
  const autoWeaponToggle = document.getElementById("autoWeaponToggle");
  Object.entries(weaponIcons).forEach(([id, icon]) => {
    const sign = weapon_avatar_id[id]
      ? " (" + avatarNames[weapon_avatar_id[id]] + ")"
      : "";
    const name = WEAPON_NAME[id] || id;
    const option = document.createElement("div");
    option.className =
      "p-2 hover:bg-gray-600 cursor-pointer flex items-center text-gray-100";
    option.innerHTML = `<img src="${icon}" class="w-5 h-5 mr-2" loading="lazy" alt=""><span class="text-xs">${name}</span><span class="text-green-400 text-xs ml-auto">${sign}</span>`;
    option.dataset.value = id;
    option.dataset.icon = icon;
    option.dataset.textContent = name;
    fragment.appendChild(option);
  });
  dropdown.appendChild(fragment);
  wrapper.appendChild(selectButton);
  wrapper.appendChild(dropdown);
  const flexContainer = document.createElement("div");
  flexContainer.className = "flex items-center";
  flexContainer.appendChild(refineInput);
  flexContainer.appendChild(wrapper);
  container.appendChild(flexContainer);

  selectButton.addEventListener("click", () => {
    if (autoWeaponToggle && autoWeaponToggle.checked && selectedWeapon) return;
    dropdown.classList.toggle("hidden");
  });

  dropdown.addEventListener("click", (e) => {
    const option = e.target.closest("div");
    if (option && option.dataset.value) {
      selectedWeapon = {
        id: parseInt(option.dataset.value, 10),
        lvl: 60,
        star: 5,
        refine_level: weapon_refine_level,
      };
      selectButton.innerHTML = `<img src="${option.dataset.icon}" class="w-5 h-5 mr-2" alt=""><span>${option.dataset.textContent}</span>`;
      dropdown.classList.add("hidden");
      updateStats();
      const weaponIcon = document.getElementById("weaponIcon");
      if (weaponIcon)
        weaponIcon.src = option.dataset.icon || "imgs/weapon/default.webp";
      document.dispatchEvent(
        new CustomEvent("weaponChange", {
          detail: { id: option.dataset.value },
        }),
      );
    }
  });

  autoWeaponToggle.addEventListener("change", () => {
    if (
      autoWeaponToggle.checked &&
      selectedAvatar &&
      avatar_weapon_id[selectedAvatar.id]
    ) {
      const weaponId = avatar_weapon_id[selectedAvatar.id];
      const weaponIcon = weaponIcons[weaponId];
      const weaponName = WEAPON_NAME[weaponId] || weaponId;
      selectedWeapon = {
        id: parseInt(weaponId, 10),
        lvl: 60,
        star: 5,
        refine_level: weapon_refine_level || 5,
      };
      selectButton.innerHTML = `<img src="${weaponIcon}" class="w-5 h-5 mr-2" alt=""><span>${weaponName}</span>`;
      dropdown.classList.add("hidden");
      updateStats();
      const weaponIconElement = document.getElementById("weaponIcon");
      if (weaponIconElement)
        weaponIconElement.src = weaponIcon || "imgs/weapon/default.webp";
      document.dispatchEvent(
        new CustomEvent("weaponChange", { detail: { id: weaponId } }),
      );
    }
  });

  document.addEventListener("click", (e) => {
    if (!wrapper.contains(e.target)) {
      dropdown.classList.add("hidden");
    }
  });
}

function createDiscSelect(discIndex) {
  const customSelect = document.createElement("div");
  customSelect.className = "relative";
  const selectButton = document.createElement("button");
  selectButton.className =
    "w-full p-2 text-left bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400 flex items-center justify-between text-gray-100 hover:bg-gray-600 transition-colors";
  selectButton.innerHTML =
    '<span class="flex items-center"><span>Select Disc</span></span><svg class="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 9l-7 7-7-7"></path></svg>';

  const dropdown = document.createElement("div");
  dropdown.className =
    "absolute z-10 w-full bg-gray-700 border border-gray-600 rounded-md mt-1 max-h-60 overflow-y-auto hidden shadow-xl";

  const infoSection = document.createElement("div");
  infoSection.id = `discInfoSection${discIndex}`;
  infoSection.className =
    "hidden flex items-start gap-4 p-4 mt-2 bg-gray-800 rounded-md border border-gray-600";
  infoSection.style.display = "none";

  const fragment = document.createDocumentFragment();
  const placeholderOption = document.createElement("div");
  placeholderOption.className =
    "p-2 hover:bg-gray-600 cursor-pointer flex items-center text-gray-100";
  placeholderOption.innerHTML = "<span>Select Disc</span>";
  placeholderOption.dataset.value = "";
  fragment.appendChild(placeholderOption);

  Object.entries(dicsSet).forEach(([disc, id]) => {
    const option = document.createElement("div");
    option.className =
      "p-2 hover:bg-gray-600 cursor-pointer flex items-center text-gray-100";
    option.innerHTML = `<img src="${discIcons[disc]}" class="w-5 h-5 mr-2" loading="lazy" alt=""><span>${disc}</span>`;
    option.dataset.value = disc;
    option.dataset.id = id;
    option.dataset.icon = discIcons[disc];
    fragment.appendChild(option);
  });

  dropdown.appendChild(fragment);
  customSelect.appendChild(selectButton);
  customSelect.appendChild(dropdown);
  customSelect.appendChild(infoSection);

  const discSelectContainer = document.getElementById(`discSelect${discIndex}`);
  if (discSelectContainer) discSelectContainer.appendChild(customSelect);

  let isOpen = false;
  document.addEventListener("click", (e) => {
    if (
      e.target.closest(`#discSelect${discIndex} .relative`) === customSelect
    ) {
      if (e.target.closest("button") === selectButton) {
        e.stopPropagation();
        isOpen = !isOpen;
        dropdown.classList.toggle("hidden", !isOpen);
      } else if (e.target.closest("[data-value]")) {
        const option = e.target.closest("[data-value]");
        handleSelection(option, selectButton, infoSection, discIndex);
        isOpen = false;
        dropdown.classList.add("hidden");
      }
    } else if (isOpen) {
      isOpen = false;
      dropdown.classList.add("hidden");
    }
  });

  createSubPropertyRows(discIndex);
  updateMainPropertyOptions(discIndex);
  updateSubPropertyOptions(discIndex);

  const mainPropertySelect = document.getElementById(
    `mainPropertySelect${discIndex}`,
  );
  if (mainPropertySelect) {
    mainPropertySelect.addEventListener("change", (e) => {
      discs[discIndex].main_property = e.target.value;
      updateSubPropertyOptions(discIndex);
      updateDiscData(discIndex);
      validateForm(discIndex);
      updateStats();
    });
  }

  for (let i = 0; i < 4; i++) {
    const subPropElement = document.getElementById(`subProp${discIndex}-${i}`);
    if (subPropElement) {
      subPropElement.addEventListener("change", () => {
        updateSubPropertyOptions(discIndex);
        updateDiscData(discIndex);
        validateForm(discIndex);
        updateStats();
      });
    }
  }
}

function handleSelection(option, selectButton, infoSection, discIndex) {
  const value = option.dataset.value;
  const id = option.dataset.id;

  discs[discIndex].disc_name = value;

  if (!value) {
    selectButton.innerHTML = `
              <span class="flex items-center"><span>Select Disc</span></span>
              <svg class="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M19 9l-7 7-7-7"></path>
              </svg>
          `;
    infoSection.style.display = "none";
    discs[discIndex].main_property = "";
    discs[discIndex].sub_properties = [];
    updateMainPropertyOptions(discIndex);
    updateDiscData(discIndex);
    validateForm(discIndex);
    updateStats();
    return;
  }

  const icon = option.dataset.icon;
  const text = option.querySelector("span").textContent;

  selectButton.innerHTML = `
          <span class="flex items-center">
              <img src="${icon}" class="w-5 h-5 mr-2" alt="">
              <span>${text}</span>
          </span>
          <svg class="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M19 9l-7 7-7-7"></path>
          </svg>
      `;
  const infoText =
    discInfo[id] || `Information not available for ${text} (ID: ${id}).`;
  infoSection.style.display = "flex";
  infoSection.innerHTML = `
          <img src="${icon}" alt="${text}" class="w-16 h-16 rounded-md">
          <div class="flex-1">
              <p class="text-sm text-gray-400">ID: ${id}</p>
              <pre class="whitespace-pre-wrap text-sm text-gray-300">${infoText}</pre>
          </div>
      `;

  selectButton.dispatchEvent(
    new CustomEvent("change", { detail: { value, text }, bubbles: true }),
  );
  updateMainPropertyOptions(discIndex);
  updateDiscData(discIndex);
  validateForm(discIndex);
  updateStats();
}

function updateMainPropertyOptions(discIndex) {
  const slot = discs[discIndex].slot + 1;
  const mainSelect = document.getElementById(`mainPropertySelect${discIndex}`);

  mainSelect.innerHTML = "";
  mainSelect.disabled = false;
  mainSelect.classList.remove("bg-gray-800", "text-gray-500");

  if (slot === 1) {
    mainSelect.innerHTML = `<option value="HP">HP</option>`;
    mainSelect.disabled = true;
    mainSelect.classList.add("bg-gray-800", "text-gray-500");
    discs[discIndex].main_property = "HP";
  } else if (slot === 2) {
    mainSelect.innerHTML = `<option value="ATK">ATK</option>`;
    mainSelect.disabled = true;
    mainSelect.classList.add("bg-gray-800", "text-gray-500");
    discs[discIndex].main_property = "ATK";
  } else if (slot === 3) {
    mainSelect.innerHTML = `<option value="DEF">DEF</option>`;
    mainSelect.disabled = true;
    mainSelect.classList.add("bg-gray-800", "text-gray-500");
    discs[discIndex].main_property = "DEF";
  } else {
    mainSelect.innerHTML = '<option value="">Select Main Property</option>';
    Object.entries(dicsPropertyTypeId).forEach(([prop, propId]) => {
      const [propSlot, mainBase] = dicsPropertyType[propId];
      if (mainBase === 0) return;
      if (propSlot === slot || (propSlot === 7 && slot >= 4 && slot <= 6)) {
        const option = document.createElement("option");
        option.value = prop;
        option.textContent = prop;
        mainSelect.appendChild(option);
      }
    });
    // Clear main property for slots 4-6 if no disc is selected
    if (!discs[discIndex].disc_name) {
      discs[discIndex].main_property = "";
    }
  }
  updateSubPropertyOptions(discIndex);
}

function updateSubPropertyOptions(discIndex) {
  const mainProp = discs[discIndex].main_property || null;
  const subSelects = Array.from({ length: 4 }, (_, i) =>
    document.getElementById(`subProp${discIndex}-${i}`),
  );

  subSelects.forEach((subSelect, i) => {
    const currentValue = subSelect.value;
    const chosenProps = subSelects
      .filter((_, index) => index !== i)
      .map((sel) => sel.value)
      .filter(Boolean);
    subSelect.innerHTML = '<option value="">Select Property</option>';
    const fragment = document.createDocumentFragment();

    Object.entries(dicsPropertyTypeId).forEach(([prop, propId]) => {
      const [, , subBase] = dicsPropertyType[propId];
      if (
        subBase === 0 ||
        (mainProp && prop === mainProp) ||
        chosenProps.includes(prop)
      )
        return;
      const opt = document.createElement("option");
      opt.value = prop;
      opt.textContent = prop;
      fragment.appendChild(opt);
    });

    subSelect.appendChild(fragment);
    if (
      currentValue &&
      [...subSelect.options].some((o) => o.value === currentValue)
    ) {
      subSelect.value = currentValue;
    }
  });
}

function createSubPropertyRows(discIndex) {
  const container = document.getElementById(
    `subPropertiesContainer${discIndex}`,
  );
  if (!container) {
    console.error(`Sub property container ${discIndex} not found`);
    return;
  }

  container.innerHTML = "";
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < 4; i++) {
    const row = document.createElement("div");
    row.className = "flex gap-2 mb-2";

    const propSelect = document.createElement("select");
    propSelect.className =
      "flex-1 p-2 border border-gray-600 rounded-md focus:ring-2 focus:ring-blue-400 bg-gray-700 text-gray-100";
    propSelect.id = `subProp${discIndex}-${i}`;
    propSelect.innerHTML = '<option value="">Select Property</option>';

    const levelContainer = document.createElement("div");
    levelContainer.className = "flex items-center gap-1";

    const levelDisplay = document.createElement("span");
    levelDisplay.id = `subLevel${discIndex}-${i}`;
    levelDisplay.textContent = "1";
    levelDisplay.className =
      "w-8 text-center p-2 border border-gray-600 rounded-md bg-gray-700 text-gray-100";

    const minusButton = document.createElement("button");
    minusButton.textContent = "-";
    minusButton.className =
      "w-8 p-1 bg-gray-600 text-gray-100 rounded-md hover:bg-gray-500 transition-colors";
    minusButton.addEventListener("click", () => adjustLevel(discIndex, i, -1));

    const plusButton = document.createElement("button");
    plusButton.textContent = "+";
    plusButton.className =
      "w-8 p-1 bg-gray-600 text-gray-100 rounded-md hover:bg-gray-500 transition-colors";
    plusButton.addEventListener("click", () => adjustLevel(discIndex, i, 1));

    levelContainer.append(minusButton, levelDisplay, plusButton);
    row.append(propSelect, levelContainer);
    fragment.appendChild(row);
  }

  container.appendChild(fragment);
  requestAnimationFrame(() => {
    updateSubPropertyOptions(discIndex);
    updateTotalLevel(discIndex);
  });
}

function adjustLevel(discIndex, subIndex, change) {
  const levelDisplay = document.getElementById(
    `subLevel${discIndex}-${subIndex}`,
  );
  let currentLevel = parseInt(levelDisplay.textContent);
  let currentTotal = 0;
  const levels = [];
  for (let i = 0; i < 4; i++) {
    const level = parseInt(
      document.getElementById(`subLevel${discIndex}-${i}`).textContent,
    );
    levels.push(level);
    currentTotal += level;
  }

  if (currentTotal === 9 && change === 1) {
    if (currentLevel === 6) return;
    let maxLevel = 0;
    let maxIndex = -1;
    for (let i = 0; i < 4; i++) {
      if (i !== subIndex && levels[i] > maxLevel && levels[i] > 1) {
        maxLevel = levels[i];
        maxIndex = i;
      }
    }
    if (maxIndex !== -1) {
      const maxLevelDisplay = document.getElementById(
        `subLevel${discIndex}-${maxIndex}`,
      );
      maxLevelDisplay.textContent = maxLevel - 1;
      levelDisplay.textContent = Math.min(6, currentLevel + 1);
      updateTotalLevel(discIndex);
      updateDiscData(discIndex);
      updateStats();
      return;
    }
    return;
  }

  const newLevel = Math.max(1, Math.min(6, currentLevel + change));
  const newTotal = currentTotal - currentLevel + newLevel;
  if (newTotal <= 9) {
    levelDisplay.textContent = newLevel;
    updateTotalLevel(discIndex);
    updateDiscData(discIndex);
    updateStats();
  }
}

function updateTotalLevel(discIndex) {
  let total = 0;
  for (let i = 0; i < 4; i++) {
    const levelEl = document.getElementById(`subLevel${discIndex}-${i}`);
    if (levelEl) total += parseInt(levelEl.textContent);
  }
  const totalLevelEl = document.getElementById(`totalLevel${discIndex}`);
  totalLevelEl.textContent = total;
  if (total === 9) totalLevelEl.textContent += " (MAX)";
  validateForm(discIndex);
}

function updateDiscData(discIndex) {
  // Update main property
  const mainPropertySelect = document.getElementById(
    `mainPropertySelect${discIndex}`,
  );
  if (mainPropertySelect) {
    discs[discIndex].main_property = mainPropertySelect.value;
  }

  // Update sub properties
  discs[discIndex].sub_properties = Array.from({ length: 4 }, (_, i) => {
    const subProp = document.getElementById(`subProp${discIndex}-${i}`).value;
    const level =
      parseInt(
        document.getElementById(`subLevel${discIndex}-${i}`).textContent,
      ) || 1;
    return subProp ? [subProp, level] : null;
  }).filter(Boolean);
}
