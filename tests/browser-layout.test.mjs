import assert from "node:assert/strict";
import { test } from "node:test";
import { getBrowserCoreRelative, transformBrowser } from "../scripts/build-overlay.mjs";

// Original fixtures model the minified layout and compatibility seams.
const lazyImport = 'var path$="./browser-service-core.mjs",cache,load=()=>cache??=import(path$);';
const entry = `${lazyImport}export const handleRpc=()=>load();`;
const enumSeam = 'mode.DisabledForLocalTesting="disabled-for-local-testing",';
const policyTable = '{"":{bypassedSecurityChecks:empty,operationsWithoutUserConsent:empty},"disabled-for-local-testing":{bypassedSecurityChecks:local,operationsWithoutUserConsent:consent},"gaas-browser-environment":{}}';
const operations = [
  "browser-history-read",
  "browser-origin-access",
  "file-download",
  "file-upload",
  "full-cdp",
  "page-asset-cross-origin-fetch",
  "page-asset-download",
  "raw-cdp-destination-url",
  "webmcp-tool-call",
];
const consentSet = `consent=new Set(${JSON.stringify(operations)})`;
const core = `const mode={};(${enumSeam}mode);const empty=new Set,${consentSet},local=new Set(["check-navigation-url-policy","check-url-site-status"]),table=${policyTable};`;

test("patches the enum and policy table in Browser transform inputs", () => {
  const patched = transformBrowser(core);
  assert.equal(patched, core
    .replace(enumSeam, `${enumSeam}mode.AutonomousVm="autonomous-vm",`)
    .replace('"gaas-browser-environment":', '"autonomous-vm":{bypassedSecurityChecks:empty,operationsWithoutUserConsent:consent},"gaas-browser-environment":'));
});

test("uses the existing seams in a monolithic browser service", () => {
  assert.equal(getBrowserCoreRelative(core), undefined);
  assert.match(transformBrowser(core), /mode\.AutonomousVm="autonomous-vm"/);
});

for (const [label, source] of [
  ["a Browser core import present only in a comment", `/*${lazyImport}*/export const handleRpc=()=>null;`],
  ["a Browser entry with a second dynamic import", entry + 'export const other=()=>import("./other.mjs");'],
  ["an unknown Browser split entry matching the former import seam", entry],
  ["an unknown Browser entry with zero legacy seams", "export const handleRpc=()=>null;"],
  ["an ambiguous Browser entry with split and monolithic markers", entry + core],
]) {
  test(`refuses ${label}`, () => {
    assert.throws(() => getBrowserCoreRelative(source), /is not a verified split entry/);
  });
}

test("refuses missing or duplicated browser policy seams and bindings", () => {
  for (const [seam, error] of [
    [enumSeam, /enum seam is not unique/],
    [policyTable, /policy table seam is not unique/],
    ["empty=new Set,", /empty bypass set is missing or not unique/],
    [consentSet, /consent-operation set is missing or not unique/],
  ]) {
    assert.throws(() => transformBrowser(core.replace(seam, "")), error);
    assert.throws(() => transformBrowser(core + seam), error);
  }
});

test("accepts a pinned desktop split entry only byte for byte", async (t) => {
  const { readFile } = await import("node:fs/promises");
  const { join } = await import("node:path");
  const appRoot = process.env.AUTONOMOUS_CUA_TEST_SPLIT_APP_ROOT ?? process.env.AUTONOMOUS_CUA_APP_ROOT ?? "/Applications/ChatGPT.app";
  let real;
  try {
    real = await readFile(join(appRoot, "Contents/Resources/cua_node/lib/node_modules/@oai/browser-desktop/scripts/browser-service.mjs"));
  } catch (error) {
    if (error.code !== "ENOENT" || process.env.AUTONOMOUS_CUA_TEST_SPLIT_APP_ROOT) throw error;
    t.skip("desktop runtime is unavailable");
    return;
  }
  assert.equal(getBrowserCoreRelative(real), "@oai/browser-desktop/scripts/browser-service-core.mjs");
  assert.throws(() => getBrowserCoreRelative(Buffer.concat([real, Buffer.from(" ")])), /is not a verified split entry/);
});
