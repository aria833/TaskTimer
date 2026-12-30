// ==========================================
// 應用程式主要進入點：all.js
// ==========================================

import "./config/i18n.js";
import "./data.js";
import { initApp } from "./events.js";

window.initApp = initApp;

// 等 DOM 載入完成後初始化 IndexedDB 與畫面。
document.addEventListener("DOMContentLoaded", () => {
  initApp();
});

// Keep partner scripts outside the document that holds task data.
if (window.top === window) {
  const frame = document.createElement("iframe");
  frame.title = "Google Analytics / AdSense";
  frame.sandbox = "allow-scripts";
  frame.referrerPolicy = "no-referrer";
  frame.src = "./partners.html";
  frame.className = "partner-frame";
  frame.height = "0";
  window.addEventListener("message", event => {
    if (event.source !== frame.contentWindow || event.origin !== "null") return;
    const height = event.data?.partnerHeight;
    if (Number.isInteger(height) && height >= 0 && height <= 1200) frame.height = String(height);
  });
  frame.onload = () => frame.contentWindow.postMessage("start", "*");
  document.querySelector("body > footer").before(frame);
}
