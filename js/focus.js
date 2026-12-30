import { state } from "./state.js";
import { dom } from "./dom.js";
import { getLangDict } from "./config/i18n.js";
import { getCalculatedSeconds, formatTime } from "./utils.js";

export function paintClock() {
  if (!dom.timerDisplay) return;
  const seconds = getCalculatedSeconds();
  const value = formatTime(seconds);
  if (dom.timerDisplay.textContent !== value) dom.timerDisplay.textContent = value;
  const motion = state.isRunning ? "running" : state.sessionId ? "paused" : "ready";
  const status = document.getElementById("clock-status");
  const label = getLangDict()[motion];
  if (status.textContent !== label) status.textContent = label;
}

export function setFocusMode(active) {
  const button = document.getElementById("focus-toggle");
  if (!button) return;
  document.body.classList.toggle("focused", active);
  button.setAttribute("aria-pressed", String(active));
  button.querySelector("i").className = active ? "bi bi-fullscreen-exit" : "bi bi-arrows-fullscreen";
  const label = button.querySelector("span");
  label.dataset.i18n = active ? "closeFocus" : "focusMode";
  label.textContent = getLangDict()[label.dataset.i18n];
  window.scrollTo(0, 0);
}

export function initFocus() {
  const button = document.getElementById("focus-toggle");
  button.addEventListener("click", () => setFocusMode(!document.body.classList.contains("focused")));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && document.body.classList.contains("focused") &&
        !document.querySelector(".modal.show")) {
      setFocusMode(false);
      button.focus();
    }
  });
}
