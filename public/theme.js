// ==========================================
// 深淺色主題切換邏輯：theme.js
// ==========================================

// 優先讀取偏好並套用至 <html>，防止畫面白光閃爍
if (window.top !== window) document.documentElement.hidden = true;
const savedTheme = localStorage.getItem("app_theme");
const systemPrefersDark = window.matchMedia(
  "(prefers-color-scheme: dark)",
).matches;
let currentTheme = savedTheme || (systemPrefersDark ? "dark" : "light");

document.documentElement.setAttribute("data-bs-theme", currentTheme);

// 套用主題與同步 Switch 開關狀態
function applyTheme(theme) {
  currentTheme = theme;
  localStorage.setItem("app_theme", theme);
  document.documentElement.setAttribute("data-bs-theme", theme);

  // 同步 Switch 切換按鈕的勾選狀態 (暗色為 checked)
  const toggleInput = document.getElementById("darkModeToggle");
  if (toggleInput) {
    toggleInput.checked = theme === "dark";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  applyTheme(currentTheme);
  document.getElementById("darkModeToggle")?.addEventListener("change", (event) => {
    applyTheme(event.target.checked ? "dark" : "light");
  });
});
