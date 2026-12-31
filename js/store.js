import { state, hasUnfinishedSession } from "./state.js";
import { saveAllTasksToDB, TaskConflict, getAllTasksFromDB } from "./db.js";
import { getLangDict } from "./config/i18n.js";
import { validateImportData } from "./validation.js";
import { showToast } from "./utils.js";

export function loadTasks(tasks) {
  state.tasks = tasks;
  const task = tasks.find((t) => t.subtasks.some((s) => s.status !== "completed"))
    ?? tasks.find((t) => !t.subtasks.length);
  state.currentMainTaskId = task?.id ?? null;
  state.modalSelectedParentId = state.currentMainTaskId;
  state.currentSubtaskId =
    task?.subtasks.find((s) => s.status !== "completed")?.id ?? null;
}

const channel = window.BroadcastChannel && new BroadcastChannel("tasktimer-updates");

function refreshTasks(tasks) {
  const current = tasks.find((t) => t.id === state.currentMainTaskId);
  const selected = current?.subtasks.find((s) => s.id === state.currentSubtaskId);
  if (hasUnfinishedSession() || (selected && selected.status !== "completed")) {
    state.tasks = tasks;
  } else {
    loadTasks(tasks);
  }
  window.renderAll?.();
}

export function watchTasks() {
  if (!channel) return;
  channel.onmessage = async () => {
    const previous = state.tasks;
    try {
      const tasks = await getAllTasksFromDB();
      if (tasks && previous === state.tasks && !state.saving && !document.querySelector(".modal.show")) {
        refreshTasks(tasks);
      }
    } catch {
      showToast(getLangDict().toastInitDBFailed, true);
    }
  };
}

// Only publish the draft after the IndexedDB transaction commits.
export async function commitTasks(draft, restore = false) {
  if (state.saving) {
    showToast(getLangDict().saveBusy, true);
    return false;
  }
  if (!restore) {
    const previous = new Map(state.tasks.map((task) => [task.id, task]));
    const now = Date.now();
    for (const task of draft) {
      if (JSON.stringify(previous.get(task.id)) !== JSON.stringify(task)) {
        task.updatedAt = now;
      }
    }
  }
  if (!validateImportData(draft, true)) {
    window.alert(getLangDict().limits);
    return false;
  }
  state.saving = true;
  try {
    await saveAllTasksToDB(state.tasks, draft);
    if (restore) loadTasks(draft);
    else state.tasks = draft;
    channel?.postMessage("updated");
    return true;
  } catch (error) {
    if (error instanceof TaskConflict) {
      refreshTasks(error.tasks);
      window.alert(getLangDict().conflict);
      return false;
    }
    window.alert(getLangDict().saveFailed);
    return false;
  } finally {
    state.saving = false;
  }
}
