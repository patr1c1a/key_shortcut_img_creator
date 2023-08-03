const appState = {
  shortcut: ["Ctrl", "Shift", "P"],
  mode: "auto",
  theme: "light",
  font: "Manrope",
  platform: "windows",
  showPlus: true,
  keycapStyle: "soft",
};

const modeButtons = document.querySelectorAll("[data-mode-button]");
const autoEntry = document.querySelector("[data-auto-entry]");
const manualEntry = document.querySelector("[data-manual-entry]");
const manualInput = document.querySelector("#manual-shortcut");
const previewLabel = document.querySelector("[data-preview-label]");
const shortcutPreview = document.querySelector("[data-shortcut-preview]");
const shortcutCard = document.querySelector("[data-shortcut-card]");
const themeSelect = document.querySelector("[data-theme-select]");
const fontSelect = document.querySelector("[data-font-select]");
const platformSelect = document.querySelector("[data-platform-select]");
const showPlusToggle = document.querySelector("[data-show-plus-toggle]");
const modifierKeys = {
  Ctrl: true,
  Shift: true,
  Alt: true,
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
  var modifierCount = 0;
  var hasRegularKey = false;
  var i;

  for (i = 0; i < currentKeys.length; i += 1) {
    if (isModifierKey(currentKeys[i])) {
      modifierCount += 1;
    } else {
      hasRegularKey = true;
    }
  }

  if (isModifierKey(nextKey)) {
    if (hasRegularKey || modifierCount >= 2) {
      return [nextKey];
    }

    if (currentKeys.indexOf(nextKey) !== -1) {
      return [nextKey];
    }

    currentKeys.push(nextKey);
    return currentKeys;
  }

  if (hasRegularKey) {
    currentKeys = currentKeys.filter(isModifierKey);
  }

  return currentKeys.concat(nextKey);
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
  shortcutPreview.replaceChildren();

  if (appState.shortcut.length === 0) {
    const emptyState = document.createElement("span");
    emptyState.className = "empty-preview";
    emptyState.textContent = appState.mode === "manual"
      ? "Type a shortcut to preview it."
      : "Press keys to build a shortcut.";
    shortcutPreview.append(emptyState);
    return;
  }

  appState.shortcut.forEach((key, index) => {
    var displayKey = getDisplayKey(key);

    if (index > 0 && appState.showPlus) {
      const separator = document.createElement("span");
      separator.className = "separator";
      separator.textContent = "+";
      shortcutPreview.append(separator);
    }

    const keycap = document.createElement("span");
    keycap.className = `keycap${displayKey.length > 1 ? " keycap-wide" : ""}`;
    keycap.textContent = displayKey;
    shortcutPreview.append(keycap);
  });
}

function renderTheme() {
  shortcutCard.setAttribute("data-theme", appState.theme);
  themeSelect.value = appState.theme;
}

function renderFont() {
  shortcutPreview.style.fontFamily = '"' + appState.font + '", sans-serif';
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

  event.preventDefault();
  appState.shortcut = buildAutoShortcut(normalizedKey);
  renderShortcut();
});

renderTheme();
renderFont();
renderPlatform();
renderShowPlus();
renderMode();

