// ==========================================
// 應用程式狀態管理 (State)：state.js
// ==========================================

export const state = {
  tasks: [],
  saving: false,
  currentMainTaskId: null,
  currentSubtaskId: null,
  modalSelectedParentId: null,
  sessionId: null,
  sessionTitles: null,
  timerInterval: null,
  startTime: 0,
  elapsedTime: 0,
  isRunning: false,
  currentSessionSeconds: 0,
  showSeconds: localStorage.getItem("setting_show_seconds") !== "false",
  idleMinutes: parseInt(
    localStorage.getItem("setting_idle_minutes") || "45",
    10,
  ),
  idleTimer: null,
  idleLastActivityAt: 0,
  idlePromptOpen: false,

  STATUS_MAP: {
    not_started: {
      key: "statusNotStarted",
      class: "bg-secondary-subtle text-body-secondary",
      defaultText: "未開始",
    },
    in_progress: {
      key: "statusInProgress",
      class: "bg-primary-subtle text-primary",
      defaultText: "進行中",
    },
    completed: {
      key: "statusCompleted",
      class: "bg-success-subtle text-success",
      defaultText: "已完成",
    },
  },

  STATUS_ORDER: {
    in_progress: 1,
    not_started: 2,
    completed: 3,
  },
};


// 判斷是否有尚未結束的計時
export function hasUnfinishedSession() {
  return (
    state.isRunning || state.elapsedTime > 0 || state.currentSessionSeconds > 0
  );
}
