// ==========================================
// 通用工具函式 (Format, Validation 等)：utils.js
// ==========================================

import { state } from "./state.js";
import { dom } from "./dom.js";

// 工具函式與時間計算
export function showToast(message, isDanger = false) {
  if (!dom.actionToast || !dom.toastMessage) return;
  dom.toastMessage.textContent = message;

  if (isDanger) {
    dom.actionToastElement.classList.replace("bg-dark", "bg-danger");
    dom.actionToastElement.classList.replace("bg-success", "bg-danger");
  } else {
    dom.actionToastElement.classList.replace("bg-dark", "bg-success");
    dom.actionToastElement.classList.replace("bg-danger", "bg-success");
  }

  dom.actionToast.show();
}

// 格式化時間顯示
export function formatTime(totalSeconds, forceShowSeconds = false) {
  const hrs = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
  const mins = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");

  if (state.showSeconds || forceShowSeconds) {
    const secs = String(totalSeconds % 60).padStart(2, "0");
    return `${hrs}:${mins}:${secs}`;
  }

  return `${hrs}:${mins}`;
}

export function getCalculatedSeconds() {
  if (!state.isRunning) return Math.floor(state.elapsedTime / 1000);
  const currentSessionMs = Date.now() - state.startTime;
  return Math.floor((state.elapsedTime + currentSessionMs) / 1000);
}

export function getMainTaskStatus(task) {
  if (!task.subtasks || task.subtasks.length === 0) return "not_started";
  const allCompleted = task.subtasks.every((s) => s.status === "completed");
  if (allCompleted) return "completed";
  const hasStarted = task.subtasks.some((s) => s.status !== "not_started");
  if (hasStarted) return "in_progress";
  return "not_started";
}

// Backups before v1.2 stored rounded minutes.
export function recordSeconds(record) {
  return record.durationSeconds ?? Math.round(record.durationMinutes * 60);
}

export function getSubtaskTotalSeconds(subtask) {
  return subtask.records.reduce((sum, rec) => sum + recordSeconds(rec), 0);
}

export function getMainTaskTotalSeconds(task) {
  return task.subtasks.reduce((sum, sub) => sum + getSubtaskTotalSeconds(sub), 0);
}

export function formatDuration(seconds) {
  const lang = localStorage.getItem("app_lang") || "zh-TW";
  const units = {
    en: ["h", "m", "s"],
    ja: ["時間", "分", "秒"],
    "zh-TW": [" 小時", " 分鐘", " 秒"],
  }[lang] ?? ["h", "m", "s"];
  const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  return parts.map((value, i) => value || (!seconds && i === 2) ? value + units[i] : "")
    .filter(Boolean).join(lang === "ja" ? "" : " ");
}

export function calculateTaskProgress(task) {
  if (!task.subtasks || task.subtasks.length === 0) return 0;
  const completedCount = task.subtasks.filter(
    (s) => s.status === "completed",
  ).length;
  return Math.round((completedCount / task.subtasks.length) * 100);
}

export function updateTimerButtonState() {
  if (!dom.btnStart) return;

  const currentTask = state.tasks.find((t) => t.id === state.currentMainTaskId);
  const currentSub = currentTask?.subtasks.find(
    (s) => s.id === state.currentSubtaskId,
  );

  if (!currentSub || currentSub.status === "completed") {
    dom.btnStart.disabled = true;
    dom.btnStart.classList.add("disabled");
  } else {
    dom.btnStart.disabled = false;
    dom.btnStart.classList.remove("disabled");
  }
}

// 下載檔案的檔名命名
export function getFileTimestamp() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}_${hours}${minutes}`;
}
