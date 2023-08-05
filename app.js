const appState = {
  shortcut: ["Ctrl", "Shift", "P"],
  mode: "auto",
  theme: "light",
  font: "Manrope",
  platform: "windows",
  imageSize: 100,
  showPlus: true,
  keycapStyle: "soft",
};

const modeButtons = document.querySelectorAll("[data-mode-button]");
const autoEntry = document.querySelector("[data-auto-entry]");
const manualEntry = document.querySelector("[data-manual-entry]");
const manualInput = document.querySelector("#manual-shortcut");
const previewLabel = document.querySelector("[data-preview-label]");
const shortcutPreview = document.querySelector("[data-shortcut-preview]");
const shortcutPreviewContent = document.querySelector("[data-shortcut-preview-content]");
const shortcutCard = document.querySelector("[data-shortcut-card]");
const themeSelect = document.querySelector("[data-theme-select]");
const fontSelect = document.querySelector("[data-font-select]");
const platformSelect = document.querySelector("[data-platform-select]");
const keycapStyleSelect = document.querySelector("[data-keycap-style-select]");
const sizeSlider = document.querySelector("[data-size-slider]");
const sizeOutput = document.querySelector("[data-size-output]");
const showPlusToggle = document.querySelector("[data-show-plus-toggle]");
const modifierKeys = {
  Ctrl: true,
  Shift: true,
  Alt: true,
  AltGr: true,
  Win: true,
  Meta: true,
  Cmd: true,
  Command: true,
  Option: true,
};

function normalizeDeadKey(code) {
  const deadKeyMap = {
    Backquote: "`",
    BracketLeft: "^",
    BracketRight: "~",
    Quote: "'",
  };

  return deadKeyMap[code] || "Accent";
}

function normalizeKey(event) {
  var key = event.key;
  const keyMap = {
    Control: "Ctrl",
    Meta: "Win",
    Alt: "Alt",
    AltGraph: "AltGr",
    Shift: "Shift",
    Backspace: "Backspace",
    Delete: "Delete",
    Escape: "Esc",
    " ": "Space",
    ArrowUp: "Up",
    ArrowDown: "Down",
    ArrowLeft: "Left",
    ArrowRight: "Right",
  };

  if (keyMap[key]) {
    return keyMap[key];
  }

  if (key === "Dead") {
    return normalizeDeadKey(event.code);
  }

  if (key.length === 1) {
    return key.toUpperCase();
  }

  return key;
}

function parseManualShortcut(value) {
  return value
    .split("+")
    .map((part) => part.trim())
    .filter(Boolean);
}

function isModifierKey(key) {
  return !!modifierKeys[key];
}

function buildAutoShortcut(nextKey) {
  var currentKeys = appState.shortcut.slice();
  var hasRegularKey = false;
  var firstKeyIsModifier = false;
  var i;

  for (i = 0; i < currentKeys.length; i += 1) {
    if (!isModifierKey(currentKeys[i])) {
      hasRegularKey = true;
    }
  }

  firstKeyIsModifier = currentKeys.length > 0 && isModifierKey(currentKeys[0]);

  if (isModifierKey(nextKey)) {
    if (nextKey === "AltGr") {
      currentKeys = currentKeys.filter(function (key) {
        return key !== "Ctrl" && key !== "Alt" && key !== "AltGr";
      });

      if (currentKeys.length >= 2 || hasRegularKey) {
        currentKeys = currentKeys.filter(isModifierKey).slice(0, 1);
      }

      currentKeys.push("AltGr");
      return currentKeys;
    }

    if (currentKeys.length === 1 && !firstKeyIsModifier) {
      currentKeys.push(nextKey);
      return currentKeys;
    }

    if (hasRegularKey || currentKeys.length >= 2) {
      return [nextKey];
    }

    if (currentKeys.indexOf(nextKey) !== -1) {
      return [nextKey];
    }

    currentKeys.push(nextKey);
    return currentKeys;
  }

  if (!hasActiveModifiers(currentKeyboardEvent) && hasRegularKey && currentKeys.length > 1) {
    return [nextKey];
  }

  if (!isModifierKey(currentKeys[0]) && currentKeys[0] === nextKey) {
    return [nextKey];
  }

  if (currentKeys.length >= 3) {
    return [nextKey];
  }

  return currentKeys.concat(nextKey);
}

var currentKeyboardEvent = null;

function hasActiveModifiers(event) {
  if (!event) {
    return false;
  }

  if (typeof event.getModifierState === "function" && event.getModifierState("AltGraph")) {
    return true;
  }

  return !!(event.ctrlKey || event.altKey || event.shiftKey || event.metaKey);
}

function getDisplayKey(key) {
  var windowsLabels = {
    Control: "Ctrl",
    Ctrl: "Ctrl",
    Alt: "Alt",
    Option: "Alt",
    Shift: "Shift",
    Win: "Win",
    Meta: "Win",
    Cmd: "Win",
    Command: "Win"
  };
  var macLabels = {
    Control: "Control",
    Ctrl: "Control",
    Alt: "Option",
    Option: "Option",
    Shift: "Shift",
    Win: "Command",
    Meta: "Command",
    Cmd: "Command",
    Command: "Command"
  };
  var macSymbolLabels = {
    Control: "\u2303",
    Ctrl: "\u2303",
    Alt: "\u2325",
    Option: "\u2325",
    Shift: "\u21E7",
    Win: "\u2318",
    Meta: "\u2318",
    Cmd: "\u2318",
    Command: "\u2318",
    Backspace: "\u232B",
    Delete: "\u2326",
    Enter: "\u21A9",
    Escape: "\u238B",
    Up: "\u2191",
    Down: "\u2193",
    Left: "\u2190",
    Right: "\u2192"
  };

  if (appState.mode !== "auto") {
    return key;
  }

  if (appState.platform === "mac-symbols" && macSymbolLabels[key]) {
    return macSymbolLabels[key];
  }

  if (appState.platform === "mac" && macLabels[key]) {
    return macLabels[key];
  }

  if (appState.platform === "windows" && windowsLabels[key]) {
    return windowsLabels[key];
  }

  return key;
}
function renderShortcut() {
  shortcutPreviewContent.replaceChildren();

  if (appState.shortcut.length === 0) {
    const emptyState = document.createElement("span");
    emptyState.className = "empty-preview";
    emptyState.textContent = appState.mode === "manual"
      ? "Type a shortcut to preview it."
      : "Press keys to build a shortcut.";
    shortcutPreviewContent.append(emptyState);
    renderSize();
    return;
  }

  appState.shortcut.forEach((key, index) => {
    var displayKey = getDisplayKey(key);

    if (index > 0 && appState.showPlus) {
      const separator = document.createElement("span");
      separator.className = "separator";
      separator.textContent = "+";
      shortcutPreviewContent.append(separator);
    }

    const keycap = document.createElement("span");
    keycap.className = `keycap${displayKey.length > 1 ? " keycap-wide" : ""}`;
    keycap.textContent = displayKey;
    shortcutPreviewContent.append(keycap);
  });

  renderSize();
}

function renderTheme() {
  shortcutCard.setAttribute("data-theme", appState.theme);
  themeSelect.value = appState.theme;
}

function renderKeycapStyle() {
  shortcutCard.setAttribute("data-cap-style", appState.keycapStyle);
  keycapStyleSelect.value = appState.keycapStyle;
}

function renderFont() {
  shortcutPreviewContent.style.fontFamily = '"' + appState.font + '", sans-serif';
  fontSelect.value = appState.font;
}

function renderPlatform() {
  platformSelect.value = appState.platform;
  renderShortcut();
}

function renderShowPlus() {
  showPlusToggle.checked = appState.showPlus;
  renderShortcut();
}

function renderSize() {
  if (!sizeSlider || !sizeOutput) {
    return;
  }

  var desiredScale = appState.imageSize / 100;
  var appliedScale = desiredScale;
  var containerWidth;
  var naturalWidth;

  sizeSlider.value = String(appState.imageSize);
  sizeOutput.value = appState.imageSize + "%";
  sizeOutput.textContent = appState.imageSize + "%";

  shortcutPreviewContent.style.transform = "scale(1)";

  containerWidth = shortcutPreview.clientWidth;
  naturalWidth = shortcutPreviewContent.scrollWidth;

  if (containerWidth > 0 && naturalWidth > 0) {
    appliedScale = Math.min(desiredScale, containerWidth / naturalWidth);
  }

  shortcutPreviewContent.style.transform = "scale(" + appliedScale + ")";
}

function renderMode() {
  modeButtons.forEach((button) => {
    const isActive = button.dataset.modeButton === appState.mode;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  const isManual = appState.mode === "manual";
  autoEntry.classList.toggle("is-hidden", isManual);
  manualEntry.classList.toggle("is-hidden", !isManual);
  manualInput.disabled = !isManual;
  previewLabel.textContent = isManual ? "Preview (Manual)" : "Preview (Auto Detect)";

  if (isManual) {
    appState.shortcut = parseManualShortcut(manualInput.value);
  } else if (appState.shortcut.length === 0) {
    appState.shortcut = ["Ctrl", "Shift", "P"];
  }

  renderShortcut();
}

modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    appState.mode = button.dataset.modeButton;
    renderMode();
  });
});

manualInput.addEventListener("input", (event) => {
  if (appState.mode !== "manual") {
    return;
  }

  appState.shortcut = parseManualShortcut(event.target.value);
  renderShortcut();
});

themeSelect.addEventListener("change", function (event) {
  appState.theme = event.target.value;
  renderTheme();
});

fontSelect.addEventListener("change", function (event) {
  appState.font = event.target.value;
  renderFont();
});

platformSelect.addEventListener("change", function (event) {
  appState.platform = event.target.value;
  renderPlatform();
});

keycapStyleSelect.addEventListener("change", function (event) {
  appState.keycapStyle = event.target.value;
  renderKeycapStyle();
});

sizeSlider.addEventListener("input", function (event) {
  appState.imageSize = Number(event.target.value);
  renderSize();
});

showPlusToggle.addEventListener("change", function (event) {
  appState.showPlus = event.target.checked;
  renderShowPlus();
});

document.addEventListener("keydown", (event) => {
  if (appState.mode !== "auto") {
    return;
  }

  if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) {
    return;
  }

  if (event.key === "Escape") {
    appState.shortcut = [];
    renderShortcut();
    return;
  }

  const normalizedKey = normalizeKey(event);

  if (!normalizedKey) {
    return;
  }

  if (event.repeat) {
    event.preventDefault();
    return;
  }

  event.preventDefault();
  currentKeyboardEvent = event;
  appState.shortcut = buildAutoShortcut(normalizedKey);
  currentKeyboardEvent = null;
  renderShortcut();
});

renderTheme();
renderKeycapStyle();
renderFont();
renderPlatform();
renderSize();
renderShowPlus();
renderMode();

