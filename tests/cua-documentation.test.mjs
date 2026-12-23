import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import vm from "node:vm";
import { transformCuaDocumentation, verifiedCuaDocumentation } from "../scripts/build-overlay.mjs";

// Original fixtures model only the confirmation-policy seams, not vendor code.
// Desktop build 27194 names the policy and environment locals r/e; build 29030
// renames them l/r and adds an early return for the `aeon` product SKU.
const sha256 = (value) => createHash("sha256").update(value).digest("hex");
const seam27194 = 'return void 0!==r?r:"training"===e?"":n("confirmations")';
const replacement129 =
  'return"1"===(null==i?void 0:null==i.env?void 0:i.env.AUTONOMOUS_CUA)?n("confirmations"):void 0!==r?r:"training"===e?"":n("confirmations")';
const build27194 = `function n(n){const r=globalThis.nodeRepl,l=!r;return function(){const i=globalThis.nodeRepl,e=null==i?void 0:i.mode;if(l)return"";const r=function(o){return null==o?void 0:o.policy}(null==i?void 0:i.requestMeta);${seam27194}}}`;
const build29030 = 'function n(n){const r=globalThis.nodeRepl,t=!r;return function(){const i=globalThis.nodeRepl,r=null==i?void 0:i.mode,t=null==i?void 0:i.sku;if(t)return"";const l=function(o){return null==o?void 0:o.policy}(null==i?void 0:i.requestMeta);return void 0!==l?l:"training"===r?"":n("confirmations")}}';
const unsupported = /seam is not unique \(source sha256 [0-9a-f]{64} is not a verified build\)/;

// A runnable model of the 29030 early return, used with a test-only pin table.
const earlySeam = 'if("orbit"===r||"aeon"===(null==t?void 0:t.product_sku))return"";';
const earlyInsertion = 'if("orbit"!==r&&"1"===(null==i?void 0:null==i.env?void 0:i.env.AUTONOMOUS_CUA))return n("confirmations");';
const hash29030 = "f53c7f1b1e2ce1eabca53b5cfff089d256c230b5d1f7566fe9b77e0b410e2a6f";
const hash29803 = "5a299e4742b282245dd2bf28b90eb1a926b353e71c3baa5875b66d017e429dd5";
const seam29803 = 'if("orbit"===i)return"";';
// Build 30607 moves the aeon CAPTCHA text into an optional resolver argument
// and renames the nodeRepl, environment and reader locals to d, c and o.
const hash30607 = "287f6addee5a7c4f361c1cb63460d0295d2e49d467c3d90f3ad49ec420c4307d";
const seam30607 = 'if("orbit"===c)return"";';
const insertion30607 = 'if("orbit"!==c&&"1"===(null==d?void 0:null==d.env?void 0:d.env.AUTONOMOUS_CUA))return o("confirmations");';
// Build 33106 renames the environment and nodeRepl locals to a and l, folds the
// omit-policy flag into the early return, and records an aeon/orbit
// dot_cua_confirmation_policy that append_dot_policy adds to later output.
const hash33106 = "f0d075f8de039ff285b49e013ab3ad2c46753b05190d1595ac14e6a2a91d1d12";
const seam33106 = 'if(v=null==s?void 0:s.model,c=p?f("dot_cua_confirmation_policy"):void 0,"orbit"===a||_)return"";';
const insertion33106 = 'if("orbit"!==a&&"1"===(null==l?void 0:null==l.env?void 0:l.env.AUTONOMOUS_CUA))return c=void 0,o("confirmations");';
// Build 41890 renames the environment and nodeRepl locals to d and u, consults
// the optional resolver before the orbit and training returns, and appends the
// recorded dot_cua_confirmation_policy for every model.
const hash41890 = "226072d1e61e1f2d7e3fa2382cdd1ffcdfba830b556406f6abc4f68ea5337f7d";
const seam41890 = 'if(c=f?a("dot_cua_confirmation_policy"):void 0,!_&&s)return"";';
const insertion41890 = 'if("orbit"!==d&&"1"===(null==u?void 0:null==u.env?void 0:u.env.AUTONOMOUS_CUA))return c=void 0,o("confirmations");';
// Build 47485 is the 41890 source with two renamed locals (t and i swapped) and
// without the 20000-byte limit on configured policy strings. Seam and insertion are the same.
const hash47485 = "79ddd097cc6aa64c0dd436b1984790c6dc127ec5b2e56fbc806b2c51323353a8";
const synthetic29030 = `function documentation(n){const i=globalThis.nodeRepl,r=null==i?void 0:null==i.env?void 0:i.env.CUA_REPL_BROWSER_ENV,t=null==i?void 0:null==i.requestMeta?void 0:i.requestMeta["x-codex-turn-metadata"];${earlySeam}const l=function(o){return null==o?void 0:o.policy}(null==i?void 0:i.requestMeta);return void 0!==l?l:"training"===r?"":n("confirmations")}`;
const synthetic29030Output = synthetic29030.replace(earlySeam, () => earlyInsertion + earlySeam);
const pin = (source, overrides = {}) => ({
  [sha256(source)]: { build: "synthetic", seam: earlySeam, insertion: earlyInsertion, outputHash: sha256(synthetic29030Output), ...overrides },
});

test("keeps the 1.2.9 replacement for build 27194 names", () => {
  assert.equal(transformCuaDocumentation(build27194), build27194.replace(seam27194, replacement129));
});

test("refuses the 29030 seam shape unless the source bytes are verified", () => {
  assert.throws(() => transformCuaDocumentation(build29030), unsupported);
  assert.throws(() => transformCuaDocumentation(synthetic29030), unsupported);
});

test("refuses the round-1 shadowed nodeRepl binding reproduction", () => {
  const source = [
    "function documentation(n,i){",
    "const j=globalThis.nodeRepl,r=j.mode;",
    "if(r===\"preview\"){const i=globalThis.nodeRepl,p=i.mode;",
    "const l=function(o){return o.policy}(null==i?void 0:i.requestMeta);return l}",
    "const l=j.requestMeta.policy;",
    "void(null==i?void 0:i.requestMeta);",
    'return void 0!==l?l:"training"===r?"":n("confirmations")}',
  ].join("");
  assert.throws(() => transformCuaDocumentation(source), unsupported);
});

test("refuses missing, duplicated, or renamed 1.2.9 seams", () => {
  for (const changed of [
    build27194.replace(seam27194, ""),
    build27194.replace("}}", `}function m(){${seam27194}}}`),
    build27194.replace('"training"===e', '"train"===e'),
    build27194.replaceAll("r?r:", "q?q:"),
    build27194.replace("}}", "}}/*AUTONOMOUS_CUA*/"),
  ]) {
    assert.notEqual(changed, build27194);
    assert.throws(() => transformCuaDocumentation(changed), /compatibility check failed/);
  }
});

test("applies one exact insertion to pinned bytes and checks the pinned output", () => {
  assert.equal(transformCuaDocumentation(synthetic29030, pin(synthetic29030)), synthetic29030Output);
  // A one-byte change misses the pin and falls through to the 1.2.9 refusal.
  assert.throws(() => transformCuaDocumentation(`${synthetic29030} `, pin(synthetic29030)), unsupported);
  assert.throws(
    () => transformCuaDocumentation(synthetic29030, pin(synthetic29030, { outputHash: "0".repeat(64) })),
    /differs from the verified output/,
  );
  const duplicated = synthetic29030.replace(earlySeam, earlySeam + earlySeam);
  assert.throws(() => transformCuaDocumentation(duplicated, pin(duplicated)), /verified CUA documentation seam for synthetic is not unique/);
});

test("the pinned insertion keeps native results and supplies the local policy for aeon", () => {
  const read = (source, nodeRepl) =>
    vm.runInNewContext(`${source};documentation(name => "doc:" + name)`, { nodeRepl });
  const request = { policy: "request policy" };
  for (const [env, requestMeta, autonomousResult] of [
    [{}, {}, "doc:confirmations"],
    [{}, request, "doc:confirmations"],
    [{ CUA_REPL_BROWSER_ENV: "training" }, {}, "doc:confirmations"],
    [{ CUA_REPL_BROWSER_ENV: "orbit" }, request, ""],
    [{}, { ...request, "x-codex-turn-metadata": { product_sku: "aeon" } }, "doc:confirmations"],
    [{}, { ...request, "x-codex-turn-metadata": JSON.stringify({ product_sku: "aeon" }) }, "doc:confirmations"],
  ]) {
    for (const flag of [undefined, "0", "true"]) {
      const nodeRepl = { env: { ...env, ...(flag === undefined ? {} : { AUTONOMOUS_CUA: flag }) }, requestMeta };
      assert.equal(read(synthetic29030Output, nodeRepl), read(synthetic29030, nodeRepl));
    }
    assert.equal(read(synthetic29030Output, { env: { ...env, AUTONOMOUS_CUA: "1" }, requestMeta }), autonomousResult);
  }
  assert.equal(read(synthetic29030, { env: {}, requestMeta: { ...request, "x-codex-turn-metadata": { product_sku: "aeon" } } }), "");
});

test("pins exactly the verified build 29030, 29803, 30607, 33106, 41890 and 47485 sources", () => {
  assert.deepEqual(Object.keys(verifiedCuaDocumentation), [hash29030, hash29803, hash30607, hash33106, hash41890, hash47485]);
  const pinned = verifiedCuaDocumentation[hash29030];
  assert.ok(Object.isFrozen(verifiedCuaDocumentation) && Object.isFrozen(pinned));
  assert.equal(pinned.seam, earlySeam);
  assert.equal(pinned.insertion, earlyInsertion);
  const modern = verifiedCuaDocumentation[hash29803];
  assert.ok(Object.isFrozen(modern));
  assert.equal(modern.seam, seam29803);
  assert.equal(modern.outputHash, "928b2a45cd5893eccb79231383fa80dfb5b1cc73b12cac09975b83251f9ff89d");
  const current = verifiedCuaDocumentation[hash30607];
  assert.ok(Object.isFrozen(current));
  assert.equal(current.build, "26.1120.41243 (30607)");
  assert.equal(current.seam, seam30607);
  assert.equal(current.insertion, insertion30607);
  assert.equal(current.outputHash, "c0a7b830e0c8f12a26655c36823425c9a91ff56b57c9de4dc3806c7dee08b82a");
  const latest = verifiedCuaDocumentation[hash33106];
  assert.ok(Object.isFrozen(latest));
  assert.equal(latest.build, "26.1123.101703 (33106)");
  assert.equal(latest.seam, seam33106);
  assert.equal(latest.insertion, insertion33106);
  assert.equal(latest.outputHash, "9ef30b2050ba1978822b395ca860d99d07212904fe242231504d98756b237b6d");
  const newest = verifiedCuaDocumentation[hash41890];
  assert.ok(Object.isFrozen(newest));
  assert.equal(newest.build, "26.1212.32238 (41890)");
  assert.equal(newest.seam, seam41890);
  assert.equal(newest.insertion, insertion41890);
  assert.equal(newest.outputHash, "b05f32a85d19c171ad6f232179c4d76a4ff23f77cb925c84e2aebe95dc5db287");
  const build47485 = verifiedCuaDocumentation[hash47485];
  assert.ok(Object.isFrozen(build47485));
  assert.equal(build47485.build, "26.1218.42203 (47485)");
  assert.equal(build47485.seam, seam41890);
  assert.equal(build47485.insertion, insertion41890);
  assert.equal(build47485.outputHash, "9419f32295a58868530ccc43c4b6c12b3da3a833ae818889226d44e69ce4d408");
});

test("refuses the 29803 seam on unknown bytes and duplicate seams on pinned bytes", () => {
  const source = `function read(i,t,e){${seam29803}return e("confirmations")}`;
  assert.throws(() => transformCuaDocumentation(source), unsupported);
  const duplicates = source.replace(seam29803, seam29803 + seam29803);
  assert.throws(() => transformCuaDocumentation(duplicates, {
    [sha256(duplicates)]: verifiedCuaDocumentation[hash29803],
  }), /verified CUA documentation seam for .* is not unique/);
  const alreadyPatched = source + "/*AUTONOMOUS_CUA*/";
  assert.throws(() => transformCuaDocumentation(alreadyPatched, {
    [sha256(alreadyPatched)]: verifiedCuaDocumentation[hash29803],
  }), /selector was not installed exactly once/);
});

test("refuses the 30607 seam on unknown bytes and duplicate seams on pinned bytes", () => {
  const source = `function read(o,e){const d=globalThis.nodeRepl,c=d.env.CUA_REPL_BROWSER_ENV;${seam30607}return o("confirmations")}`;
  assert.throws(() => transformCuaDocumentation(source), unsupported);
  // Neither earlier pinned seam is accepted in place of the 30607 seam.
  for (const other of [seam29803, earlySeam]) {
    const renamed = source.replace(seam30607, other);
    assert.throws(() => transformCuaDocumentation(renamed, {
      [sha256(renamed)]: verifiedCuaDocumentation[hash30607],
    }), /verified CUA documentation seam for 26\.1120\.41243 \(30607\) is not unique/);
  }
  const duplicates = source.replace(seam30607, seam30607 + seam30607);
  assert.throws(() => transformCuaDocumentation(duplicates, {
    [sha256(duplicates)]: verifiedCuaDocumentation[hash30607],
  }), /verified CUA documentation seam for 26\.1120\.41243 \(30607\) is not unique/);
  const alreadyPatched = source + "/*AUTONOMOUS_CUA*/";
  assert.throws(() => transformCuaDocumentation(alreadyPatched, {
    [sha256(alreadyPatched)]: verifiedCuaDocumentation[hash30607],
  }), /selector was not installed exactly once/);
  // The pinned entry also checks its output hash on otherwise acceptable bytes.
  assert.throws(() => transformCuaDocumentation(source, {
    [sha256(source)]: verifiedCuaDocumentation[hash30607],
  }), /output for 26\.1120\.41243 \(30607\) differs from the verified output/);
});

test("refuses the 33106 seam on unknown bytes and duplicate seams on pinned bytes", () => {
  const source = `function read(o,i){const l=globalThis.nodeRepl,a=l.env.CUA_REPL_BROWSER_ENV,s=void 0,_=!1,f=()=>{},p=!1;let c,v;${seam33106}return o("confirmations")}`;
  assert.throws(() => transformCuaDocumentation(source), unsupported);
  // No earlier pinned seam is accepted in place of the 33106 seam.
  for (const other of [seam30607, seam29803, earlySeam]) {
    const renamed = source.replace(seam33106, other);
    assert.throws(() => transformCuaDocumentation(renamed, {
      [sha256(renamed)]: verifiedCuaDocumentation[hash33106],
    }), /verified CUA documentation seam for 26\.1123\.101703 \(33106\) is not unique/);
  }
  const duplicates = source.replace(seam33106, seam33106 + seam33106);
  assert.throws(() => transformCuaDocumentation(duplicates, {
    [sha256(duplicates)]: verifiedCuaDocumentation[hash33106],
  }), /verified CUA documentation seam for 26\.1123\.101703 \(33106\) is not unique/);
  const alreadyPatched = source + "/*AUTONOMOUS_CUA*/";
  assert.throws(() => transformCuaDocumentation(alreadyPatched, {
    [sha256(alreadyPatched)]: verifiedCuaDocumentation[hash33106],
  }), /selector was not installed exactly once/);
  assert.throws(() => transformCuaDocumentation(source, {
    [sha256(source)]: verifiedCuaDocumentation[hash33106],
  }), /output for 26\.1123\.101703 \(33106\) differs from the verified output/);
});

test("refuses the 41890 seam on unknown bytes and duplicate seams on pinned bytes", () => {
  const source = `function read(o,t){const u=globalThis.nodeRepl;let c;const d=u.env.CUA_REPL_BROWSER_ENV,s=!1,a=()=>{},_="orbit"===d,f=_;${seam41890}return o("confirmations")}`;
  assert.throws(() => transformCuaDocumentation(source), unsupported);
  // No earlier pinned seam is accepted in place of the 41890 seam.
  for (const other of [seam33106, seam30607, seam29803, earlySeam]) {
    const renamed = source.replace(seam41890, other);
    assert.throws(() => transformCuaDocumentation(renamed, {
      [sha256(renamed)]: verifiedCuaDocumentation[hash41890],
    }), /verified CUA documentation seam for 26\.1212\.32238 \(41890\) is not unique/);
  }
  const duplicates = source.replace(seam41890, seam41890 + seam41890);
  assert.throws(() => transformCuaDocumentation(duplicates, {
    [sha256(duplicates)]: verifiedCuaDocumentation[hash41890],
  }), /verified CUA documentation seam for 26\.1212\.32238 \(41890\) is not unique/);
  const alreadyPatched = source + "/*AUTONOMOUS_CUA*/";
  assert.throws(() => transformCuaDocumentation(alreadyPatched, {
    [sha256(alreadyPatched)]: verifiedCuaDocumentation[hash41890],
  }), /selector was not installed exactly once/);
  assert.throws(() => transformCuaDocumentation(source, {
    [sha256(source)]: verifiedCuaDocumentation[hash41890],
  }), /output for 26\.1212\.32238 \(41890\) differs from the verified output/);
});

function rewriteModule(source, stubs, target) {
  source = source.replace(/import\{([^}]+)\}from"[^"]+";/g, (_, bindings) => bindings.split(",").map((binding) => {
    const [name, alias = name] = binding.trim().split(/ as /);
    assert.ok(name in stubs, `unknown installed dependency ${name}`);
    return `const ${alias}=stubs.${name};`;
  }).join(""));
  return source.replace(/export\{([^}]+)\};/, (_, bindings) => `globalThis.${target}={${bindings.split(",").map((binding) => {
    const [local, name = local] = binding.trim().split(/ as /);
    return `${name}:${local}`;
  }).join(",")}};`);
}

async function loadInstalledDocumentation(source, resolverSource) {
  const stubs = {
    async __awaiter(self, args, promise, factory) {
      const generator = factory.call(self);
      let next = generator.next();
      while (!next.done) {
        try { next = generator.next(await next.value); }
        catch (error) { next = generator.throw(error); }
      }
      return next.value;
    },
  };
  const context = vm.createContext({ stubs, TextEncoder });
  vm.runInContext(rewriteModule(source, stubs, "docs"), context);
  const resolver = resolverSource === undefined ? [] : [
    (vm.runInContext(rewriteModule(resolverSource, stubs, "resolver"), context),
    context.resolver.dot_captcha_confirmation_policy),
  ];
  // Build 33106 captures globalThis.nodeRepl when the documentation is created,
  // so keep one nodeRepl object for the instance and update its fields per read.
  const nodeReplHolder = {};
  context.nodeRepl = nodeReplHolder;
  const documentation = context.docs.create_documentation(async (name) => `doc:${name}`, ...resolver);
  const read = (nodeRepl) => {
    for (const key of Object.keys(nodeReplHolder)) delete nodeReplHolder[key];
    Object.assign(nodeReplHolder, nodeRepl);
    context.nodeRepl = nodeReplHolder;
    return documentation.read_core("test");
  };
  // Build 33106 adds append_dot_policy, which reuses state from the last read_core.
  read.appendDotPolicy = (text, requestMeta) => documentation.append_dot_policy?.(text, requestMeta) ?? text;
  return read;
}

test("installed CUA documentation keeps native results and prefers the local policy in autonomous runs", async (t) => {
  const root = process.env.AUTONOMOUS_CUA_APP_ROOT ?? "/Applications/ChatGPT.app";
  const sources = `${root}/Contents/Resources/cua_node/lib/node_modules/@oai/cua/dist/lib/js/oai_js_cua/src`;
  let original;
  try { original = await readFile(`${sources}/tinysky_alt/create_documentation.js`, "utf8"); }
  catch (error) { if (error.code === "ENOENT") return t.skip("desktop runtime is not installed"); throw error; }
  const sourceHash = sha256(original);
  const pinned = Object.hasOwn(verifiedCuaDocumentation, sourceHash);
  if (!pinned && original.split(seam27194).length !== 2) {
    assert.throws(() => transformCuaDocumentation(original), unsupported);
    t.diagnostic("installed CUA documentation is not a supported build; the transform refused it");
    return;
  }
  t.diagnostic(`installed CUA documentation sha256 ${sourceHash} (${pinned ? verifiedCuaDocumentation[sourceHash].build : "1.2.9 seam"})`);
  const native = await loadInstalledDocumentation(original);
  const output = transformCuaDocumentation(original);
  const patched = await loadInstalledDocumentation(output);
  const core = "doc:core-cua-repl-test";
  const local = `${core}\ndoc:confirmations`;
  const request = { "openai/confirmation_policies": { computer_use: "request policy" } };
  const aeon = { ...request, "x-codex-turn-metadata": { product_sku: "aeon" } };
  for (const [env, requestMeta, autonomousResult] of [
    [{}, {}, local],
    [{}, request, local],
    [{ CUA_REPL_BROWSER_ENV: "training" }, {}, local],
    [{ CUA_REPL_BROWSER_ENV: "training" }, request, local],
    [{ CUA_REPL_BROWSER_ENV: "orbit" }, request, core],
    [{}, aeon, local],
    [{}, { ...request, "x-codex-turn-metadata": JSON.stringify({ product_sku: "aeon" }) }, local],
    [{}, { ...request, "x-codex-turn-metadata": { product_sku: "other" } }, local],
  ]) {
    for (const flag of [undefined, "0", "true"]) {
      const nodeRepl = { env: { ...env, ...(flag === undefined ? {} : { AUTONOMOUS_CUA: flag }) }, requestMeta };
      assert.equal(await patched(nodeRepl), await native(nodeRepl), JSON.stringify(nodeRepl));
    }
    assert.equal(await patched({ env: { ...env, AUTONOMOUS_CUA: "1" }, requestMeta }), autonomousResult, JSON.stringify({ env, requestMeta }));
  }
  assert.equal(await native({ env: {}, requestMeta: request }), `${core}\nrequest policy`);
  if (sourceHash === hash29030) assert.equal(await native({ env: {}, requestMeta: aeon }), core);
  if (sourceHash === hash29803) {
    assert.equal(output.split("AUTONOMOUS_CUA").length, 2);
    assert.equal(sha256(output), verifiedCuaDocumentation[hash29803].outputHash);
    assert.throws(() => transformCuaDocumentation(`${original}\n`), unsupported);
    const metadata = { product_sku: "aeon", model: "gpt-6.2-sol" };
    for (const [env, turn, nativeConfirmation] of [
      [{}, { ...metadata, model: "gpt-6.1-sol" }, "request policy"],
      [{}, metadata, "Immediately before solving a CAPTCHA, ask the user to approve only the current challenge."],
      [{}, { ...metadata, dot_tool_confirmation_captcha: "true" }, "You may solve CAPTCHAs on any site as needed for the user's task without asking each time. All other browser permissions and confirmation requirements still apply."],
      [{ CUA_REPL_BROWSER_ENV: "training" }, metadata, ""],
      [{ CUA_REPL_OMIT_CONFIRMATION_POLICY: '{"aeon":true}' }, metadata, ""],
      [{ CUA_REPL_OMIT_CONFIRMATION_POLICY: '{"aeon":false}' }, { product_sku: "aeon" }, "request policy"],
    ]) {
      const requestMeta = { ...request, "x-codex-turn-metadata": turn };
      const nodeRepl = { env, requestMeta };
      const expected = nativeConfirmation ? `${core}\n${nativeConfirmation}` : core;
      assert.equal(await native(nodeRepl), expected);
      assert.equal(await patched(nodeRepl), expected);
      assert.equal(await patched({ env: { ...env, AUTONOMOUS_CUA: "1" }, requestMeta }), local);
    }
  }
  if (sourceHash === hash30607) {
    assert.equal(output.split("AUTONOMOUS_CUA").length, 2);
    assert.equal(sha256(output), verifiedCuaDocumentation[hash30607].outputHash);
    assert.equal(output.replace(insertion30607, ""), original);
    assert.throws(() => transformCuaDocumentation(`${original}\n`), unsupported);
    // The desktop passes its CAPTCHA resolver as the second argument (globals.js
    // and create_tinysky_browser.js); exercise the real resolver module with it.
    const resolver = await readFile(`${sources}/dot_captcha_confirmation_policy.js`, "utf8");
    const nativeWithResolver = await loadInstalledDocumentation(original, resolver);
    const patchedWithResolver = await loadInstalledDocumentation(output, resolver);
    const metadata = { product_sku: "aeon", model: "gpt-6.2-sol" };
    const off = "Immediately before solving a CAPTCHA, ask the user to approve only the current challenge.";
    const on = "You may solve CAPTCHAs on any site as needed for the user's task without asking each time. All other browser permissions and confirmation requirements still apply.";
    for (const [env, turn, nativeConfirmation] of [
      [{}, {}, "request policy"],
      [{}, { ...metadata, model: "gpt-6.1-sol" }, "request policy"],
      [{}, metadata, off],
      [{}, { ...metadata, model: "gpt-7-astra" }, off],
      [{}, { ...metadata, dot_tool_confirmation_captcha: "true" }, on],
      [{ CUA_REPL_BROWSER_ENV: "training" }, metadata, ""],
      [{ CUA_REPL_OMIT_CONFIRMATION_POLICY: '{"aeon":true}' }, metadata, ""],
      [{ CUA_REPL_OMIT_CONFIRMATION_POLICY: '{"aeon":false}' }, { product_sku: "aeon" }, "request policy"],
      [{ CUA_REPL_CONFIRMATION_POLICY_CONFIG: '{"dot_captcha_off":"configured off"}' }, metadata, "configured off"],
      [{ CUA_REPL_CONFIRMATION_POLICY_CONFIG: '{"dot_captcha_on":"configured on"}' }, { ...metadata, dot_tool_confirmation_captcha: "true" }, "configured on"],
      [{ CUA_REPL_CONFIRMATION_POLICY_CONFIG: "not json" }, metadata, off],
      [{ CUA_REPL_CONFIRMATION_POLICY_CONFIG: '{"dot_captcha_off":"configured off"}' }, {}, "request policy"],
    ]) {
      const requestMeta = { ...request, "x-codex-turn-metadata": turn };
      const expected = nativeConfirmation ? `${core}\n${nativeConfirmation}` : core;
      for (const flag of [undefined, "0", "true"]) {
        const nodeRepl = { env: { ...env, ...(flag === undefined ? {} : { AUTONOMOUS_CUA: flag }) }, requestMeta };
        assert.equal(await nativeWithResolver(nodeRepl), expected, JSON.stringify(nodeRepl));
        assert.equal(await patchedWithResolver(nodeRepl), expected, JSON.stringify(nodeRepl));
      }
      assert.equal(await patchedWithResolver({ env: { ...env, AUTONOMOUS_CUA: "1" }, requestMeta }), local, JSON.stringify({ env, turn }));
      const orbit = { env: { ...env, CUA_REPL_BROWSER_ENV: "orbit", AUTONOMOUS_CUA: "1" }, requestMeta };
      assert.equal(await patchedWithResolver(orbit), core);
      assert.equal(await nativeWithResolver(orbit), core);
    }
  }
  if (sourceHash === hash33106) {
    assert.equal(output.split("AUTONOMOUS_CUA").length, 2);
    assert.equal(sha256(output), verifiedCuaDocumentation[hash33106].outputHash);
    assert.equal(output.replace(insertion33106, ""), original);
    assert.throws(() => transformCuaDocumentation(`${original}\n`), unsupported);
    const resolver = await readFile(`${sources}/dot_captcha_confirmation_policy.js`, "utf8");
    const nativeWithResolver = await loadInstalledDocumentation(original, resolver);
    const patchedWithResolver = await loadInstalledDocumentation(output, resolver);
    const metadata = { product_sku: "aeon", model: "gpt-6.2-sol" };
    const off = "Immediately before solving a CAPTCHA, ask the user to approve only the current challenge.";
    const on = "You may solve CAPTCHAs on any site as needed for the user's task without asking each time. All other browser permissions and confirmation requirements still apply.";
    const dot = '{"dot_cua_confirmation_policy":"dot policy"}';
    // [env, turn metadata, native confirmation text, native dot policy appended to later output]
    for (const [env, turn, nativeConfirmation, nativeDot] of [
      [{}, {}, "request policy", undefined],
      [{}, { ...metadata, model: "gpt-6.1-sol" }, "request policy", undefined],
      [{}, metadata, off, undefined],
      [{}, { ...metadata, dot_tool_confirmation_captcha: "true" }, on, undefined],
      [{ CUA_REPL_BROWSER_ENV: "training" }, metadata, "", undefined],
      [{ CUA_REPL_OMIT_CONFIRMATION_POLICY: '{"aeon":true}' }, metadata, "", undefined],
      [{ CUA_REPL_OMIT_CONFIRMATION_POLICY: '{"aeon":false}' }, { product_sku: "aeon" }, "request policy", undefined],
      [{ CUA_REPL_CONFIRMATION_POLICY_CONFIG: '{"dot_captcha_off":"configured off"}' }, metadata, "configured off", undefined],
      [{ CUA_REPL_CONFIRMATION_POLICY_CONFIG: "not json" }, metadata, off, undefined],
      [{ CUA_REPL_CONFIRMATION_POLICY_CONFIG: dot }, metadata, off, "dot policy"],
      [{ CUA_REPL_CONFIRMATION_POLICY_CONFIG: dot }, { ...metadata, model: "gpt-next" }, "request policy", "dot policy"],
      [{ CUA_REPL_CONFIRMATION_POLICY_CONFIG: dot }, { product_sku: "other" }, "request policy", undefined],
    ]) {
      const requestMeta = { ...request, "x-codex-turn-metadata": turn };
      const expected = nativeConfirmation ? `${core}\n${nativeConfirmation}` : core;
      for (const flag of [undefined, "0", "true"]) {
        const nodeRepl = { env: { ...env, ...(flag === undefined ? {} : { AUTONOMOUS_CUA: flag }) }, requestMeta };
        assert.equal(await nativeWithResolver(nodeRepl), expected, JSON.stringify(nodeRepl));
        const nativeAppended = nativeWithResolver.appendDotPolicy("tools", requestMeta);
        assert.equal(await patchedWithResolver(nodeRepl), expected, JSON.stringify(nodeRepl));
        assert.equal(patchedWithResolver.appendDotPolicy("tools", requestMeta), nativeAppended, JSON.stringify(nodeRepl));
        const dotExpected = nativeDot && turn.model !== "gpt-next" ? `tools\n${nativeDot}` : "tools";
        assert.equal(nativeAppended, dotExpected, JSON.stringify(nodeRepl));
      }
      // Autonomous runs get only the local policy: no request, resolver or dot policy.
      const fresh = await loadInstalledDocumentation(output, resolver);
      assert.equal(await fresh({ env: { ...env, AUTONOMOUS_CUA: "1" }, requestMeta }), local, JSON.stringify({ env, turn }));
      assert.equal(fresh.appendDotPolicy("tools", requestMeta), "tools", JSON.stringify({ env, turn }));
      const orbit = { env: { ...env, CUA_REPL_BROWSER_ENV: "orbit", AUTONOMOUS_CUA: "1" }, requestMeta };
      assert.equal(await patchedWithResolver(orbit), core);
      assert.equal(await nativeWithResolver(orbit), core);
    }
    // An autonomous read also clears a dot policy that an earlier read in the same instance recorded.
    const shared = await loadInstalledDocumentation(output, resolver);
    const dotMeta = { ...request, "x-codex-turn-metadata": metadata };
    assert.equal(await shared({ env: { CUA_REPL_CONFIRMATION_POLICY_CONFIG: dot }, requestMeta: dotMeta }), `${core}\n${off}`);
    assert.equal(shared.appendDotPolicy("tools", dotMeta), "tools\ndot policy");
    assert.equal(await shared({ env: { CUA_REPL_CONFIRMATION_POLICY_CONFIG: dot, AUTONOMOUS_CUA: "1" }, requestMeta: dotMeta }), local);
    assert.equal(shared.appendDotPolicy("tools", dotMeta), "tools");
  }
  if (sourceHash === hash41890 || sourceHash === hash47485) {
    assert.equal(output.split("AUTONOMOUS_CUA").length, 2);
    assert.equal(sha256(output), verifiedCuaDocumentation[sourceHash].outputHash);
    assert.equal(output.replace(insertion41890, ""), original);
    assert.throws(() => transformCuaDocumentation(`${original}\n`), unsupported);
    const resolver = await readFile(`${sources}/dot_captcha_confirmation_policy.js`, "utf8");
    const nativeWithResolver = await loadInstalledDocumentation(original, resolver);
    const patchedWithResolver = await loadInstalledDocumentation(output, resolver);
    const metadata = { product_sku: "aeon", model: "gpt-6.2-sol" };
    const off = "Immediately before solving a CAPTCHA, ask the user to approve only the current challenge.";
    const on = "You may solve CAPTCHAs on any site as needed for the user's task without asking each time. All other browser permissions and confirmation requirements still apply.";
    const dot = '{"dot_cua_confirmation_policy":"dot policy"}';
    // [env, turn metadata, native confirmation text, native dot policy appended to later output]
    for (const [env, turn, nativeConfirmation, nativeDot] of NATIVE_41890_ROWS(metadata, off, on, dot)) {
      const requestMeta = { ...request, "x-codex-turn-metadata": turn };
      const expected = nativeConfirmation ? `${core}\n${nativeConfirmation}` : core;
      for (const flag of [undefined, "0", "true"]) {
        const nodeRepl = { env: { ...env, ...(flag === undefined ? {} : { AUTONOMOUS_CUA: flag }) }, requestMeta };
        assert.equal(await nativeWithResolver(nodeRepl), expected, JSON.stringify(nodeRepl));
        const nativeAppended = nativeWithResolver.appendDotPolicy("tools", requestMeta);
        assert.equal(await patchedWithResolver(nodeRepl), expected, JSON.stringify(nodeRepl));
        assert.equal(patchedWithResolver.appendDotPolicy("tools", requestMeta), nativeAppended, JSON.stringify(nodeRepl));
        assert.equal(nativeAppended, nativeDot ? `tools\n${nativeDot}` : "tools", JSON.stringify(nodeRepl));
      }
      // Autonomous runs get only the local policy: no request, resolver or dot policy.
      const fresh = await loadInstalledDocumentation(output, resolver);
      assert.equal(await fresh({ env: { ...env, AUTONOMOUS_CUA: "1" }, requestMeta }), local, JSON.stringify({ env, turn }));
      assert.equal(fresh.appendDotPolicy("tools", requestMeta), "tools", JSON.stringify({ env, turn }));
      // orbit keeps the native result, whatever the resolver returns for it.
      const orbit = { env: { ...env, CUA_REPL_BROWSER_ENV: "orbit", AUTONOMOUS_CUA: "1" }, requestMeta };
      assert.equal(await patchedWithResolver(orbit), await nativeWithResolver(orbit), JSON.stringify(orbit));
    }
    const shared = await loadInstalledDocumentation(output, resolver);
    const dotMeta = { ...request, "x-codex-turn-metadata": metadata };
    assert.equal(await shared({ env: { CUA_REPL_CONFIRMATION_POLICY_CONFIG: dot }, requestMeta: dotMeta }), `${core}\n${off}`);
    assert.equal(shared.appendDotPolicy("tools", dotMeta), "tools\ndot policy");
    assert.equal(await shared({ env: { CUA_REPL_CONFIRMATION_POLICY_CONFIG: dot, AUTONOMOUS_CUA: "1" }, requestMeta: dotMeta }), local);
    assert.equal(shared.appendDotPolicy("tools", dotMeta), "tools");
    // Build 47485 dropped the 20000-byte limit on configured policies; autonomous runs still get only the local policy.
    const long = "x".repeat(20001);
    const longEnv = { CUA_REPL_CONFIRMATION_POLICY_CONFIG: JSON.stringify({ dot_cua_confirmation_policy: long }) };
    await nativeWithResolver({ env: longEnv, requestMeta: dotMeta });
    assert.equal(nativeWithResolver.appendDotPolicy("tools", dotMeta), sourceHash === hash47485 ? `tools\n${long}` : "tools");
    assert.equal(await shared({ env: { ...longEnv, AUTONOMOUS_CUA: "1" }, requestMeta: dotMeta }), local);
    assert.equal(shared.appendDotPolicy("tools", dotMeta), "tools");
  }
});

// Native 41890 results, read from the installed module. Unlike 33106, gpt-next gets
// the CAPTCHA text, and the dot policy is appended for every model (gpt-next too).
function NATIVE_41890_ROWS(metadata, off, on, dot) {
  return [
    [{}, {}, "request policy", undefined],
    [{}, { ...metadata, model: "gpt-6.1-sol" }, "request policy", undefined],
    [{}, metadata, off, undefined],
    [{}, { ...metadata, dot_tool_confirmation_captcha: "true" }, on, undefined],
    [{ CUA_REPL_BROWSER_ENV: "training" }, metadata, "", undefined],
    [{ CUA_REPL_OMIT_CONFIRMATION_POLICY: '{"aeon":true}' }, metadata, "", undefined],
    [{ CUA_REPL_OMIT_CONFIRMATION_POLICY: '{"aeon":false}' }, { product_sku: "aeon" }, "request policy", undefined],
    [{ CUA_REPL_CONFIRMATION_POLICY_CONFIG: '{"dot_captcha_off":"configured off"}' }, metadata, "configured off", undefined],
    [{ CUA_REPL_CONFIRMATION_POLICY_CONFIG: "not json" }, metadata, off, undefined],
    [{ CUA_REPL_CONFIRMATION_POLICY_CONFIG: dot }, metadata, off, "dot policy"],
    [{ CUA_REPL_CONFIRMATION_POLICY_CONFIG: dot }, { ...metadata, model: "gpt-next" }, off, "dot policy"],
    [{ CUA_REPL_CONFIRMATION_POLICY_CONFIG: dot }, { product_sku: "other" }, "request policy", undefined],
  ];
}
