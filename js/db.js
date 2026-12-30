// ==========================================
// IndexedDB 操作邏輯：db.js
// ==========================================

import { validateImportData } from "./validation.js";

const DB_NAME = "TaskTimerDB";
const DB_VERSION = 2;
const STORE_NAME = "tasks";

let dbInstance = null;

// 1. 開啟資料庫 (Open Database)
export function openDB() {
  return new Promise((resolve, reject) => {
    // 如果已經連線過，直接回傳連線，不用重複開啟
    if (dbInstance) {
      resolve(dbInstance);
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onblocked = () => reject(new Error("Database upgrade blocked"));
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        // 建立名為 tasks 的資料表，並以 'id' 當作主鍵
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };

    // 成功開啟資料庫
    request.onsuccess = (event) => {
      dbInstance = event.target.result;
      dbInstance.onversionchange = () => {
        dbInstance.close();
        dbInstance = null;
      };
      resolve(dbInstance); // 代表成功完成，回傳 db 連線
    };

    // 開啟失敗
    request.onerror = (event) => {
      reject(event.target.error);
    };
  });
}

// 2. 讀取所有任務資料 (Read)
async function readRows() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => resolve(request.result || []);
    request.onerror = (e) => reject(e.target.error);
  });
}

export async function getAllTasksFromDB() {
  const rows = await readRows();
  const legacy = rows.find(row => row.id === "@TaskTimer-vault");
  if (!legacy) return rows;
  if (rows.length !== 1) throw new Error("Inconsistent storage");
  const { readLegacy } = await import("./legacy.js");
  const tasks = await readLegacy(legacy, "tasks");
  if (tasks === null) return null;
  if (!Array.isArray(tasks) || !validateImportData(tasks, true)) throw new Error("Invalid tasks");
  await saveAllTasksToDB(rows, tasks);
  localStorage.removeItem("tasktimer:encrypted");
  return tasks;
}

// Compare and write in one transaction so a stale tab cannot erase newer data.
export class TaskConflict extends Error {
  constructor(tasks) {
    super("Tasks changed in another tab");
    this.tasks = tasks;
  }
}

export function taskChanges(previous, draft, stored) {
  const before = new Map(previous.map((task) => [task.id, JSON.stringify(task)]));
  if (stored.length !== before.size ||
      stored.some((task) => before.get(task.id) !== JSON.stringify(task))) {
    throw new TaskConflict(stored);
  }
  const changes = [];
  for (const task of draft) {
    if (before.get(task.id) !== JSON.stringify(task)) changes.push(task);
    before.delete(task.id);
  }
  return { changes, removed: [...before.keys()] };
}

export async function saveAllTasksToDB(before, after) {
  const db = await openDB();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const read = store.getAll();
    let failure;
    read.onsuccess = () => {
      try {
        if (read.result.some(row => row.id === "@TaskTimer-vault") &&
            before[0]?.id !== "@TaskTimer-vault") throw new Error("Reload required");
        const { changes, removed } = taskChanges(before, after, read.result);
        for (const id of removed) store.delete(id);
        for (const task of changes) store.put(task);
      } catch (error) {
        failure = error;
        tx.abort();
      }
    };
    tx.onabort = () => reject(failure ?? tx.error);
    tx.oncomplete = () => resolve();
  });
  return true;
}
