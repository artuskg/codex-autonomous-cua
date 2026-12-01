import { constants } from "node:fs";
import { lstat, open, realpath } from "node:fs/promises";
import { userInfo } from "node:os";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";
import { get_app_state } from "./get_app_state.js";
import { set_value } from "./set_value.js";

const maxFileBytes = 8192;
const pairingCode = /^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{12}$/;
const appPath = "/Applications/T3 Code (Privacy).app";
const targets = new Set([
  "com.artuskg.t3code.privacy",
  appPath,
]);
const fields = {
  code: "text field (settable) Pairing code, Placeholder: PAIRCODE",
  link: "text field (settable) Host, Placeholder: backend.example.com",
};

export function isPairingSecretFile(info, uid) {
  return info.isFile() && info.uid === uid && (info.mode & 0o7777) === 0o600 &&
    info.nlink === 1 && info.size > 0 && info.size <= maxFileBytes;
}

function sameFile(a, b, uid) {
  return isPairingSecretFile(a, uid) && isPairingSecretFile(b, uid) &&
    a.dev === b.dev && a.ino === b.ino && a.size === b.size &&
    a.mtimeMs === b.mtimeMs && a.ctimeMs === b.ctimeMs;
}

async function inspectPath(path, home, uid) {
  for (let parent = dirname(path); parent !== home; parent = dirname(parent)) {
    const info = await lstat(parent);
    if (!info.isDirectory() || info.uid !== uid || (info.mode & 0o022)) return null;
  }
  if (await realpath(path) !== path) return null;
  const info = await lstat(path);
  return isPairingSecretFile(info, uid) ? info : null;
}

async function readPairingFile(path) {
  if (typeof path !== "string" || !isAbsolute(path) || resolve(path) !== path) return null;
  const { homedir, uid } = userInfo();
  const home = await realpath(homedir);
  const homeInfo = await lstat(home);
  if (!homeInfo.isDirectory() || homeInfo.uid !== uid || (homeInfo.mode & 0o022)) return null;
  const rel = relative(home, path);
  if (!rel || rel === ".." || rel.startsWith(`..${sep}`) || isAbsolute(rel)) return null;
  const initial = await inspectPath(path, home, uid);
  if (!initial) return null;

  const handle = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  const bytes = Buffer.alloc(maxFileBytes + 1);
  try {
    const before = await handle.stat();
    const current = await inspectPath(path, home, uid);
    if (!current || !sameFile(initial, before, uid) || !sameFile(before, current, uid)) return null;

    let offset = 0;
    while (offset < bytes.length) {
      const { bytesRead } = await handle.read(bytes, offset, bytes.length - offset, offset);
      if (bytesRead === 0) break;
      offset += bytesRead;
    }
    const after = await handle.stat();
    const checked = await inspectPath(path, home, uid);
    if (offset !== before.size || !checked || !sameFile(before, after, uid) ||
        !sameFile(before, checked, uid)) return null;

    // Only one printable ASCII value, with an optional terminal CRLF or LF.
    const value = bytes.toString("latin1", 0, offset).replace(/\r?\n$/, "");
    return /^[\x21-\x7e]+$/.test(value) ? value : null;
  } finally {
    bytes.fill(0);
    await handle.close();
  }
}

function parsePairing(value) {
  if (pairingCode.test(value)) return { kind: "code", text: value };

  let link = new URL(value);
  if (/^t3code(?:-[a-z]+)?:$/.test(link.protocol)) {
    const nested = link.searchParams.getAll("pairingUrl");
    if (link.host !== "pair" || !["", "/"].includes(link.pathname) ||
        link.username || link.password || link.hash || nested.length !== 1) return null;
    link = new URL(nested[0]);
  }
  if (!["https:", "http:"].includes(link.protocol) || link.username || link.password ||
      link.pathname !== "/pair") return null;

  const tokens = [
    ...new URLSearchParams(link.hash.slice(1)).getAll("token"),
    ...link.searchParams.getAll("token"),
  ];
  if (tokens.length !== 1 || !pairingCode.test(tokens[0])) return null;
  return { kind: "link", text: link.href };
}

function focusedField(state) {
  if (typeof state !== "string" || !/^\s*\d+ container Add Environment$/m.test(state)) return null;
  const focus = [...state.matchAll(/^The focused UI element is (\d+) ([^\r\n]+)$/gm)];
  if (focus.length !== 1) return null;
  const [, index, label] = focus[0];
  const elementIndex = Number(index);
  const kind = Object.keys(fields).find((key) => label === fields[key]);
  if (!kind || !Number.isSafeInteger(elementIndex)) return null;
  const rows = state.split(/\r?\n/).filter((line) => line.trim().startsWith(`${index} `));
  return rows.length === 1 && rows[0].trim() === `${index} ${label}`
    ? { kind, elementIndex }
    : null;
}

// This module runs inside the trusted Sky service. The REPL supplies only
// the app and path, never an observer or input handler that can see the value.
export async function setPairingSecretFromFile({ app, path } = {}) {
  const rejected = { ok: false, length: 0 };
  if (!targets.has(app)) return rejected;
  try {
    const value = await readPairingFile(path);
    const pairing = value && parsePairing(value);
    if (!pairing) return rejected;

    // Refresh immediately before using the specific native element index.
    // Both the refresh and AX write run through the normal app policy.
    const state = await get_app_state({ app: appPath, disableDiff: true }, new Set());
    if (state.app !== appPath) return rejected;
    const field = focusedField(state.text);
    if (field?.kind !== pairing.kind) return rejected;

    await set_value({ app: appPath, element_index: field.elementIndex, value: pairing.text });
    return { ok: true, length: pairing.text.length };
  } catch {
    return rejected;
  }
}
