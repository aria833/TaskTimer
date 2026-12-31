import { validDay } from "./dates.js";
import { recordSeconds } from "./utils.js";
import { state } from "./state.js";

export const MAX_JSON = 8 * 1024 * 1024;
export const MAX_FILE = 12 * 1024 * 1024;
const text = (value, limit) => typeof value === "string" && value.length <= limit;
const named = (item) => text(item.title, 512) && item.title.trim();
const fields = (item, allowed) => Object.keys(item).every((key) => allowed.includes(key));

function validItems(items, validate, ids = new Set()) {
  return Array.isArray(items) && items.every((item) => {
    const id = item?.id;
    if (!text(id, 128) || !/^[\w-]+$/.test(id) || ids.has(id)) return false;
    ids.add(id);
    return validate(item);
  });
}

// All nested budgets are per backup, not per parent.
export function validateImportData(jsonData, allowEmpty = false) {
  const tasks = Array.isArray(jsonData) ? jsonData : jsonData?.data;
  if (!Array.isArray(tasks) || (!allowEmpty && !tasks.length) || tasks.length > 1000) return null;
  let subtasks = 0, records = 0, total = 0;
  const validRecord = (r) => {
    if (++records > 25000 || !fields(r, ["id","day","timeRange","note","durationSeconds","durationMinutes"])) return false;
    if (!text(r.timeRange, 128) || (r.note !== undefined && !text(r.note, 10000))) return false;
    if (r.day !== undefined && !validDay(r.day)) return false;
    if (r.durationSeconds === undefined) {
      if (!Number.isFinite(r.durationMinutes) || r.durationMinutes < 0) return false;
    } else if (!Number.isSafeInteger(r.durationSeconds) || r.durationSeconds < 0 || r.durationMinutes !== undefined) {
      return false;
    }
    total += recordSeconds(r);
    return Number.isSafeInteger(total);
  };
  const validSub = (sub) => ++subtasks <= 5000 && named(sub) &&
    fields(sub, ["id","title","status","records"]) && typeof sub.status === "string" &&
    Object.hasOwn(state.STATUS_MAP, sub.status) && validItems(sub.records, validRecord);
  const subIds = new Set();
  const validTask = (task) => named(task) && fields(task, ["id","title","subtasks","updatedAt"]) &&
    (task.updatedAt === undefined || (Number.isSafeInteger(task.updatedAt) && task.updatedAt >= 0)) &&
    validItems(task.subtasks, validSub, subIds);
  if (!validItems(tasks, validTask)) return null;
  return new TextEncoder().encode(JSON.stringify(tasks)).length <= MAX_JSON ? tasks : null;
}
