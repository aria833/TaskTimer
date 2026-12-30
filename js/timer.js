// ==========================================
// 計時器核心倒數與狀態邏輯：timer.js
// ==========================================

import { localDay } from "./dates.js";
import { paintClock, setFocusMode } from "./focus.js";
import { state, hasUnfinishedSession } from "./state.js";
import { dom } from "./dom.js";
import { formatTime, getCalculatedSeconds, showToast } from "./utils.js";
import { renderAll } from "./render.js";
import { commitTasks } from "./store.js";
import { getLangDict } from "./config/i18n.js";

// 閒置偵測與離線狀態控制
function scheduleIdleCheck(delay) {
  clearTimeout(state.idleTimer);

  if (!state.isRunning || state.idlePromptOpen) return;

  state.idleTimer = setTimeout(
    () => {
      state.idleTimer = null;

      if (document.hidden) return;
      if (!state.isRunning) return;

      const idleMs = Math.max(1, Number(state.idleMinutes) || 45) * 60 * 1000;

      const elapsedIdleMs =
        Date.now() - (state.idleLastActivityAt || Date.now());

      if (elapsedIdleMs < idleMs) {
        scheduleIdleCheck(idleMs - elapsedIdleMs);
        return;
      }

      onUserIdle();
    },
    Math.max(0, delay),
  );
}

export function resetIdleTimer() {
  clearTimeout(state.idleTimer);

  // 只有在「計時進行中」時才觸發閒置倒數
  if (!state.isRunning) return;

  state.idleLastActivityAt = Date.now();
  scheduleIdleCheck(state.idleMinutes * 60000);
}

export function initIdleDetector() {
  for (const event of ["pointermove", "pointerdown", "keydown", "wheel", "scroll", "touchstart"]) {
    window.addEventListener(event, resetIdleTimer, { passive: true });
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden || !state.isRunning || state.idlePromptOpen) return;
    const remaining = state.idleMinutes * 60000 - (Date.now() - state.idleLastActivityAt);
    if (remaining <= 0) onUserIdle();
    else scheduleIdleCheck(remaining);
  });
}

export function onUserIdle() {
  if (!state.isRunning || state.idlePromptOpen) return;
  state.idlePromptOpen = true;
  togglePauseTimer();

  const langDict = getLangDict();

  const confirmStop = confirm(
    langDict.confirmIdle
      ? langDict.confirmIdle(state.idleMinutes)
      : `您已經閒置超過 ${state.idleMinutes} 分鐘囉，要幫您結束並儲存當前這筆任務計時嗎？`,
  );

  state.idlePromptOpen = false;
  if (confirmStop) {
    stopTimer();
  } else {
    togglePauseTimer();
  }
}

export function initNetworkStatusListener() {
  updateNetworkStatus(navigator.onLine);

  window.addEventListener("online", () => updateNetworkStatus(true));
  window.addEventListener("offline", () => updateNetworkStatus(false));
}

export function updateNetworkStatus(isOnline) {
  const langDict = getLangDict();
  if (!isOnline) {
    showToast(
      langDict.toastOffline ||
        "⚠️ 目前處於離線狀態，資料將會安全存於本地 IndexedDB",

      true,
    );

    if (dom.offlineBadge) {
      dom.offlineBadge.classList.remove("d-none");
    }
  } else {
    if (dom.offlineBadge && !dom.offlineBadge.classList.contains("d-none")) {
      showToast(langDict.toastOnline || "🟢 已恢復網路連線");

      dom.offlineBadge.classList.add("d-none");
    }
  }
}

// Align updates to elapsed seconds instead of rewriting the DOM five times per second.
function tick() {
  paintClock();
  if (!state.isRunning) return;
  const elapsed = state.elapsedTime + Date.now() - state.startTime;
  state.timerInterval = setTimeout(tick, 1000 - (elapsed % 1000));
}

// 計時器核心邏輯
export function startTimer() {
  if (state.saving || hasUnfinishedSession()) return;

  const currentTask = state.tasks.find((t) => t.id === state.currentMainTaskId);
  const currentSub = currentTask?.subtasks.find(
    (s) => s.id === state.currentSubtaskId,
  );
  if (!currentSub || currentSub.status === "completed") return;

  state.sessionId = "rec-" + (crypto.randomUUID?.() ?? crypto.getRandomValues(new Uint32Array(4)).join("-"));
  state.sessionTitles = { task: currentTask.title, sub: currentSub.title };
  state.isRunning = true;
  state.startTime = Date.now();

  updatePauseButton();
  if (dom.btnStart) dom.btnStart.classList.add("d-none");
  if (dom.btnGroupActive) dom.btnGroupActive.classList.remove("d-none");

  tick();

  resetIdleTimer();
}

export function updatePauseButton() {
  if (!dom.btnPause) return;

  const langDict = getLangDict();

  if (state.isRunning) {
    dom.btnPause.innerHTML = `
      <i class="bi bi-pause-fill me-1"></i>
      ${langDict.pauseTimer || "暫停"}
    `;

    dom.btnPause.classList.remove("btn-primary");
    dom.btnPause.classList.add("btn-warning");
  } else {
    dom.btnPause.innerHTML = `
      <i class="bi bi-play-fill me-1"></i>
      ${langDict.continueTimer || "繼續"}
    `;

    dom.btnPause.classList.remove("btn-warning");
    dom.btnPause.classList.add("btn-primary");
  }
}

export function togglePauseTimer() {
  if (state.isRunning) {
    state.elapsedTime += Date.now() - state.startTime;

    clearTimeout(state.timerInterval);
    clearTimeout(state.idleTimer);

    state.isRunning = false;
  } else {
    state.isRunning = true;
    state.startTime = Date.now();

    tick();

    resetIdleTimer();
  }

  updatePauseButton();
  paintClock();
}

export function stopTimer() {
  state.currentSessionSeconds = getCalculatedSeconds();

  if (state.currentSessionSeconds < 1) {
    resetTimerUI();
    return;
  }

  clearTimeout(state.timerInterval);
  clearTimeout(state.idleTimer);
  state.isRunning = false;
  state.elapsedTime = state.currentSessionSeconds * 1000;
  paintClock();

  if (dom.modalFocusTime) {
    dom.modalFocusTime.textContent = formatTime(
      state.currentSessionSeconds,
      true,
    );
  }

  const currentMainNote = dom.mainNoteInput
    ? dom.mainNoteInput.value.trim()
    : "";
  if (dom.modalNote) dom.modalNote.value = currentMainNote;
  if (dom.modalIsCompleted) dom.modalIsCompleted.checked = false;

  if (dom.saveTimerModal) dom.saveTimerModal.show();
}

export function discardSession() {
  if (state.saving) return;
  if (dom.saveTimerModal) dom.saveTimerModal.hide();

  resetTimerUI();

  const langDict = getLangDict();

  showToast(
    langDict.toastDiscardSession || "已捨棄本次計時",

    true,
  );
}

export async function saveSession() {
  if (state.saving || state.currentSessionSeconds < 1) return;
  const draft = structuredClone(state.tasks);
  let currentTask = draft.find((t) => t.id === state.currentMainTaskId);
  let currentSub = currentTask?.subtasks.find((s) => s.id === state.currentSubtaskId);
  const missing = !currentSub;
  if (missing) {
    if (!state.sessionTitles || !confirm(getLangDict().missingTarget)) return;
    currentSub = {
      id: "sub-" + state.sessionId,
      title: state.sessionTitles.sub,
      status: "in_progress",
      records: [],
    };
    currentTask = {
      id: "task-" + state.sessionId,
      title: state.sessionTitles.task,
      subtasks: [currentSub],
    };
    draft.push(currentTask);
  }

  if (currentSub.records.some((r) => r.id === state.sessionId)) {
    discardSession();
    return;
  }
  if (dom.modalIsCompleted && dom.modalIsCompleted.checked) {
    currentSub.status = "completed";
  } else if (currentSub.status === "not_started") {
    currentSub.status = "in_progress";
  }

  if (!currentSub.records) currentSub.records = [];
  currentSub.records.push({
    id: state.sessionId ?? `rec-${Date.now()}`,
    day: localDay(new Date()),
    timeRange: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
    durationSeconds: state.currentSessionSeconds,
    note: dom.modalNote ? dom.modalNote.value.trim() : "",
  });

  if (!(await commitTasks(draft))) return;
  if (missing) {
    state.currentMainTaskId = state.modalSelectedParentId = currentTask.id;
    state.currentSubtaskId = currentSub.id;
  }
  if (currentSub.status === "completed") {
    state.currentSubtaskId =
      currentTask.subtasks.find((s) => s.status !== "completed")?.id ?? null;
  }

  if (dom.saveTimerModal) dom.saveTimerModal.hide();

  resetTimerUI();

  const langDict = getLangDict();

  showToast(langDict.toastSaveSessionSuccess || "已成功儲存本次計時！");

  renderAll();
}

export function resetTimerUI() {
  clearTimeout(state.timerInterval);
  clearTimeout(state.idleTimer);
  state.isRunning = false;
  state.startTime = Date.now();
  state.elapsedTime = 0;
  state.currentSessionSeconds = 0;
  state.sessionId = null;
  state.sessionTitles = null;

  setFocusMode(false);
  paintClock();
  if (dom.btnStart) dom.btnStart.classList.remove("d-none");
  if (dom.btnGroupActive) dom.btnGroupActive.classList.add("d-none");

  if (dom.mainNoteInput) dom.mainNoteInput.value = "";
  if (dom.modalNote) dom.modalNote.value = "";

  if (dom.btnPause) {
    const langDict = getLangDict();

    dom.btnPause.innerHTML = `
    <i class="bi bi-pause-fill me-1"></i>
    ${langDict.pauseTimer || "暫停"}
  `;

    dom.btnPause.classList.remove("btn-primary");
    dom.btnPause.classList.add("btn-warning");
  }
}

// Snapshot on exit. Each tab keeps its own record, and closed time is excluded.
const recoveryPrefix = "tasktimer:paused:";

function snapshot() {
  const pending = state.currentSessionSeconds > 0;
  return {
    titles: state.sessionTitles,
    task: state.currentMainTaskId,
    sub: state.currentSubtaskId,
    elapsed: pending ? state.currentSessionSeconds * 1000 :
      state.elapsedTime + (state.isRunning ? Date.now() - state.startTime : 0),
    note: (pending ? dom.modalNote : dom.mainNoteInput)?.value ?? "",
    completed: pending && dom.modalIsCompleted?.checked,
  };
}

window.addEventListener("pagehide", event => {
  if (event.persisted || !hasUnfinishedSession()) return;
  localStorage.setItem(recoveryPrefix + state.sessionId, JSON.stringify(snapshot()));
});

export async function restoreTimer() {
  const key = Object.keys(localStorage).find((k) => k.startsWith(recoveryPrefix));
  if (!key) return;
  let snapshot;
  try {
    snapshot = JSON.parse(localStorage.getItem(key));
    if (snapshot?.format === "TaskTimer-v1") {
      const { readLegacy } = await import("./legacy.js");
      snapshot = await readLegacy(snapshot, "recovery:" + key.slice(recoveryPrefix.length));
      if (!snapshot) return;
    }
  } catch {
    if (window.confirm(getLangDict().discardDamaged)) localStorage.removeItem(key);
    return;
  }
  const task = state.tasks.find((t) => t.id === snapshot?.task);
  const sub = task?.subtasks.find((s) => s.id === snapshot.sub);
  const id = key.slice(recoveryPrefix.length);
  if (!/^rec-[\w-]{1,100}$/.test(id) || typeof snapshot?.titles?.task !== "string" ||
      typeof snapshot.titles.sub !== "string" || typeof snapshot.note !== "string" ||
      !Number.isSafeInteger(snapshot.elapsed) || !(snapshot.elapsed > 0) || sub?.records.some((r) => r.id === id)) {
    localStorage.removeItem(key);
    return;
  }
  state.sessionId = id;
  state.sessionTitles = snapshot.titles;
  state.currentMainTaskId = state.modalSelectedParentId = snapshot.task;
  state.currentSubtaskId = snapshot.sub;
  state.elapsedTime = snapshot.elapsed;
  dom.mainNoteInput.value = snapshot.note;
  dom.timerDisplay.textContent = formatTime(getCalculatedSeconds());
  dom.btnStart.classList.add("d-none");
  dom.btnGroupActive.classList.remove("d-none");
  updatePauseButton();
  localStorage.removeItem(key);
  showToast(getLangDict().recovered);
  if (snapshot.completed) {
    stopTimer();
    dom.modalIsCompleted.checked = true;
  }
}
