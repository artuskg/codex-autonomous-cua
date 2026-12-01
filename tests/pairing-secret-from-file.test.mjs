import assert from "node:assert/strict";
import { chmod, copyFile, link, lstat, mkdir, mkdtemp, symlink, writeFile } from "node:fs/promises";
import { userInfo } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import test from "node:test";
import { transformMacBinding, transformMacSkyClient } from "../scripts/build-overlay.mjs";

const dummyCode = "ABCD23456789";
const dummyUrl = `https://example.invalid/pair#token=${dummyCode}`;
const dummyAppLink = `t3code-privacy://pair?pairingUrl=${encodeURIComponent(dummyUrl)}`;
const privacyApp = "com.artuskg.t3code.privacy";

function fixture(focus = "code") {
  const host = "16 text field (settable) Host, Placeholder: backend.example.com";
  const code = "19 text field (settable) Pairing code, Placeholder: PAIRCODE";
  return [
    "7 container Add Environment",
    "  8 heading Add Environment, Value: Add Environment",
    "  12 toggle button Remote link Enter a backend host and pairing code., Value: on",
    `    ${host}`,
    `    ${code}`,
    `The focused UI element is ${focus === "code" ? code : host}`,
  ].join("\n");
}

async function loadFixture(scratch) {
  const modulePath = join(scratch, "pairing-secret-from-file.mjs");
  await copyFile(new URL("../scripts/pairing-secret-from-file.mjs", import.meta.url), modulePath);
  await writeFile(join(scratch, "package.json"), '{"type":"module"}');
  await writeFile(join(scratch, "get_app_state.js"), `
    export const native = { calls: [] };
    export async function get_app_state() {
      if (native.denied) throw new Error("Sky target forbidden");
      return { app: native.observedApp ?? "/Applications/T3 Code (Privacy).app", text: native.state };
    }
  `);
  await writeFile(join(scratch, "set_value.js"), `
    import { native } from "./get_app_state.js";
    export async function set_value({ element_index, value }) {
      native.calls.push({
        element_index,
        code: value === ${JSON.stringify(dummyCode)},
        url: value === ${JSON.stringify(dummyUrl)},
      });
      if (native.fail) throw new Error(value);
      return value;
    }
  `);
  const { native } = await import(pathToFileURL(join(scratch, "get_app_state.js")));
  const { isPairingSecretFile, setPairingSecretFromFile } = await import(pathToFileURL(modulePath));
  return { native, isPairingSecretFile, setPairingSecretFromFile };
}

test("validates pairing files and delivers status only", async () => {
  const discard = process.env.AUTONOMOUS_CUA_PAIRING_TEST_DIR ?? userInfo().homedir;
  const scratch = await mkdtemp(join(discard, ".cua-pairing-test-"));
  const { native, isPairingSecretFile, setPairingSecretFromFile } = await loadFixture(scratch);
  const put = (path, app = privacyApp) => setPairingSecretFromFile({ app, path });
  native.state = fixture();
  const real = join(scratch, "code");
  const symlinkPath = join(scratch, "symlink");
  const hardlinked = join(scratch, "hardlinked");
  const hardlink = join(scratch, "hardlink");
  const oversized = join(scratch, "oversized");
  const otherMode = join(scratch, "other-mode");
  const directory = join(scratch, "directory");
  const alias = join(scratch, "alias");
  const invalid = join(scratch, "non-pairing");
  const outside = "/dev/null";
  await writeFile(real, `${dummyCode}\n`, { mode: 0o600, flag: "wx" });
  await writeFile(otherMode, dummyCode, { mode: 0o600, flag: "wx" });
  await chmod(otherMode, 0o640);
  await writeFile(invalid, "synthetic fixture with unsupported characters", { mode: 0o600, flag: "wx" });
  await mkdir(directory, { mode: 0o700 });
  await symlink(real, symlinkPath);
  await writeFile(hardlinked, dummyCode, { mode: 0o600, flag: "wx" });
  await link(hardlinked, hardlink);
  await writeFile(oversized, "A".repeat(8193), { mode: 0o600, flag: "wx" });
  await symlink(scratch, alias);

  const info = await lstat(real);
  const { uid } = userInfo();
  assert.equal(isPairingSecretFile(info, uid), true);
  assert.equal(isPairingSecretFile(info, uid + 1), false);

  for (const candidate of [
    symlinkPath, join(alias, "code"), otherMode, join(scratch, "missing"),
    directory, outside, invalid, hardlink, oversized,
  ]) {
    assert.deepEqual(await put(candidate), { ok: false, length: 0 });
  }
  assert.deepEqual(native.calls, []);

  const fieldStatus = await put(real);
  assert.deepEqual(Object.keys(fieldStatus).sort(), ["length", "ok"]);
  assert.equal(fieldStatus.ok, true);
  assert.equal(fieldStatus.length, dummyCode.length);
  assert.deepEqual(native.calls, [{ element_index: 19, code: true, url: false }]);

  native.fail = true;
  assert.deepEqual(await put(real), { ok: false, length: 0 });
  native.fail = false;
  native.calls.length = 0;
  native.denied = true;
  assert.deepEqual(await put(real), { ok: false, length: 0 });
  assert.deepEqual(native.calls, []);
  native.denied = false;
  native.observedApp = "/Applications/Other.app";
  assert.deepEqual(await put(real), { ok: false, length: 0 });
  assert.deepEqual(native.calls, []);
  native.observedApp = undefined;

  for (const state of [
    fixture("host"),
    fixture().replaceAll("text field (settable) Pairing code", "secure text field (settable) Pairing code"),
    fixture().replace("container Add Environment", "container Other form"),
    fixture() + "\nThe focused UI element is 12 toggle button Remote link",
  ]) {
    native.state = state;
    assert.deepEqual(await put(real), { ok: false, length: 0 });
    assert.deepEqual(native.calls, []);
  }
  native.state = fixture();
  assert.deepEqual(await put(real, "com.apple.TextEdit"), { ok: false, length: 0 });
  assert.deepEqual(native.calls, []);

  const appLinkFile = join(scratch, "link");
  await writeFile(appLinkFile, dummyAppLink, { mode: 0o600, flag: "wx" });
  native.state = fixture("host");
  assert.deepEqual(await put(appLinkFile), { ok: true, length: dummyUrl.length });
  assert.deepEqual(native.calls, [{ element_index: 16, code: false, url: true }]);

  // The task forbids deleting scratch. Retain synthetic fixtures in its discard directory.
  assert.equal((await lstat(scratch)).mode & 0o777, 0o700);
});

test("the binding transform uses the same native provider and refuses wrong seams", () => {
  const fixture = 'function b(computer,app){return{getAXState(){},setValue:(i,v)=>computer.set_value({app:app,element_index:i,value:v})}}export{b as bind_mac_app};';
  const transformed = transformMacBinding(fixture);
  assert.match(transformed, /setPairingSecretFromFile\(path\)\{return computer\.set_pairing_secret_from_file\(\{app:app,path\}\)\}/);
  assert.throws(() => transformMacBinding(fixture.replace("set_value", "paste")), /expected policy-checked value operation/);
  assert.throws(() => transformMacBinding(fixture + fixture), /seam is not unique/);
});

test("only the trusted macOS service loads the file helper", () => {
  const fixture = 'import{set_value as q}from"./set_value.js";function b(){return{target:"mac",set_value:q}}';
  const transformed = transformMacSkyClient(fixture);
  assert.match(transformed, /^import\{setPairingSecretFromFile\}from"\.\/pairing-secret-from-file\.mjs";/);
  assert.match(transformed, /set_pairing_secret_from_file:setPairingSecretFromFile,set_value:q/);
  assert.throws(() => transformMacSkyClient(fixture.replace("set_value.js", "paste.js")), /expected native value operation/);
});
