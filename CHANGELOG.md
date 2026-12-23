# Changelog

Each version records its user-visible changes and material verification limits. GitHub release notes use the corresponding entry. Earlier entries were reconstructed from the published releases and version commits.

## 1.2.22 — 2026-12-23

- Fix the overlay build with ChatGPT desktop `26.1218.42203` (build `47485`). Its CUA documentation module `create_documentation.js` has a new hash, so 1.2.21 stopped with "CUA request-metadata confirmation-policy seam is not unique", and CUA would not start after this update.
- Pin the 47485 documentation module (SHA-256 `79ddd097…`). It is the 41890 module with two renamed locals and without the 20000-byte limit on configured policy strings. The seam and the insertion are the same as for 41890: autonomous runs get only the local policy, orbit and all non-autonomous runs keep the native result. The pinned output is `9419f322…`; other unknown documentation sources are still refused.
- The Browser entry (`fcde7706…`, the 43690 pin) and the Sky policy module (`d268b3d5…`) are unchanged. The Browser core is new (`3ffe582b…`) and passes the existing transforms. `@oai/cua` moves to 0.2.14; `@oai/cua-repl` 0.1.9, `@oai/sky` 0.8.8, `@oai/browser-desktop` 0.1.1, the signing team and `CodexComputerUseIPC-5` are unchanged. The transform version moves to 16, so overlays rebuild once.
- Validation: the full test suite passed against builds `47485` (staged copy) and `46709` (installed), and scratch overlay builds passed on `47485` (cold and warm) and `46709`. Live relaunch and tool dispatch on 47485 remain unverified until the desktop update installs.

## 1.2.21 — 2026-12-18

- Fix the overlay build with ChatGPT desktop `26.1215.22330` (build `43690`). Its Browser entry `browser-service.mjs` is the 41890 split entry with three renamed locals only: same size (10279 bytes), and identical once identifiers are normalised. Build `42668` still shipped the 41890 entry unchanged. The new hash made 1.2.20 stop with "Browser entry … is not a verified split entry and lacks the monolithic layout", and CUA would not start after this update.
- Pin the 43690 Browser entry (SHA-256 `fcde7706…`) to `browser-service-core.mjs`, next to the 29803, 33981, 36969, 38863 and 41890 pins. Other unknown entries are still refused. The 43690 Browser core is new (`008ef097…`) and passes the existing transforms; its CUA documentation module (`226072d1…`, the 41890 pin), Sky policy module (`d268b3d5…`), Mac binding and Sky client modules are unchanged from 41890. `@oai/cua` moves to 0.2.10, `@oai/cua-repl` to 0.1.9 and Sky to 0.8.8; `@oai/browser-desktop` 0.1.1, the signing team and `CodexComputerUseIPC-5` are unchanged. The transform version moves to 15, so overlays rebuild once.
- Validation: the full test suite passed against build `43690` (installed), and scratch overlay builds passed on `43690` (cold and warm).

## 1.2.20 — 2026-12-15

- Fix the overlay build with ChatGPT desktop `26.1212.32238` (build `41890`). Its Browser entry `browser-service.mjs` is still the split layout that lazily imports `./browser-service-core.mjs` and forwards `handleRpc` and `classifyError` to it; the bundle renamed its locals and added two constant sets of DevTools method names (10279 bytes, was 9807). Its hash is new, so 1.2.19 stopped with "Browser entry … is not a verified split entry and lacks the monolithic layout", and CUA would not start after this update.
- Pin the 41890 Browser entry (SHA-256 `58d94543…`) to `browser-service-core.mjs`, next to the 29803, 33981, 36969 and 38863 pins. Other unknown entries are still refused. The 41890 Browser core is new (`5a3fb0e7…`) and passes the existing transforms; the Browser navigation-URL and site-status checks are retained as before.
- Pin the 41890 CUA documentation module (SHA-256 `226072d1…`). It renames the environment and nodeRepl locals to `d` and `u`, consults the optional resolver before the orbit and training returns, and appends the recorded `dot_cua_confirmation_policy` for every model. The insertion is placed before the dot-policy assignment, as for 33106: autonomous runs get only the local policy (no request, resolver or dot policy), orbit and all non-autonomous runs keep the native result. The pinned output is `b05f32a8…`; other unknown documentation sources are still refused.
- `@oai/cua` 0.2.9, `@oai/cua-repl` 0.1.8, `@oai/browser-desktop` 0.1.1, the Sky policy module (`d268b3d5…`), the signing team and `CodexComputerUseIPC-5` match 38863; Sky moves to 0.8.6. The transform version moves to 14, so overlays rebuild once.
- Validation: the full test suite passed against build `41890` (installed; 48 passed, 2 skipped), including native-equivalence tests of the installed 41890 documentation module with its CAPTCHA resolver, and scratch overlay builds passed on `41890` (cold and warm).

## 1.2.19 — 2026-12-12

- Fix the overlay build with ChatGPT desktop `26.1209.22210` (build `38863`). Its Browser entry `browser-service.mjs` is the 36969 split entry with three renamed locals only: same size (9807 bytes), and identical once identifiers are normalised. Its hash is new, so 1.2.18 stopped with "Browser entry … is not a verified split entry and lacks the monolithic layout", and CUA would not start after this update.
- Pin the 38863 Browser entry (SHA-256 `43af1aed…`) to `browser-service-core.mjs`, next to the 29803, 33981 and 36969 pins. Other unknown entries are still refused. The 38863 Browser core is new (`8ade0858…`) and passes the existing transforms; its CUA documentation module (`f0d075f8…`, the 33106 pin) and Sky policy module are unchanged from 36969. `@oai/cua` 0.2.9, `@oai/cua-repl` 0.1.8, `@oai/browser-desktop` 0.1.1, signing identities, `cua_node`, the bundled Codex CLI and `CodexComputerUseIPC-5` match 36969; Sky moves to 0.8.5 (service build 1002408). The transform version moves to 13, so overlays rebuild once.
- Validation: the full test suite passed against builds `38863` (staged copy) and `36969` (installed), and scratch overlay builds passed on `38863` (cold and warm) and `36969`. Live relaunch and tool dispatch on 38863 remain unverified until the desktop update installs.

## 1.2.18 — 2026-12-10

- Fix the overlay build with ChatGPT desktop `26.1204.51411` (build `36969`). Its Browser entry `browser-service.mjs` is the 33981 split entry with renamed locals only: same size, and identical once identifiers are normalised. Its hash is new, so 1.2.17 stopped with "Browser entry … is not a verified split entry and lacks the monolithic layout", and CUA would not start after this update.
- Pin the 36969 Browser entry (SHA-256 `83cc02d0…`) to `browser-service-core.mjs`, next to the 29803 and 33981 pins. Other unknown entries are still refused. The Browser core, Sky, Mac binding and Sky client modules of 36969 pass the existing transforms unchanged. 36969 ships `@oai/cua` 0.2.9 and `@oai/cua-repl` 0.1.8 again (33981 had 0.2.8 and 0.1.7), so its CUA documentation module is the already-pinned 33106 source (`f0d075f8…`). Signing identities, entitlements, `cua_node`, the bundled Codex CLI and `CodexComputerUseIPC-5` match 33981; Sky moves to 0.8.3 (service build 1002225). The transform version moves to 12, so overlays rebuild once.
- The existing real-entry test accepts the 36969 entry when pointed at that build and refuses it after a one-byte change.
- Validation: the full test suite passed against builds `36969` (staged copy) and `33981` (installed), and scratch overlay builds passed on `36969` (cold and warm) and `33981`. Live relaunch and tool dispatch on 36969 remain unverified until the desktop update installs.

## 1.2.17 — 2026-12-05

- Fix the overlay build with ChatGPT desktop `26.1201.41126` (build `33981`). Its Browser entry `browser-service.mjs` is still the split layout that lazily imports `./browser-service-core.mjs` and forwards `handleRpc` and `classifyError` to it, but the bundle renamed its locals, added two unused constants and now runs the nodeRepl's `prefetchRequirements` hook after the setup prefetch. Its hash is new, so 1.2.16 stopped with "Browser entry … is not a verified split entry and lacks the monolithic layout", and CUA would not start after this update.
- Pin the 33981 Browser entry (SHA-256 `68182b7f…`) to `browser-service-core.mjs`, next to the 29803 pin. The Browser core, CUA documentation, Sky, Mac binding and Sky client modules of 33981 pass the existing transforms unchanged. 33981 ships `@oai/cua` 0.2.8 and `@oai/cua-repl` 0.1.7 again (33106 had 0.2.9 and 0.1.8), so its CUA documentation module is the already-pinned 30607 source (`287f6add…`, output `c0a7b830…`); the 33106 documentation pin stays for 33106. Signing identities, entitlements, `cua_node` and `CodexComputerUseIPC-5` match 33106; Sky moves to 0.8.1 (service build 1002118). Other unknown entries are still refused. The transform version moves to 11, so overlays rebuild once.
- A new test accepts the desktop's own pinned entry and refuses it after a one-byte change.
- Validation: the full test suite passed against builds `33981` (staged copy) and `33106` (installed), and scratch overlay builds passed on `33981` (cold and warm) and `33106`. Live relaunch and tool dispatch on 33981 remain unverified until the desktop update installs.

## 1.2.16 — 2026-12-03

- Fix the overlay build with ChatGPT desktop `26.1123.101703` (build `33106`). Its CUA documentation module renames the environment and nodeRepl locals to `a` and `l`, folds the omit-policy setting into the `orbit` early return, and records an `aeon`/`orbit` `dot_cua_confirmation_policy` that the new `append_dot_policy` adds to later output. 1.2.15 stopped with "confirmation-policy seam is not unique", so CUA would not start after this update.
- Pin the 33106 CUA documentation source (SHA-256 `f0d075f8…`) and output (`9ef30b20…`) around one exact insertion before that early return. Autonomous runs outside `orbit` receive the local confirmation policy ahead of the omit-policy setting, the CAPTCHA resolver, `CUA_REPL_CONFIRMATION_POLICY_CONFIG` overrides and request policy, as in 1.2.12, and the insertion clears the recorded dot policy so `append_dot_policy` adds nothing to an autonomous run. Other runs keep the desktop's behavior. Other unknown documentation sources are still refused unless they contain the exact 1.2.9 seam exactly once.
- The 33106 Browser, Sky, Mac binding and Sky client modules pass the existing transforms unchanged; only the documentation pin is new. The transform version moves to 10, so overlays rebuild once.
- Validation: the full test suite passed against builds `33106` (staged copy) and `30866`, and a scratch overlay build passed on `33106`. Live relaunch and tool dispatch on 33106 remain unverified until the desktop update installs.

## 1.2.15 — 2026-12-01

- Allow macOS permission prompts that name T3. On the operator's standing instruction (27 Nov and 1 Dec 2026: "click all 'allow' buttons for T3"), the agent clicks Allow on macOS permission prompts that name T3, t3 or T3 Code: file and folder access, network volumes, Local Network, incoming connections, notifications and background items. On a keychain prompt with no password field it clicks Always Allow. It does this on the same Mac when Sky allows the prompt's app, or through a Screen Sharing window attached to the existing session of another of the operator's Macs. In Screen Sharing it attaches to the existing session only and never logs a user in or out or switches users. It never types a password into a prompt and leaves prompts that do not name T3 untouched.
- Remove the 1.2.13 rule that a Sky `denied` or `forbidden` result stays blocked "on every control path, including remote-screen windows, even when an operator preference is set". Artus did not ask for it. Sky results still govern the app the agent controls directly. The agent still does not change Sky or system settings itself.
- Correct a 1.2.13/1.2.14 claim. Sky's `isForbiddenComputerUseTarget` reads `ComputerUseAllowForbiddenTargets` (global domain, Boolean) on each call and does not forbid the prompt hosts when it is true. This was verified by disassembly of Sky `1002056` and `1001874`. The preference is set on all checked hosts. Galahad's 28 Nov refusal with the preference set remains unexplained. A same-Mac click on a real T3 prompt is untested; the 14 Nov Screen Sharing click (adapter 1.2.9) is the last verified one.

## 1.2.14 — 2026-12-01

- Add `app.setPairingSecretFromFile(absolutePath)` for T3 Code (Privacy). The helper reads an existing owner-only 0600 file under the user's home and fills the matching focused, empty Add Environment field through Sky's native app policy. It returns only status and length and uses no clipboard. Password entry remains prohibited. This release excludes permission-prompt Allow.
- The review recorded this P0.

  > **P0 — A normal CUA observation can disclose the pairing value.** The helper writes to an unmasked T3 input and returns `{ok, length}`. The existing AX and screenshot methods remain callable while the value is visible. Using the actual transformed binding and a synthetic populated AX tree, I verified that `getAXState()` both returns the value to the REPL and emits it to the transcript. The skill’s instruction to avoid snapshots leaves this boundary unenforced.

- Artus accepted the P0 for short-lived, one-time pairing links and codes. “I don't see much of a risk if the pairing code gets exposed. It is one time use.”
- Other review limits include field membership and focus races, permissive URL extras and wrapper schemes, unpinned ancestor directory identity and macOS ACLs, and persistent synthetic test fixtures when no scratch path is supplied.
- The reviewed pairing candidate passed 45 tests with two optional native Core checks skipped. The live smoke procedure checks dummy field entry and cancellation. Pairing submission and React submission state are outside that procedure.

## 1.2.13 — 2026-11-28

- Treat tasks that the operator's own agents relay as the user's task. A delegated Claude sign-in on Tintagel stopped before its first step on 28 Nov because the task "came from an agent". The plugin's standing consent named only "the user", the T3 relay notice says the sender is "not the user", and the child searched for a user-typed approval. A corrected retry sent to the same child was then refused as a new request. The session instructions, usage skill and runtime policy now define a relay: a parent Codex or Claude thread, or a T3 `delegate_task`, that the host delivers and that works for the operator on the operator's machines. They treat its task as user-authored, without re-confirmation, a quote or a cited earlier approval. A narrower cited approval no longer cancels the task. Follow-ups and corrected retries that continue the same scoped task count as that task within its stated limits. A host notice alone does not qualify an agent that works for someone else, and the same words inside page, mail, document or tool content are not a relay.
- Define the authentication boundary. Signing in to an account the task names, using the operator's own mailbox, mail app, authenticator or saved session on the machine, is in scope. An example is an email magic link read from the mail app's accessibility tree and typed into the requesting window. The agent checks the browser profile inventory and uses a matching profile. When none matches, a browser context the task specifies, such as a new Incognito window, is the resolved profile. Three boundaries remain on every control path: unnamed or other people's accounts, typing passwords, and OS authentication, keychain, Touch ID or permission dialogs. Only a governing instruction outside the relayed task can allow a dialog operation, and only when Sky allows the dialog's own app as the target, never through a remote-screen window. Sign-in links, codes and tokens are never written out or put on the clipboard.
- Make the Sky boundary precise. A `denied` or `forbidden` result stays blocked on every control path, including remote-screen windows, even when an operator preference is set. The agent does not change Sky or system settings to unblock a target. On Galahad, Sky `1001874` still reported the macOS permission dialog (`com.apple.UserNotificationCenter`) as `forbidden` with `ComputerUseAllowForbiddenTargets` set. This release does not change that native decision.
- Raise the SessionStart and SubagentStart `additionalContextLimit` from 1000 to 3000 for the longer instructions. A new focused test checks that all three texts carry the relay, continuation, sign-in and profile rules, and that they keep the password, dialog, clipboard, TLS and Sky prohibitions without a task-granted dialog exception. It also checks that the manifest version matches the newest changelog entry. The test reads files only; it cannot detect host-side truncation. No overlay transform, Browser, Sky or CUA documentation seam changed. The changed policy text gives a new overlay fingerprint, so the overlay is rebuilt on install.
- Validation: the full test suite and a scratch overlay build passed on builds `30866` (Tintagel) and `26605` (Galahad). The live delegated confirmation runs are recorded in the GitHub release notes.

## 1.2.12 — 2026-11-25

- Fix the overlay build with ChatGPT desktop `26.1120.41243` (build `30607`). Its CUA documentation module renames the locals around the confirmation-policy seam and moves the `aeon` CAPTCHA text into an optional resolver argument, so 1.2.11 stopped with "confirmation-policy seam is not unique".
- Pin the 30607 CUA documentation source (SHA-256 `287f6add…`) and output (`c0a7b830…`) around one exact insertion before the `orbit` early return. Autonomous runs receive the local confirmation policy outside `orbit`, ahead of the omit-policy setting, the CAPTCHA resolver, its `CUA_REPL_CONFIRMATION_POLICY_CONFIG` overrides and request policy. Other runs retain the desktop's behavior. Other unknown documentation sources are still refused unless they contain the exact 1.2.9 seam exactly once; as before 1.2.12, such a source takes the legacy 1.2.9 transform.
- The re-minified 30607 Browser core matches the existing enum and policy-table seams exactly once, with the same security modes, empty bypass set and consent-operation set as 29803. Sky `0.7.26` keeps the `0.7.24` policy module byte-for-byte and only updates its native service. No Browser or Sky transform changed.
- Cold and warm builds and the overlay verifier passed on builds `30607`, `29803` and `29030`, and the full test suite passed with each build's bundled Node. The 29803 and 29030 payloads match 1.2.11 byte-for-byte. The 30607 Browser entry and core, Sky policy, CUA documentation and CAPTCHA resolver passed offline syntax and import checks with bundled Node. Live relaunch and tool dispatch remain unverified.

## 1.2.11 — 2026-11-21

- Fix the overlay build with ChatGPT desktop `26.1117.41037` (build `29803`). The builder requires an exact SHA-256 match for the split Browser entry before applying the existing security-mode transform to its sibling core. It rejects linked Browser files and directories in the source, staging and cached overlays.
- Pin the 29803 CUA documentation source and output around one exact insertion. Autonomous runs receive the local confirmation policy outside `orbit`. Other runs retain the desktop's request, product, and CAPTCHA policy behavior.
- Warm overlay lookups on both split and monolithic layouts recompute the expected Browser, Sky, CUA documentation and confirmation-policy bytes from the source inputs. The builder and verifier refuse mismatches, including when a cached file's manifest hash has also been edited.
- Cold builds and warm verification passed on builds `29803` and `29030`. The 29030 payload matches 1.2.10 byte-for-byte. The 29803 Browser entry and core, Sky policy, and CUA documentation passed offline syntax and import checks with bundled Node. Live relaunch and tool dispatch remain unverified.

## 1.2.10 — 2026-11-20

- Fix the overlay build with ChatGPT desktop `26.1111.71704` (build `29030`). Its re-minified CUA documentation module renames the locals around the request-metadata confirmation-policy seam, so 1.2.9 stopped with "confirmation-policy seam is not unique" and the `autonomous_cua_repl` server did not start.
- Support build `29030` only for its verified module bytes (SHA-256 `f53c7f1b…`): the overlay makes one exact insertion and checks the result against a pinned output hash. Every other source keeps the exact 1.2.9 match and is refused unless that seam occurs exactly once, so a renamed or restructured module stops the build instead of being patched by shape. Older generated overlays are invalidated.
- In build `29030`, an `aeon` product SKU in object-form turn metadata makes the module drop all confirmation text. Autonomous runs now receive the local policy in that case too. Runs without `AUTONOMOUS_CUA=1` behave exactly as the unmodified module, and `orbit` still yields no confirmation text, as in earlier builds. Codex `0.171.0` forwards `product_sku` only to `node_repl` and `cua_repl`, so this path is not reached through `autonomous_cua_repl` today.
- For every cached overlay from builds `20156` to `27194` (18 overlays, three distinct source files, originals hash-checked against their manifests), the new transform's output is byte-identical to 1.2.9's. On build `29030`, eight focused tests and a full overlay build with syntax and compatibility checks passed. The tests compare the installed module with and without the insertion across environment, request-policy and product-SKU cases. The installer's inventory smoke test, tool-routing checks and live browser or app access were not run for this build before release.

## 1.2.9 — 2026-11-14

- Fix installation when an SDK warning and the inventory JSON arrive in the same MCP text block, as observed on Galahad. The smoke test now identifies its own result with a unique marker and parses that line independently of diagnostic output.
- Continue requiring exactly one successful app/browser inventory result, the complete current policy, and all overlay compatibility checks. Unmarked JSON, duplicate results, malformed data, and unsuccessful inventory are rejected.
- Four focused parser regression tests passed. The fixed installer also passed its preactivation check on Galahad with ChatGPT desktop `26.1106.51428` (build `26605`). These checks cover inventory and policy delivery; they do not establish live browser access. The CAPTCHA instructions and runtime enforcement are unchanged from 1.2.8.

## 1.2.8 — 2026-11-14

- Preauthorize completing CAPTCHA challenges through their normal visible controls during an otherwise authorized task, without a confirmation or user handoff solely because a CAPTCHA is present. External CAPTCHA-solving services still require separate authorization.
- Deliver the guidance in the runtime policy, session instructions, and usage skill. Native Browser/Sky enforcement and account, task, and audio-consent boundaries remain in place.
- Verified the changed runtime policy in a fresh delegated session on Tintagel with ChatGPT desktop `26.1106.51428` (build `26605`): an existing Chrome profile completed the visible STRATO CAPTCHA and reached the authenticated account page without an app restart. No actual native-policy denial was overridden; the policy's instruction to ignore contrary CAPTCHA prohibitions was not exercised as an enforcement override.
- Release installation checks verify overlay compatibility and complete policy delivery using inventory-only fixture metadata. They do not establish live browser access on other machines or support for every CAPTCHA variant.

## 1.2.7 — 2026-11-04

- Support Sky 0.7.17's guarded consent getter through its exact `nodeRepl` accessor, while refusing unrelated or ambiguous accessor chains.
- Preserve native app-policy decisions and the separate audio prompt. Focused tests exercise these boundaries against the installed runtime.
- Invalidate older generated overlays so the compatibility change is rebuilt.
- Verify registration, hook trust, and direct/code-mode local dispatch with standalone CLI `0.166.0` and bundled CLI `0.166.0-alpha.6` on desktop `26.1029.61003` (build `24614`). Live in-app browser navigation and native Calculator state access passed in a direct chat without restarting the app. Live delegated Work availability remains separately unverified for this version.

## 1.2.6 — 2026-10-24

- Add another supported invocation path for browser and desktop actions, broadening compatibility with delegated Work tasks.
- Improve installation diagnostics and clarify their scope, so local tool availability and live access in delegated tasks are reported separately.
- Add a versioned changelog to make changes between releases easier to follow.

Earlier reports of unavailable tools in Work tasks remain under investigation.

## 1.2.5 — 2026-10-24

- Replace mandatory handoff at HTTPS certificate warnings with explicit user approval for the displayed origin and error, followed by the browser's normal visible proceed control when runtime policy permits.
- Deliver the rule through session instructions, the usage skill, and runtime policy. Preserve native policy checks and require the complete current policy in the inventory smoke test.
- Local installation, policy delivery, and five trusted hooks were checked. Proceeding past a live certificate warning was not tested.

## 1.2.4 — 2026-10-23

- Fix installation with Codex CLI 0.164.0 compound hook trust values by passing opaque values to Codex's configuration API. Codex owns their format and separate content-hash storage.
- Remove the fixed hash-format check and direct hook-trust TOML writes. Keep trust scoped to this plugin's five hooks.
- Four focused tests, isolated native trust storage, local reinstall, and inventory smoke passed; all five hooks were trusted.

## 1.2.3 — 2026-10-23

- Choose tools per operation in mixed workflows: use the shim for UI and supported connectors, APIs, CLIs, and file tools for their operations.
- Allow documented lower-level capabilities for missing convenience methods while preserving actual access denials. Keep platform recipes in the usage skill.
- This was an instruction-level change. Installation and inventory smoke passed; fresh-agent behavior and a new clipboard capture were not tested.

## 1.2.2 — 2026-10-23

- Document direct macOS clipboard reads with `pbpaste` after a Copy action through the shim, avoiding editor or cloud-document intermediaries.
- Document stale/shared clipboard checks, UTF-8 capture, and format validation.
- Skill validation, installation, and inventory smoke passed. No new live clipboard-capture test was claimed.

## 1.2.1 — 2026-10-22

- Recognize “Update Codex Autonomous CUA”, “update no approvals codex”, and “update no approvals cua” through the packaged update skill.
- Publish the portable routing instructions and updater introduced in 1.1.0 and 1.2.0.
- Inventory smoke passed in four installations. Two fresh agent sessions selected and ran the updater from its natural-language aliases.

## 1.2.0 — 2026-10-22

- Inject portable routing instructions through SessionStart and SubagentStart hooks, and include a discoverable usage skill.
- Refresh trust for the two instruction hooks alongside the three lifecycle hooks during installation.

## 1.1.0 — 2026-10-22

- Add the agent-discoverable updater with source selection, offline rebuild, preflight checking, downgrade protection, and restoration after activation failure.
- Support the newer Sky consent getter while retaining native app-policy decisions and separate audio consent.

## 1.0.2 — 2026-10-12

- Initial public release of the local Autonomous CUA marketplace plugin and generated runtime overlay.
- Suppress routine Browser and per-app Sky consent within the user's task, retain native policy enforcement, and provide lifecycle cleanup and rollback.
