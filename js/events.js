// ==========================================
// 事件監聽器綁定與指派：events.js
// ==========================================

import { initFocus } from "./focus.js";
import { state, hasUnfinishedSession } from "./state.js";
import { dom } from "./dom.js";
import { formatTime, getCalculatedSeconds, showToast } from "./utils.js";
import {
  initIdleDetector,
  initNetworkStatusListener,
  resetIdleTimer,
  startTimer,
  restoreTimer,
  togglePauseTimer,
  updatePauseButton,
  stopTimer,
  discardSession,
  saveSession,
} from "./timer.js";
import { addMainTask, addSubtask } from "./task.js";
import { renderAll, renderTaskAccordion } from "./render.js";
import { getAllTasksFromDB } from "./db.js";
import { commitTasks, loadTasks, watchTasks } from "./store.js";
import { getLangDict } from "./config/i18n.js";

// 事件監聽綁定與非同步初始化 (initApp)
if (dom.btnStart) dom.btnStart.addEventListener("click", startTimer);
if (dom.btnPause) dom.btnPause.addEventListener("click", togglePauseTimer);
if (dom.btnStop) dom.btnStop.addEventListener("click", stopTimer);

if (dom.btnDiscardSession)
  dom.btnDiscardSession.addEventListener("click", discardSession);
if (dom.btnSaveSession)
  dom.btnSaveSession.addEventListener("click", saveSession);

document.getElementById("languageSelect")?.addEventListener("change", () => {
  if (hasUnfinishedSession()) queueMicrotask(updatePauseButton);
});

const desktopNav = window.matchMedia("(min-width: 768px)");
function orientNav() {
  document.getElementById("list-tab").setAttribute("aria-orientation", desktopNav.matches ? "vertical" : "horizontal");
}
desktopNav.addEventListener("change", orientNav);
orientNav();

document.getElementById("list-timer-list").addEventListener("hide.bs.tab", (event) => {
  if (!hasUnfinishedSession()) return;
  const dict = getLangDict();
  const message = state.isRunning ? dict.confirmLeaveTimer : dict.confirmLeavePaused;
  if (!window.confirm(message)) {
    event.preventDefault();
    event.currentTarget.focus();
  }
});

document.querySelectorAll("#list-tab button").forEach((tab) => {
  tab.addEventListener("shown.bs.tab", () => {
    window.scrollTo(0, 0);
    if (tab.id === "list-tasks-list") renderTaskAccordion();
  });
});

// 關閉或重新整理瀏覽器前提醒。瀏覽器會顯示自己的通用確認訊息。
window.addEventListener("beforeunload", (event) => {
  if (!hasUnfinishedSession()) return;
  event.preventDefault();
  event.returnValue = "";
});

// 顯示/隱藏秒數 Switch 監聽
if (dom.switchShowSeconds) {
  dom.switchShowSeconds.checked = state.showSeconds;
  dom.switchShowSeconds.addEventListener("change", (e) => {
    state.showSeconds = e.target.checked;
    localStorage.setItem("setting_show_seconds", state.showSeconds);
    if (dom.timerDisplay) {
      dom.timerDisplay.textContent = formatTime(getCalculatedSeconds());
    }
  });
}

// 閒置提醒時間下拉選單監聽
if (dom.selectIdleTime) {
  dom.selectIdleTime.value = String(state.idleMinutes);
  dom.selectIdleTime.addEventListener("change", (e) => {
    state.idleMinutes = parseInt(e.target.value, 10);
    localStorage.setItem("setting_idle_minutes", state.idleMinutes);
    resetIdleTimer();
  });
}

// 計時區新增主任務
if (dom.btnAddMainTask && dom.inputNewMainTask) {
  dom.btnAddMainTask.addEventListener("click", async () => {
    if (await addMainTask(dom.inputNewMainTask.value))
      dom.inputNewMainTask.value = "";
  });
  dom.inputNewMainTask.addEventListener("keypress", async (e) => {
    if (e.key === "Enter" && (await addMainTask(dom.inputNewMainTask.value)))
      dom.inputNewMainTask.value = "";
  });
}

// 列表區新增主任務
if (dom.listBtnAddMainTask && dom.listInputNewMainTask) {
  dom.listBtnAddMainTask.addEventListener("click", async () => {
    if (await addMainTask(dom.listInputNewMainTask.value))
      dom.listInputNewMainTask.value = "";
  });
  dom.listInputNewMainTask.addEventListener("keypress", async (e) => {
    if (
      e.key === "Enter" &&
      (await addMainTask(dom.listInputNewMainTask.value))
    )
      dom.listInputNewMainTask.value = "";
  });
}

// 計時區新增子任務
if (dom.btnConfirmAddSubtask && dom.inputNewSubtaskName) {
  dom.btnConfirmAddSubtask.addEventListener("click", async () => {
    const isSuccess = await addSubtask(
      state.modalSelectedParentId,
      dom.inputNewSubtaskName.value,
    );
    if (isSuccess) {
      dom.inputNewSubtaskName.value = "";
      const modalEl = document.querySelector("#addSubTask");
      if (modalEl) {
        const modalObj = bootstrap.Modal.getInstance(modalEl);
        if (modalObj) modalObj.hide();
      }
    }
  });
}

// 列表區新增子任務
if (dom.listBtnConfirmAddSubtask && dom.listInputNewSubtaskName) {
  dom.listBtnConfirmAddSubtask.addEventListener("click", async () => {
    const isSuccess = await addSubtask(
      state.modalSelectedParentId,
      dom.listInputNewSubtaskName.value,
    );
    if (isSuccess) {
      dom.listInputNewSubtaskName.value = "";
      const modalEl = document.querySelector("#listAddSubTask");
      if (modalEl) {
        const modalObj = bootstrap.Modal.getInstance(modalEl);
        if (modalObj) modalObj.hide();
      }
    }
  });
}

// 應用程式初始化（連線 IndexedDB、閒置監聽、離線監控）
export async function initApp() {
  try {
    initFocus();
    initIdleDetector();
    initNetworkStatusListener();

    const tasks = await getAllTasksFromDB();
    if (!tasks) return showRetry();
    loadTasks(tasks);
    watchTasks();
    await restoreTimer();
    window.renderAll = renderAll;
    renderAll();
    document.querySelector("main").inert = false;
  } catch {
    showRetry();
    showToast(getLangDict().toastInitDBFailed, true);
  }
}

function showRetry() {
  document.querySelector("main").hidden = true;
  const retry = document.getElementById("load-retry");
  retry.hidden = false;
  retry.onclick = () => location.reload();
}

window.initApp = initApp;

const firstTask = document.getElementById("first-task");
firstTask?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = document.getElementById("first-main").value.trim();
  const step = document.getElementById("first-sub").value.trim();
  if (!title || state.tasks.length || state.saving) return;
  const id = Date.now();
  const draft = [{
    id: `task-${id}`,
    updatedAt: id,
    title,
    subtasks: [{
      id: `sub-${id}`,
      title: step || getLangDict().defaultSub,
      status: "not_started",
      records: [],
    }],
  }];
  if (!(await commitTasks(draft, true))) return;
  firstTask.reset();
  renderAll();
  startTimer();
  dom.btnPause.focus();
});


document.getElementById("resume-session").addEventListener("click", () => {
  if (state.saving || !state.currentSessionSeconds) return;
  dom.mainNoteInput.value = dom.modalNote.value;
  state.currentSessionSeconds = 0;
  dom.saveTimerModal.hide();
  togglePauseTimer();
});
dom.saveTimerModalElement.addEventListener("hidden.bs.modal", () => {
  if (state.isRunning) dom.btnPause.focus();
  else if (!dom.btnStart.disabled) dom.btnStart.focus();
});
