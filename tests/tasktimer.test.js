import test from "node:test";
import assert from "node:assert/strict";

const listeners = {};
const alerts = [];
globalThis.window = {
  addEventListener() {},
  alert: (msg) => alerts.push(msg),
};
Object.defineProperty(globalThis, "localStorage", { value: { getItem: () => null } });
globalThis.document = {
  querySelector: () => null,
  getElementById: () => null,
  addEventListener: (event, fn) => { listeners[event] = fn; },
};

let abort = false;
let writes = 0;
const database = {
  transaction() {
    const read = { result: structuredClone(state.tasks) };
    const tx = { objectStore: () => ({ getAll: () => read, put() {}, delete() {} }) };
    queueMicrotask(() => {
      read.onsuccess();
      if (abort) tx.onabort();
      else {
        writes++;
        tx.oncomplete();
      }
    });
    return tx;
  },
};
globalThis.indexedDB = {
  open() {
    const request = {};
    queueMicrotask(() => request.onsuccess({ target: { result: database } }));
    return request;
  },
};

const { state } = await import("../js/state.js");
const { loadTasks } = await import("../js/store.js");
const { validateImportData, importDataFromJSON } = await import("../js/data.js");
const { addMainTask } = await import("../js/task.js");
const timer = await import("../js/timer.js");

function tasks() {
  return ["completed", "not_started"].map((status, i) => ({
    id: "task-" + i,
    title: "Task " + i,
    subtasks: [{ id: "sub-" + i, title: "Test", status, records: [] }],
  }));
}

test("reject malformed or duplicate backup entries", () => {
  const items = tasks();
  assert.equal(validateImportData({ data: items }), items);
  for (const bad of [[], [null], [items[0], items[0]], [{ id: "a", title: "a" }]]) {
    assert.equal(validateImportData(bad), null);
  }
  items[1].subtasks[0].records.push({ id: "r", durationMinutes: -1, timeRange: "10:00" });
  assert.equal(validateImportData(items), null);
});

test("restore selects an unfinished task and updates both dropdowns", async () => {
  let done;
  globalThis.confirm = () => true;
  globalThis.FileReader = class {
    readAsText(file) {
      done = this.onload({ target: { result: JSON.stringify(file) } });
    }
  };
  state.currentMainTaskId = "old";
  importDataFromJSON({ data: tasks() });
  await done;
  assert.equal(state.currentMainTaskId, "task-1");
  assert.equal(state.modalSelectedParentId, "task-1");
  assert.equal(state.currentSubtaskId, "sub-1");
});

test("aborted writes preserve tasks and timer, double save commits once", async (t) => {
  t.mock.method(console, "error", () => {});
  loadTasks(tasks());
  state.currentSessionSeconds = 60;
  const before = structuredClone(state.tasks);
  abort = true;
  await timer.saveSession();
  await addMainTask("New");
  assert.equal(alerts.length, 2);
  assert.deepEqual(state.tasks, before);
  assert.equal(state.currentSessionSeconds, 60);
  abort = false;
  const count = writes;
  await Promise.all([timer.saveSession(), timer.saveSession()]);
  await timer.saveSession();
  assert.equal(writes, count + 1);
  assert.equal(state.tasks[1].subtasks[0].records.length, 1);
  assert.equal(state.currentSessionSeconds, 0);
});

test("offline and online transitions use the current language", () => {
  timer.updateNetworkStatus(false);
  timer.updateNetworkStatus(true);
});

test("returning from a hidden tab checks idle time once", () => {
  let prompts = 0;
  globalThis.confirm = () => { prompts++; return true; };
  timer.initIdleDetector();
  state.isRunning = true;
  state.startTime = Date.now() - 5000;
  timer.resetIdleTimer();
  listeners.visibilitychange();
  assert.equal(prompts, 0);
  state.idleLastActivityAt -= state.idleMinutes * 60000;
  listeners.visibilitychange();
  listeners.visibilitychange();
  assert.equal(prompts, 1);
  assert.equal(state.isRunning, false);
  timer.resetTimerUI();
});

const { taskChanges, TaskConflict } = await import("../js/db.js");
const { getMainTaskTotalSeconds, formatDuration } = await import("../js/utils.js");

test("a stale tab cannot delete a concurrent change or new task", () => {
  const previous = tasks();
  const otherTab = tasks();
  otherTab[0].title = "Updated elsewhere";
  assert.throws(() => taskChanges(previous, [], otherTab), TaskConflict);
  assert.throws(() => taskChanges([], [], otherTab), TaskConflict);
});

test("writes only modified tasks and explicitly removed IDs", () => {
  const previous = tasks();
  const draft = tasks();
  draft[0].title = "New name";
  assert.deepEqual(taskChanges(previous, draft, tasks().reverse()), {
    changes: [draft[0]], removed: [],
  });
  assert.deepEqual(taskChanges(previous, previous.slice(1), tasks()), {
    changes: [], removed: [previous[0].id],
  });
});

test("mixed backups retain legacy minutes and sum seconds without rounding", () => {
  const items = tasks();
  const records = items[1].subtasks[0].records;
  records.push({ id: "old", durationMinutes: 1, timeRange: "10:00" });
  for (let i = 0; i < 10; i++) {
    records.push({ id: "s-" + i, durationSeconds: 8, timeRange: "10:01" });
  }
  assert.equal(validateImportData({ data: items }), items);
  assert.equal(getMainTaskTotalSeconds(items[1]), 140);
  assert.equal(formatDuration(140), "2 分鐘 20 秒");
  records[1].durationSeconds = -1;
  assert.equal(validateImportData(items), null);
});

test("short sessions persist in seconds", async () => {
  loadTasks(tasks());
  state.currentSessionSeconds = 8;
  await timer.saveSession();
  const saved = state.tasks[1].subtasks[0].records[0];
  assert.equal(saved.durationSeconds, 8);
  assert.equal(validateImportData(state.tasks), state.tasks);
});

const { recordDay, validDay, localDay } = await import("../js/dates.js");

test("legacy dates come from timestamp IDs, never clock text", () => {
  const date = new Date(2025, 11, 31, 23, 59);
  assert.equal(recordDay({id: "rec-" + date.getTime()}), localDay(date));
  assert.equal(recordDay({id: "old", timeRange: "14:00"}), null);
});

test("validate leap dates on import", () => {
  assert.ok(validDay("2024-02-29"));
  assert.ok(!validDay("2026-02-29"));
  const items = tasks();
  items[0].subtasks[0].records.push({
    id: "old", durationSeconds: 4, day: "2026-09-31", timeRange: "10:00",
  });
  assert.equal(validateImportData(items), null);
});

test("CSV keeps formulas inert and quotes embedded delimiters", async () => {
  const { escapeCSVField } = await import("../js/data.js");
  for (const value of ["=1+2", " +10", "＠SUM", "\r-1", "\t@x"]) {
    assert.equal(escapeCSVField(value), '"\'' + value + '"');
  }
  assert.equal(escapeCSVField('a,"b"'), '"a,""b"""');
});

test("reject unsafe IDs, extra fields and oversized titles", () => {
  for (const patch of [{id:'x"y'}, {title:"a".repeat(513)}, {extra:1}]) {
    const items = tasks();
    Object.assign(items[0], patch);
    assert.equal(validateImportData(items), null);
  }
});
