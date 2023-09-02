(function () {
"use strict";

const DEFAULT_LANGUAGE = "en";
const supportedLanguages = [
  { code: "en", labelKey: "languageEnglish" },
  { code: "es", labelKey: "languageSpanish" },
  { code: "it", labelKey: "languageItalian" },
  { code: "ca", labelKey: "languageCatalan" },
  { code: "pt", labelKey: "languagePortuguese" },
];
const loadedLanguages = {};

const appState = {
  shortcut: ["Ctrl", "Shift", "P"],
  mode: "auto",
  theme: "light",
  font: "Manrope",
  platform: "windows",
  imageSize: 100,
  showPlus: true,
  plusColor: 50,
  keycapStyle: "soft",
  language: getInitialLanguage(),
};

const languageSelect = document.querySelector("[data-language-select]");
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
const plusColorField = document.querySelector("[data-plus-color-field]");
const plusColorSlider = document.querySelector("[data-plus-color-slider]");
const exportButton = document.querySelector("[data-export-button]");
const PREVIEW_LABEL_FONT_FAMILY = "Manrope, sans-serif";
const PREVIEW_LABEL_FONT_WEIGHT = "500";
const KEYCAP_FONT_WEIGHT = "700";
const EXPORT_CONFIG = {
  KEY_FONT_SIZE_BASE: 42,
  SEPARATOR_FONT_SIZE_BASE: 40,
  KEY_PADDING_X: 24,
  KEY_PADDING_Y: 18,
  ITEM_GAP: 18,
  PADDING_X: 18,
  PADDING_TOP: 22,
  PADDING_BOTTOM: 16,
  KEY_MIN_WIDTH: 53,
  ROW_HEIGHT_MULTIPLIER: 1.12,
  CORNER_RADIUS_RATIO: 0.32,
  OUTLINE_WIDTH: 2,
  SOFT_SHADOW_BLUR: 10,
  SOFT_SHADOW_OFFSET_Y: 8,
  SOFT_TOP_HIGHLIGHT_INSET_X: 6,
  SOFT_TOP_HIGHLIGHT_OFFSET_Y: 2,
  SOFT_BOTTOM_INSET_INSET_X: 6,
  SOFT_BOTTOM_INSET_OFFSET_Y: 3,
  SOFT_DARK_BOTTOM_GRADIENT_HEIGHT: 14,
  EXPORT_SCALE_FACTOR: 0.5,
  SUPERSAMPLE_SCALE: 4,
};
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

function normalizeLanguage(language) {
  const languageCode = String(language || "").toLowerCase().split("-")[0];
  let i;

  for (i = 0; i < supportedLanguages.length; i += 1) {
    if (supportedLanguages[i].code === languageCode) {
      return languageCode;
    }
  }

  return DEFAULT_LANGUAGE;
}

function getInitialLanguage() {
  const browserLanguages = navigator.languages && navigator.languages.length
    ? navigator.languages
    : [navigator.language || "en"];
  let i;

  for (i = 0; i < browserLanguages.length; i += 1) {
    if (normalizeLanguage(browserLanguages[i]) !== DEFAULT_LANGUAGE) {
      return normalizeLanguage(browserLanguages[i]);
    }
  }

  return DEFAULT_LANGUAGE;
}

function getTranslations(language) {
  return (window.shortcutTranslations && window.shortcutTranslations[language]) || {};
}

function loadLanguage(language) {
  const normalizedLanguage = normalizeLanguage(language);
  const existingTranslation = getTranslations(normalizedLanguage);

  if (loadedLanguages[normalizedLanguage] || Object.keys(existingTranslation).length > 0) {
    loadedLanguages[normalizedLanguage] = true;
    return Promise.resolve();
  }

  return new Promise(function (resolve) {
    const script = document.createElement("script");

    script.src = "locales/" + normalizedLanguage + ".js";
    script.onload = function () {
      loadedLanguages[normalizedLanguage] = true;
      resolve();
    };
    script.onerror = function () {
      resolve();
    };
    document.head.appendChild(script);
  });
}

function loadLanguageSet(language) {
  return loadLanguage(DEFAULT_LANGUAGE).then(function () {
    if (language === DEFAULT_LANGUAGE) {
      return undefined;
    }

    return loadLanguage(language);
  });
}

function translate(key) {
  const activeTranslations = getTranslations(appState.language);
  const fallbackTranslations = getTranslations(DEFAULT_LANGUAGE);

  return activeTranslations[key] || fallbackTranslations[key] || "";
}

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
  const key = event.key;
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

function normalizeManualKey(part) {
  const trimmed = part.trim();
  const lowerPart = trimmed.toLowerCase();
  const manualKeyMap = {
    control: "Control",
    ctrl: "Ctrl",
    alt: "Alt",
    altgr: "AltGr",
    shift: "Shift",
    win: "Win",
    meta: "Meta",
    command: "Command",
    cmd: "Cmd",
    option: "Option",
    backspace: "Backspace",
    delete: "Delete",
    esc: "Esc",
    escape: "Escape",
    space: "Space",
    up: "Up",
    down: "Down",
    left: "Left",
    right: "Right",
    enter: "Enter"
  };

  if (manualKeyMap[lowerPart]) {
    return manualKeyMap[lowerPart];
  }

  if (trimmed.length === 1) {
    return trimmed.toUpperCase();
  }

  return trimmed;
}

function parseManualShortcut(value) {
  return value
    .split("+")
    .map(normalizeManualKey)
    .filter(Boolean);
}

function isModifierKey(key) {
  return !!modifierKeys[key];
}

function buildAutoShortcut(nextKey) {
  let currentKeys = appState.shortcut.slice();
  let hasRegularKey = false;
  let firstKeyIsModifier = false;
  let i;

  for (i = 0; i < currentKeys.length; i += 1) {
    if (!isModifierKey(currentKeys[i])) {
      hasRegularKey = true;
    }
  }

  firstKeyIsModifier = currentKeys.length > 0 && isModifierKey(currentKeys[0]);

  if (isModifierKey(nextKey)) {
    if (nextKey === "AltGr") {
      // AltGr often arrives with synthetic Ctrl/Alt noise, so normalize that away first.
      currentKeys = currentKeys.filter(function (key) {
        return key !== "Ctrl" && key !== "Alt" && key !== "AltGr";
      });

      // if a full combo already exists, keep at most the leading modifier before adding AltGr.
      if (currentKeys.length >= 2 || hasRegularKey) {
        currentKeys = currentKeys.filter(isModifierKey).slice(0, 1);
      }

      currentKeys.push("AltGr");
      return currentKeys;
    }

    if (currentKeys.length === 1 && !firstKeyIsModifier) {
      // allow combos that start with a regular key and then add one modifier.
      currentKeys.push(nextKey);
      return currentKeys;
    }

    if (hasRegularKey || currentKeys.length >= 2) {
      // once a combo is "full", a new modifier starts a fresh capture.
      return [nextKey];
    }

    if (currentKeys.indexOf(nextKey) !== -1) {
      return [nextKey];
    }

    currentKeys.push(nextKey);
    return currentKeys;
  }

  if (!hasActiveModifiers(currentKeyboardEvent) && hasRegularKey && currentKeys.length > 1) {
    // only reset if the combo started with a modifier key
    if (isModifierKey(currentKeys[0])) {
      return [nextKey];
    }
  }

  if (!isModifierKey(currentKeys[0]) && currentKeys[0] === nextKey) {
    return [nextKey];
  }

  if (currentKeys.length >= 3) {
    return [nextKey];
  }

  return currentKeys.concat(nextKey);
}

let currentKeyboardEvent = null;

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
  const windowsLabels = {
    Control: "Ctrl",
    Ctrl: "Ctrl",
    Alt: "Alt",
    AltGr: "AltGr",
    Option: "Alt",
    Shift: "Shift",
    Win: "Win",
    Meta: "Win",
    Cmd: "Win",
    Command: "Win",
    Backspace: "Backspace",
    Delete: "Delete",
    Enter: "Enter",
    Up: "Up",
    Down: "Down",
    Left: "Left",
    Right: "Right"
  };
  const macLabels = {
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
  const macSymbolLabels = {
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

function getPlusColor() {
  const channel = Math.round(255 - (appState.plusColor / 100) * 255);
  return "rgb(" + channel + ", " + channel + ", " + channel + ")";
}

function renderShortcut() {
  shortcutPreviewContent.replaceChildren();

  if (appState.shortcut.length === 0) {
    const emptyState = document.createElement("span");
    emptyState.className = "empty-preview";
    emptyState.textContent = appState.mode === "manual"
      ? translate("emptyManual")
      : translate("emptyAuto");
    shortcutPreviewContent.append(emptyState);
    renderSize();
    return;
  }

  appState.shortcut.forEach((key, index) => {
    const displayKey = getDisplayKey(key);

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

  renderSeparatorColor();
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
  plusColorField.classList.toggle("is-hidden", !appState.showPlus);
  renderShortcut();
}

function renderSeparatorColor() {
  if (!plusColorSlider) {
    return;
  }

  plusColorSlider.value = String(appState.plusColor);
  shortcutPreviewContent.style.setProperty("--separator-preview-color", getPlusColor());
}

function renderLanguage() {
  document.documentElement.lang = appState.language;
  document.title = translate("documentTitle");

  if (languageSelect) {
    renderLanguageOptions();
    languageSelect.value = appState.language;
  }

  document.querySelectorAll("[data-i18n]").forEach(function (element) {
    element.textContent = translate(element.dataset.i18n);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach(function (element) {
    element.setAttribute("placeholder", translate(element.dataset.i18nPlaceholder));
  });

  document.querySelectorAll("[data-i18n-aria-label]").forEach(function (element) {
    element.setAttribute("aria-label", translate(element.dataset.i18nAriaLabel));
  });

  document.querySelectorAll("[data-i18n-content]").forEach(function (element) {
    element.setAttribute("content", translate(element.dataset.i18nContent));
  });
}

function renderLanguageOptions() {
  const selectedLanguage = languageSelect.value || appState.language;

  languageSelect.replaceChildren();
  supportedLanguages.forEach(function (language) {
    const option = document.createElement("option");

    option.value = language.code;
    option.textContent = translate(language.labelKey);
    languageSelect.append(option);
  });
  languageSelect.value = selectedLanguage;
}

function renderPreviewLabel() {
  previewLabel.textContent = appState.mode === "manual"
    ? translate("previewManual")
    : translate("previewAuto");
}

function renderSize() {
  if (!sizeSlider || !sizeOutput) {
    return;
  }

  const desiredScale = appState.imageSize / 100;
  let appliedScale = desiredScale;
  let containerWidth;
  let naturalWidth;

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

function getExportScale() {
  const desiredScale = (appState.imageSize / 100) * EXPORT_CONFIG.EXPORT_SCALE_FACTOR;
  const containerWidth = shortcutPreview.clientWidth;
  const naturalWidth = shortcutPreviewContent.scrollWidth;

  if (containerWidth > 0 && naturalWidth > 0) {
    return Math.min(desiredScale, containerWidth / naturalWidth);
  }

  return desiredScale;
}

function getCanvasFont(size, isPreviewLabel) {
  const family = isPreviewLabel ? PREVIEW_LABEL_FONT_FAMILY : '"' + appState.font + '", sans-serif';
  const weight = isPreviewLabel ? PREVIEW_LABEL_FONT_WEIGHT : KEYCAP_FONT_WEIGHT;

  return weight + " " + size + "px " + family;
}

function drawRoundedRect(context, x, y, width, height, radius) {
  const actualRadius = Math.min(radius, width / 2, height / 2);

  context.beginPath();
  context.moveTo(x + actualRadius, y);
  context.lineTo(x + width - actualRadius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + actualRadius);
  context.lineTo(x + width, y + height - actualRadius);
  context.quadraticCurveTo(x + width, y + height, x + width - actualRadius, y + height);
  context.lineTo(x + actualRadius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - actualRadius);
  context.lineTo(x, y + actualRadius);
  context.quadraticCurveTo(x, y, x + actualRadius, y);
  context.closePath();
}

function getPreviewThemeTokens() {
  if (appState.theme === "dark") {
    return {
      labelColor: "#9eacc7",
      separatorColor: getPlusColor(),
      keycapText: "#f6f8fc",
      flatFill: "#3b3b3b",
      flatBorder: "#5f5f5f",
      outlineBorder: "rgba(96, 96, 96, 0.95)",
      outlineText: "#f6f8fc",
      softGradientTop: "#434343",
      softGradientMid1: "#434343",
      softGradientMid2: "#2f2f2f",
      softGradientBottom: "#2f2f2f",
      softBorder: "#575757",
      softBottomInset: "rgba(0, 0, 0, 0.55)",
      softHighlight: "rgba(255, 255, 255, 0.03)",
      softShadow: "rgba(0, 0, 0, 0.38)"
    };
  }

  return {
    labelColor: "#9eacc7",
    separatorColor: getPlusColor(),
    keycapText: "#172030",
    flatFill: "#f8fafc",
    flatBorder: "#d8e0ea",
    outlineBorder: "rgba(255, 255, 255, 0.72)",
    outlineText: "#f7f9fd",
    softGradientTop: "#ffffff",
    softGradientMid1: "#cfd6e0",
    softGradientMid2: "#c0c5cb",
    softGradientBottom: "#898f96",
    softBorder: "#c6d2e3",
    softBottomInset: "rgba(176, 189, 209, 0.38)",
    softHighlight: "rgba(255, 255, 255, 0.95)",
    softShadow: "rgba(0, 0, 0, 0.38)"
  };
}

function buildExportItems() {
  const items = [];
  let i;

  for (i = 0; i < appState.shortcut.length; i += 1) {
    items.push({
      type: "key",
      value: getDisplayKey(appState.shortcut[i])
    });

    if (appState.showPlus && i < appState.shortcut.length - 1) {
      items.push({
        type: "separator",
        value: "+"
      });
    }
  }

  return items;
}

function calculateExportDimensions(items, scale) {
  const keyFontSize = Math.round(EXPORT_CONFIG.KEY_FONT_SIZE_BASE * scale);
  const keyPaddingX = Math.round(EXPORT_CONFIG.KEY_PADDING_X * scale);
  const keyPaddingY = Math.round(EXPORT_CONFIG.KEY_PADDING_Y * scale);
  const itemGap = Math.round(EXPORT_CONFIG.ITEM_GAP * scale);
  const paddingX = Math.round(EXPORT_CONFIG.PADDING_X * scale);
  const paddingTop = Math.round(EXPORT_CONFIG.PADDING_TOP * scale);
  const paddingBottom = Math.round(EXPORT_CONFIG.PADDING_BOTTOM * scale);
  const rowHeight = Math.round((keyFontSize + keyPaddingY * 2) * EXPORT_CONFIG.ROW_HEIGHT_MULTIPLIER);
  const measureCanvas = document.createElement("canvas");
  const measureContext = measureCanvas.getContext("2d", { alpha: true });
  let contentWidth = 0;
  let i;
  let item;
  let metrics;

  measureContext.font = getCanvasFont(keyFontSize, false);

  for (i = 0; i < items.length; i += 1) {
    item = items[i];
    metrics = measureContext.measureText(item.value);

    if (item.type === "separator") {
      item.width = Math.ceil(metrics.width);
    } else {
      item.width = Math.max(
        Math.ceil(metrics.width) + keyPaddingX * 2,
        Math.round(EXPORT_CONFIG.KEY_MIN_WIDTH * scale)
      );
      item.height = rowHeight;
    }

    contentWidth += item.width;

    if (i < items.length - 1) {
      contentWidth += itemGap;
    }
  }

  return {
    keyFontSize: keyFontSize,
    separatorFontSize: Math.round(EXPORT_CONFIG.SEPARATOR_FONT_SIZE_BASE * scale),
    itemGap: itemGap,
    paddingX: paddingX,
    paddingTop: paddingTop,
    paddingBottom: paddingBottom,
    rowHeight: rowHeight,
    exportWidth: contentWidth + paddingX * 2,
    exportHeight: paddingTop + rowHeight + paddingBottom
  };
}

function createHighResCanvas(width, height, scale) {
  const canvas = document.createElement("canvas");
  const renderScale = scale || EXPORT_CONFIG.SUPERSAMPLE_SCALE;
  let context;

  canvas.width = width * renderScale;
  canvas.height = height * renderScale;
  context = canvas.getContext("2d", { alpha: true });
  context.setTransform(renderScale, 0, 0, renderScale, 0, 0);
  context.clearRect(0, 0, canvas.width, canvas.height);

  return {
    canvas: canvas,
    context: context,
    renderScale: renderScale
  };
}

function drawSeparator(context, item, x, y, tokens, scale, rowHeight) {
  let metrics;

  context.font = getCanvasFont(Math.round(EXPORT_CONFIG.SEPARATOR_FONT_SIZE_BASE * scale), false);
  context.fillStyle = tokens.separatorColor;
  context.textBaseline = "alphabetic";
  context.textAlign = "center";
  metrics = context.measureText(item.value);
  context.fillText(
    item.value,
    x + item.width / 2,
    y + rowHeight / 2 + ((metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2)
  );
}

function drawKeyCap(context, item, x, y, tokens, scale, style, renderScale, keyFontSize) {
  const cornerRadius = Math.round(item.height * EXPORT_CONFIG.CORNER_RADIUS_RATIO);
  const showSoftTopHighlight = appState.theme === "dark";
  const showSoftBottomInset = appState.theme !== "dark";
  let metrics;
  let gradient;
  let shadowBlurValue;
  let shadowOffsetYValue;
  let bottomGradient;

  if (style === "outline") {
    context.lineWidth = Math.max(
      EXPORT_CONFIG.OUTLINE_WIDTH,
      Math.round(EXPORT_CONFIG.OUTLINE_WIDTH * scale)
    );
    context.strokeStyle = tokens.outlineBorder;
    drawRoundedRect(context, x, y, item.width, item.height, cornerRadius);
    context.stroke();
  } else {
    gradient = context.createLinearGradient(x, y, x, y + item.height);

    if (style === "flat") {
      gradient.addColorStop(0, tokens.flatFill);
      gradient.addColorStop(1, tokens.flatFill);
      context.shadowColor = "transparent";
    } else {
      gradient.addColorStop(0, tokens.softGradientTop);
      gradient.addColorStop(0.48, tokens.softGradientMid1);
      gradient.addColorStop(0.74, tokens.softGradientMid2);
      gradient.addColorStop(1, tokens.softGradientBottom);
      shadowBlurValue = Math.round(EXPORT_CONFIG.SOFT_SHADOW_BLUR * scale * renderScale);
      shadowOffsetYValue = Math.round(EXPORT_CONFIG.SOFT_SHADOW_OFFSET_Y * scale * renderScale);
      context.shadowColor = tokens.softShadow;
      context.shadowBlur = shadowBlurValue;
      context.shadowOffsetY = shadowOffsetYValue;
    }

    context.fillStyle = gradient;
    drawRoundedRect(context, x, y, item.width, item.height, cornerRadius);
    context.fill();
    context.shadowColor = "transparent";
    context.shadowBlur = 0;
    context.shadowOffsetY = 0;

    context.lineWidth = 1;
    context.strokeStyle = style === "flat" ? tokens.flatBorder : tokens.softBorder;
    drawRoundedRect(context, x, y, item.width, item.height, cornerRadius);
    context.stroke();

    if (style === "soft") {
      if (showSoftTopHighlight) {
        context.strokeStyle = tokens.softHighlight;
        context.lineWidth = 1 / renderScale;
        context.beginPath();
        context.moveTo(
          x + Math.round(EXPORT_CONFIG.SOFT_TOP_HIGHLIGHT_INSET_X * scale),
          y + Math.round(EXPORT_CONFIG.SOFT_TOP_HIGHLIGHT_OFFSET_Y * scale)
        );
        context.lineTo(
          x + item.width - Math.round(EXPORT_CONFIG.SOFT_TOP_HIGHLIGHT_INSET_X * scale),
          y + Math.round(EXPORT_CONFIG.SOFT_TOP_HIGHLIGHT_OFFSET_Y * scale)
        );
        context.stroke();
      }
      context.save();
      drawRoundedRect(context, x, y, item.width, item.height, cornerRadius);
      context.clip();
      bottomGradient = context.createLinearGradient(
        x,
        y + item.height - Math.round(EXPORT_CONFIG.SOFT_DARK_BOTTOM_GRADIENT_HEIGHT * scale),
        x,
        y + item.height
      );
      bottomGradient.addColorStop(0, "rgba(0, 0, 0, 0)");
      bottomGradient.addColorStop(1, tokens.softBottomInset);
      context.fillStyle = bottomGradient;
      context.fillRect(
        x,
        y + item.height - Math.round(EXPORT_CONFIG.SOFT_DARK_BOTTOM_GRADIENT_HEIGHT * scale),
        item.width,
        Math.round(EXPORT_CONFIG.SOFT_DARK_BOTTOM_GRADIENT_HEIGHT * scale)
      );
      context.restore();
    }
  }

  context.font = getCanvasFont(keyFontSize, false);
  context.fillStyle = style === "outline" ? tokens.outlineText : tokens.keycapText;
  context.textBaseline = "alphabetic";
  context.textAlign = "center";
  metrics = context.measureText(item.value);
  context.fillText(
    item.value,
    x + item.width / 2,
    y + item.height / 2 + ((metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2)
  );
}

function exportShortcutImage() {
  const scale = getExportScale();
  const items = buildExportItems();
  const tokens = getPreviewThemeTokens();
  const dimensions = calculateExportDimensions(items, scale);
  const highRes = createHighResCanvas(
    dimensions.exportWidth,
    dimensions.exportHeight,
    EXPORT_CONFIG.SUPERSAMPLE_SCALE
  );
  const canvas = highRes.canvas;
  const context = highRes.context;
  const renderScale = highRes.renderScale;
  const outputCanvas = document.createElement("canvas");
  const outputContext = outputCanvas.getContext("2d", { alpha: true });
  let x;
  const y = dimensions.paddingTop;
  let i;
  let item;
  let dataUrl;
  let downloadLink;

  if (items.length === 0) {
    return;
  }

  x = dimensions.paddingX;

  for (i = 0; i < items.length; i += 1) {
    item = items[i];

    if (item.type === "separator") {
      drawSeparator(context, item, x, y, tokens, scale, dimensions.rowHeight);
      x += item.width + dimensions.itemGap;
      continue;
    }

    drawKeyCap(
      context,
      item,
      x,
      y,
      tokens,
      scale,
      appState.keycapStyle,
      renderScale,
      dimensions.keyFontSize
    );
    x += item.width + dimensions.itemGap;
  }

  outputCanvas.width = dimensions.exportWidth * 2;
  outputCanvas.height = dimensions.exportHeight * 2;
  outputContext.imageSmoothingEnabled = true;
  outputContext.imageSmoothingQuality = "high";
  outputContext.clearRect(0, 0, outputCanvas.width, outputCanvas.height);
  outputContext.drawImage(canvas, 0, 0, outputCanvas.width, outputCanvas.height);

  dataUrl = outputCanvas.toDataURL("image/png");
  downloadLink = document.createElement("a");
  downloadLink.href = dataUrl;
  downloadLink.download = "shortcut.png";
  downloadLink.click();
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
  renderPreviewLabel();

  if (isManual) {
    appState.shortcut = parseManualShortcut(manualInput.value);
  } else if (appState.shortcut.length === 0) {
    appState.shortcut = ["Ctrl", "Shift", "P"];
  }

  renderShortcut();
}

function setLanguage(language) {
  const nextLanguage = normalizeLanguage(language);

  loadLanguageSet(nextLanguage).then(function () {
    appState.language = nextLanguage;
    renderLanguage();
    renderPreviewLabel();
    renderShortcut();
  });
}

if (languageSelect) {
  languageSelect.addEventListener("change", function (event) {
    setLanguage(event.target.value);
  });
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

plusColorSlider.addEventListener("input", function (event) {
  appState.plusColor = Number(event.target.value);
  renderSeparatorColor();
});

exportButton.addEventListener("click", function () {
  exportShortcutImage();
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

loadLanguageSet(appState.language).then(function () {
  renderLanguage();
  renderTheme();
  renderKeycapStyle();
  renderFont();
  renderPlatform();
  renderSize();
  renderShowPlus();
  renderSeparatorColor();
  renderMode();
});
}());
