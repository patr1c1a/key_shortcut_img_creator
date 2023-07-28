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
const manualEntry = document.querySelector("[data-manual-entry]");
const manualInput = document.querySelector("#manual-shortcut");

function renderMode() {
  modeButtons.forEach((button) => {
    const isActive = button.dataset.modeButton === appState.mode;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  const isManual = appState.mode === "manual";
  manualEntry.classList.toggle("is-hidden", !isManual);
  manualInput.disabled = !isManual;
}

modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    appState.mode = button.dataset.modeButton;
    renderMode();
  });
});

renderMode();
