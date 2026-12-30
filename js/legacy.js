// Read-only compatibility with the previous local format.
import { getLangDict } from "./config/i18n.js";
// Web Crypto keys are non-extractable and live only in this page.
const utf8 = new TextEncoder();
const format = "TaskTimer-v1";
function decode(value) {
  if (typeof value !== "string") throw new Error("Invalid envelope");
  const raw = atob(value);
  const data = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) data[i] = raw.charCodeAt(i);
  return data;
}

async function deriveVault(password, salt) {
  if (typeof salt !== "string" || salt.length !== 24 || decode(salt).length !== 16) {
    throw new Error("Invalid salt");
  }
  const base = await crypto.subtle.importKey("raw", utf8.encode(password), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: decode(salt), iterations: 600000, hash: "SHA-256" },
    base, { name: "AES-GCM", length: 256 }, false, ["decrypt"],
  );
  return { key, salt };
}

async function unseal(vault, envelope, purpose) {
  if (envelope.format !== format || vault.salt !== envelope.salt ||
      typeof envelope.iv !== "string" || envelope.iv.length !== 16) {
    throw new Error("Invalid envelope");
  }
  const iv = decode(envelope.iv);
  if (iv.length !== 12) throw new Error("Invalid IV");
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv, additionalData: utf8.encode(format + ":" + purpose) },
    vault.key, decode(envelope.data),
  );
  return JSON.parse(new TextDecoder().decode(plain));
}

function askPassword(error) {
  const dialog = document.getElementById("password-dialog");
  const form = dialog.querySelector("form");
  const input = form.querySelector("input");
  dialog.querySelector("#password-error").textContent = error;
  return new Promise(resolve => {
    let answer = null;
    form.onsubmit = event => {
      event.preventDefault();
      answer = input.value;
      dialog.close();
    };
    dialog.querySelector("#cancel-password").onclick = () => dialog.close();
    dialog.onclose = () => {
      form.reset();
      form.onsubmit = dialog.onclose = null;
      resolve(answer);
    };
    dialog.showModal();
    input.focus();
  });
}

export async function readLegacy(envelope, purpose) {
  let error = "";
  while (true) {
    const password = await askPassword(error);
    if (!password) return null;
    try {
      const vault = await deriveVault(password, envelope.salt);
      return await unseal(vault, envelope, purpose);
    } catch {
      error = getLangDict().unlockFailed;
    }
  }
}
