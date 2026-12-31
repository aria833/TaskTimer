import { expect, test } from "@playwright/test";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

test.beforeEach(async ({page}) => {
  // Avoid recording test traffic or relying on third-party services.
  await page.route("**/*", (route) => route.request().url().startsWith("http://127.0.0.1:4193/")
    ? route.continue() : route.abort());
  if (test.info().title.startsWith("accessibility")) await page.addInitScript({path:require.resolve("axe-core/axe.min.js")});
  await page.goto("/");
  await expect(page.locator("#first-main")).toBeVisible();
});

async function start(page) {
  await page.fill("#first-main", "Portfolio");
  await page.fill("#first-sub", "MobileNavigationAccessibilityReview2027");
  await page.click("#first-task button");
  await expect(page.locator("#btn-pause")).toBeVisible();
}

test("focus, pause, resume from stop, save and inspect saved notes", async ({page}) => {
  await start(page);
  await page.click("#focus-toggle");
  await expect(page.locator("header")).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page.locator("header")).toBeVisible();
  await page.fill("#task-note", "Intro");
  await expect(page.locator("#timer-display")).not.toHaveText("00:00:00");
  await page.click("#btn-pause");
  await page.click("#btn-stop");
  await page.fill("#modal-note", "Revised");
  await page.click("#resume-session");
  await expect(page.locator("#task-note")).toHaveValue("Revised");
  await page.click("#btn-stop");
  await page.click("#btn-save-session");
  await expect(page.locator("#saveTimerModal")).toBeHidden();
  await page.reload();
  await page.click("#list-tasks-list");
  await page.locator("#task-accordionExample .accordion-button").click();
  await page.click(".btn-noborder");
  await expect(page.locator("#list-tasks")).toContainText("Revised");
});

test("responsive navigation and theme across locales", async ({page}) => {
  await start(page);
  page.on("dialog", dialog => dialog.accept());
  await page.click("#darkModeToggle");
  for (const lang of ["en", "ja", "zh-TW"]) {
    await page.setViewportSize({width:1200, height:840});
    await page.selectOption("#languageSelect", lang);
    for (const width of [320,375,768,1024,1440]) {
      await page.setViewportSize({width,height:810});
      for (const tab of ["timer","tasks","qa","data"]) {
        await page.click("#list-" + tab + "-list");
        await expect(page.locator("#list-" + tab)).toBeVisible();
        const overflow = await page.evaluate(() => {
          const root = document.documentElement;
          return root.scrollWidth - root.clientWidth;
        });
        expect.soft(overflow, [lang,width,tab].join("/")).toBe(0);
      }
    }
  }
  await page.click("#list-timer-list");
  await expect(page.locator("#btn-stop")).toBeVisible();
  await page.click("#btn-stop");
  await page.click("#btn-discard-session");
  await page.goto(await page.locator("#privacyLink").getAttribute("href"));
  await expect(page.locator("h1")).toContainText("隱私");
});

test("accessibility of main views", async ({page}) => {

  async function audit(name) {
    const errors = await page.evaluate(async () => {
      const scan = await window.axe.run({runOnly:["wcag2a","wcag2aa","wcag21aa","wcag22aa"]});
      return scan.violations.map(v => [v.id, v.nodes.slice(0,3).map(n => n.target)]);
    });
    expect.soft(errors, name).toEqual([]);
  }
  await audit("first");
  await page.setViewportSize({width:375,height:812});
  await audit("mobile first");
  await start(page);
  await audit("timer");
  await page.setViewportSize({width:1280,height:840});
  await page.click("#darkModeToggle");
  await audit("dark timer");
  page.on("dialog", dialog => dialog.accept());
  for (const tab of ["tasks","qa","data"]) {
    await page.click("#list-"+tab+"-list");
    await page.waitForTimeout(200);
    await audit(tab);
  }
});

test("leaving the timer requires confirmation and preserves the session", async ({ page }) => {
  await expect(page.getByRole("tab")).toHaveCount(4);
  await start(page);
  await page.fill("#task-note", "Keep this");
  const messages = [];
  page.on("dialog", async (dialog) => {
    messages.push(dialog.message());
    if (messages.length === 4) await dialog.accept();
    else await dialog.dismiss();
  });
  for (const tab of ["tasks", "qa", "data"]) {
    await page.click("#list-" + tab + "-list");
    await expect(page.locator("#list-timer")).toBeVisible();
  }
  expect(messages).toHaveLength(3);
  expect(messages[0]).toContain("正在計時");
  await page.click("#list-tasks-list");
  await expect(page.locator("#list-tasks")).toBeVisible();
  await page.click("#list-timer-list");
  await expect(page.locator("#task-note")).toHaveValue("Keep this");
  await expect(page.locator("#btn-pause")).toContainText("暫停");
  await page.click("#btn-pause");
  await page.click("#list-qa-list");
  expect(messages.at(-1)).toContain("已暫停");
  await expect(page.locator("#list-timer")).toBeVisible();
});

test("main page loads isolated Google scripts automatically, privacy page does not", async ({page}) => {
  const hosts = new Set();
  page.on("request", request => {
    const host = new URL(request.url()).hostname;
    if (host && host !== "127.0.0.1") hosts.add(host);
  });
  await page.reload();
  await expect.poll(() => [...hosts].sort()).toEqual(["pagead2.googlesyndication.com","www.googletagmanager.com"]);
  const frame = page.frames().find(f => f.url().endsWith("/partners.html"));
  expect(await frame.evaluate(() => window.origin)).toBe("null");
  await expect(frame.evaluate(() => localStorage.length)).rejects.toThrow();
  await expect(page.locator('a[href*="support.html"], #toggle-vault')).toHaveCount(0);
  hosts.clear();
  await page.goto("/privacy.html");
  await page.goto("/partners.html");
  expect([...hosts]).toEqual([]);
});

test("recover unfinished notes and export plain JSON without a password", async ({page}) => {
  await start(page);
  await page.fill("#task-note", "Recovered note");
  await expect(page.locator("#timer-display")).not.toHaveText("00:00:00");
  page.on("dialog", d => d.accept());
  await page.reload();
  await expect(page.locator("#task-note")).toHaveValue("Recovered note");
  await page.click("#btn-stop");
  await page.click("#btn-save-session");
  await page.click("#list-data-list");
  const download = page.waitForEvent("download");
  await page.click("#btn-export-json");
  const chunks = [];
  for await (const chunk of await (await download).createReadStream()) chunks.push(chunk);
  const buffer = Buffer.concat(chunks);
  expect(JSON.parse(buffer.toString()).data[0].subtasks[0].records[0].note).toBe("Recovered note");
  await page.locator("#input-import-file").setInputFiles({name:"backup.json",mimeType:"application/json",buffer});
  await expect(page.locator("#password-dialog")).toBeHidden();
});

test("legacy data survives cancellation and converts once with the old password", async ({page}) => {
  const password = crypto.randomUUID();
  await page.evaluate(async password => {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const bytes = text => new TextEncoder().encode(text);
    const encode = data => btoa(String.fromCharCode(...new Uint8Array(data)));
    const base = await crypto.subtle.importKey("raw", bytes(password), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey({name:"PBKDF2", salt, iterations:600000, hash:"SHA-256"}, base,
      {name:"AES-GCM",length:256},false,["encrypt"]);
    const data = await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:bytes("TaskTimer-v1:tasks")},key,
      bytes(JSON.stringify([{id:"task-old",title:"Previous project",subtasks:[]}])));
    await new Promise(resolve => {
      const open = indexedDB.open("TaskTimerDB");
      open.onsuccess = () => {
        const tx = open.result.transaction("tasks","readwrite");
        tx.objectStore("tasks").put({id:"@TaskTimer-vault",format:"TaskTimer-v1",iv:encode(iv),salt:encode(salt),data:encode(data)});
        tx.oncomplete = () => { open.result.close(); resolve(); };
      };
    });
  },password);
  await page.reload();
  await page.click("#cancel-password");
  await page.click("#load-retry");
  await page.fill("#legacy-password",crypto.randomUUID());
  await page.click("#password-dialog [type=submit]");
  await expect(page.locator("#password-error")).not.toBeEmpty();
  await page.fill("#legacy-password",password);
  await page.click("#password-dialog [type=submit]");
  await expect(page.locator("main")).not.toHaveAttribute("inert","");
  await page.reload();
  await page.click("#list-tasks-list");
  await expect(page.locator("#list-tasks")).toContainText("Previous project");
});
