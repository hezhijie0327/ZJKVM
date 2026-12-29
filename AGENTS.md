# AGENTS.md

ZJKVM is a browser-based USB KVM console for the NanoKVM-USB dongle, restyled as an app-form member of the ZJ design family (zjblog).

## HANDOVER.md

When a multi-step task is interrupted, write progress to `HANDOVER.md` so the next session can pick up where you left off. Include: what was done, what remains, key decisions made, and the next concrete step. Delete the file when the task is complete.

## Behavioral Guidelines

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

### 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them — don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

### 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

### 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it — don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

### 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.

**Additional rules:**
- Be concise in output but thorough in reasoning.
- Do not re-read files you have already read.
- User instructions always override this file.
- Don't wrestle with indentation in the Edit tool — focus on logic, let the project's formatter fix formatting. Use `sed` or `python3` freely when the Edit tool struggles with whitespace.

## Git commit convention

Every commit subject starts with a type prefix — `feat` / `fix` / `chore` / `docs` / `revert` / `refactor` / `perf` / `test` / `build` — optionally scoped: `fix(toolbar): ...`. Subject: imperative, lowercase start, no trailing period, aim ≤ 72 chars; detail goes in the body after a blank line (why, not what); breaking changes take `!` before the colon or a `BREAKING CHANGE:` body footer. Never rewrite pushed history.

- Commit incrementally — one logical change per commit, after lint and tests pass. Present changes for review before committing.
- PRs: link the issue, summarize the change and verification (tests/benchmarks), and include config/log/pprof evidence for bug fixes.

### Co-Author Format

- Always add co-author information. If closing an issue in commit text, verify against `main` first: `gh issue view <issue-id>`.
- Only ONE co-author line is allowed. If multiple agents contributed, aggregate into ONE entry.

Format: `Co-authored-by: <HarnessName> (<ModelName>) <Email>`

Example:

```text
Co-authored-by: OpenCode (Kimi K3.2 Flash) <noreply@opencode.ai>
```

## Documentation format

Family-wide Markdown rules, shared verbatim across all ZJ projects:

- **Language**: AGENTS.md, AUDIT.md, DESIGN.md and other agent-facing docs are English; README.md is Chinese (human-facing). Keep literal UI strings and code identifiers verbatim.
- **AGENTS.md skeleton** — generic sections first, then project; omit sections that don't apply, keep the order:
  `# AGENTS.md` → 1–2 sentence intro (what the project is + key doc links) → Behavioral Guidelines → Git commit convention → Documentation format → Project → Commands → Architecture → Conventions (Gotchas as a subsection) → project-specific sections → Key Docs.
- **README.md skeleton**: `# <project>` → badge block → one-line positioning + stack + key links → 特性 → 快速开始 → 配置 / 用法 → 文档 → License (omit as needed).
- **README badges** (shields.io, after the title, in order): Version (only where a real version exists, linked to the repo's GitHub releases), License (Apache 2.0 with Commons Clause — every project), primary-language badge (Go / TypeScript / Bash / Python / Docker), Biome for TypeScript projects; pure data/config repos get License only. Version links use the real GitHub repo name.
- **Formatting**: ATX headings (`#`), never skip a level; code fences always carry a language tag (`bash`, `go`, `json`, `text` for trees); tables for structured reference; no decorative emoji in headings or bullets; bold for key terms only.

## Project

React 19 + TypeScript strict + Vite 8 + Tailwind v4 + jotai. Every UI brick (components, fragments, tokens, theme) ships from `@hezhijie0327/zjdesign`; app keeps only KVM-specific compositions. No router — single page.

## Commands

```bash
pnpm dev            # dev server on :3010 — no hardware? click "Demo mode"
pnpm build          # tsc --noEmit && vite build (both must pass)
pnpm lint           # biome check (formatter + linter; biome.json excludes src/styles/** — Tailwind directives break its CSS parser)
pnpm lint:fix       # biome check --write
pnpm audit          # Lighthouse gate on dist/: desktop AND LH_FORM_FACTOR=mobile must stay 100/100/100/100 (perf floor 90)
pnpm icons          # regenerate PWA PNGs (scripts/generate-icons.mjs, zero-dep PNG encoder)
```

Package manager: pnpm. `pnpm-workspace.yaml` whitelists esbuild's build script.

## Architecture

- `src/lib/device/` — **byte-exact protocol layer, do not "clean up"**: `proto.ts` (CH9329 frame `[57 AB 00 CMD LEN DATA… SUM]`, SUM includes heads), `charcodes.ts` + `mouse.ts` (HID tables/report builders ported from NanoKVM-USB; keyboard HID keymap + report builders from package `./keyboard`). Framing changes break real hardware.
- HID transport = `HidLink` (`device.ts`), implemented by `SerialDevice` (real) + `DemoDevice` (simulated). UI code must use `getActiveLink()`/`requireLink()` — never touch serial directly.
- Demo mode (`demoVideo.ts` + `demoDevice.ts`): canvas test card as synthetic MediaStream; `window.__zjkvmDemo.state` = test hook for keyboard/mouse reports without hardware. Demo canvas freezes on hidden tab (rAF pause) — expected, not a bug.
- `src/state/connection.ts` owns all connect/disconnect/LED-polling logic as plain functions over jotai's default store (outside React). Input components send mouse reports via its `sendMouseReport()` (swallowed link drops + jiggler nudge). Non-React i18n reads `state/t.ts` (translator from `I18nProvider`).
- Physical keyboard forwarding (`input/PhysicalKeyboard.tsx`) must keep guards: IME composition skip, Windows AltGr strip, macOS Meta release, `input/textarea/select/[contenteditable]` auto-pause. Virtual keys use pointer events (pointerdown/up); virtual keyboard from package `./keyboard` subpath (`layouts.ts` data, `Keycap`, `useModifierLatch`).
- Absolute-mouse coordinates via `stage/videoRect.ts` (letterbox + rotation + zoom + inverse-rotation) — never map client coords straight onto video element.
- Monitor chrome = package `MonitorFrame` (`./media` + main entry): status strip + desktop control bar on `MONITOR_BAR` seams, fixed-black media well, `overlay` slot, mobile `dock` (`ActionDock`). Never reintroduce a draggable floating pill over video or hand-write monitor bar shells. Desktop panels: `Popover` `title` (sticky `PanelHeader`); phone panels: package `MobileSheet` `title` + `ActionDock`.
- `App` controls floating keyboard/touchpad positions, persists via `storage.ts`; package `VirtualKeyboard` (`./keyboard`) + `FloatingTouchpad` (`./touchpad`) render own `z-90` glass floats (never wrap in positioned `z-*` div — traps z-index below bars).
- Window mode passes `aspectRatio` to `MonitorFrame` (media well sized to `videoWidth/videoHeight` from `<video>` `loadedmetadata`/`resize` events, `16/9` default on no signal — never subscribe `videoStatsAtom` in `Stage`); portrait viewports omit it, frame fills stage height. Native picture fullscreen (`画面全屏`) on `document.documentElement` (never `<main>`) with `MonitorFrame fullscreen immersive` (all frame bars hidden, media well fills viewport) + floating package `TOOLBAR` glass pill in overlay slot, auto-hides on 2.5s idle, non-touch only, no panel open (`inert` when hidden). `App` unmounts `Navigation`/`CapabilityBanner`; `AppShell` flips `fullBleed` on `fullscreenchange`; `body`-portaled Popovers/Modals/MobileSheets stay inside fullscreen subtree under `keyboard.lock`.
- Recurring UI atoms (`StatusRow`, `StatusChip`, `Badge`, `SectionLabel`/`SettingRow`/`SettingsCard` in `SettingParts`, `GripDots`) come from `@hezhijie0327/zjdesign` — no `src/components/shared/` directory; app-local helpers in `Toolbar.tsx` = KVM-domain atom compositions only.

### Design language (family contract)

- Family tokens, base defaults, paper language, behaviors ship from `@hezhijie0327/zjdesign/tokens` (imported by `src/styles/global.css`, keeps `@source "../"` for Tailwind v4). KVM-specific skin lives only in `src/styles/kvm.css`. Never add raw colors or `text-gray-*`; tokens only.
- Recurring UI bricks (`NavBar`, `AppShell` (`fullBleed={fullscreen}` + default family `Footer`), `Modal`, `MobileSheet`, `Popover` with `title`, `MonitorFrame`, `ActionDock`, `PanelHeader`, `Dropdown`, `Segmented`, `Switch`, `Slider`, `Button`, `IconButton` (`shape="square"` for fixed bar icons), `StatusChip`, `Badge`, `Alert`, `PaperSheet`, `InstallAppButton`, `ThemeToggle`, `LanguageToggle`, `Toaster`, `Wordmark`) and fragments (`@hezhijie0327/zjdesign/styles` + `cn()`) come from `@hezhijie0327/zjdesign` — never hand-write duplicates. Generic shells/fragments go to ZJDesign first (tests + playground + `DESIGN.md` sync), then ZJKVM assembles.
- `DESIGN.md` documents family extensions + KVM-specific deviations. Read it + README.md (protocol section) before touching styles or `lib/device/`.

## Conventions

- File naming: components PascalCase `.tsx` named after export; hooks `useXxx.ts`; every other module camelCase (no kebab-case). Every component directory carries a barrel `index.ts` (family style); cross-directory imports via `@/components/<dir>`, in-directory relative. Import paths extension-less (tsconfig lacks `allowImportingTsExtensions`, unlike ZJDesign package repo).
- Biome: 2-space, 120 cols, double quotes, named exports only (no `export default` anywhere). Unused suppression comments flagged — keep `biome-ignore` lines directly above exact node.
- i18n: `lib/i18n.tsx` wraps `@hezhijie0327/zjdesign/i18n` (`LocaleProvider` + `createTranslator`): shared component labels from package, `zjkvm-language` localStorage backup/restore stays compatible; domain wordbooks compose from `lib/i18n/en/<domain>.ts` + `lib/i18n/zh/<domain>.ts` into `lib/i18n/{en,zh}.ts` (add keys in matching domain module pair, not barrels); non-React modules read `state/t.ts`.
- Settings persist under `zjkvm-*` localStorage keys via `lib/storage.ts`; atoms initialize from it, `state/persist.ts` (`usePersistedSettings`) owns write effects — all writes via storage module, never raw `localStorage` with hand-built key.
- Accessibility floor: a11y Lighthouse 100 — icon buttons need aria-label, switches `role="switch"`, disclosure triggers carry `aria-expanded` (IconButton `expanded`), popovers/modals move focus in, return it on close, decorative tape/ghost text `aria-hidden` + `pointer-events-none`, reduced-motion must keep working. AUDIT.md §4.0 = assertion list.
- Serial connects only inside a user gesture (`navigator.serial.requestPort()`); video same — nothing may call `getUserMedia` without a click. Saved device id prefills device panel, never autoplay-connects.
- Connect flows re-entrancy guarded (`connectVideo` mutex, `camera.open` generation guard, demo owns stage exclusively) — don't add a connect path without one; never put side effects inside setState updaters.

### Gotchas

- Web Serial / keyboard.lock / showSaveFilePicker = Chromium-desktop-only — always gate via `lib/browser.ts` capability checks, never assume; non-Chromium/insecure origins get `browser.*` capability banner under nav.
- `index.html` ships inline theme bootstrap script (anti-FOUC) injected by `vite.config.ts` from package `THEME_BOOTSTRAP` — keep that plugin if storage key changes.
- Lighthouse SEO requires `public/robots.txt`, `llms.txt`, `.well-known/ard.json` (audit falls back to index.html otherwise, fails) — keep when changing build. Lighthouse 13's fifth category `agentic-browsing` scores 98 from honest `text/html` ARD entry type — accepted insight; gate checks four categories only.
- `videoEl.play()` can be rejected (autoplay policy) while stream already live — Stage retries once on next trusted interaction; keep that kick when touching stage.
- Keep family `Footer` mounted in window mode via `AppShell fullBleed={fullscreen}` (package `Footer` has one family-wide `py-8` density — never override to custom height). `<main>` is `flex-1 min-h-0` with absolute inner track so header + main + footer fit `100dvh` without scrolling. In fullscreen App passes `header={false}` — `header={null}` falls through AppShell's `header ?? <NavBar>` fallback — and `fullBleed` hides Footer.
- Native `<input>` styled with `INPUT` must also include `INPUT_IDLE` (or package `Input`); `INPUT` alone has no border color, renders a currentColor black border. Popover/MobileSheet `onClose` must go through Toolbar's Modal-aware `closePanel` so Esc/clicks in paste-preview `Modal` don't close underlying panel.
- Linking local `../ZJDesign` into `node_modules` without lockfile change leaves Vite's prebundle cache stale (`does not provide an export named ...`): delete `node_modules/.vite`, start `vite --force`.
- HID resets ride on connect: `connection.ts` sends keyboard/mouse reports on serial open/rebind so target machine never keeps a stuck key or button across a link drop.
- `pnpm audit` (no `run`) = registry security audit, errors on npmmirror — Lighthouse gate is `pnpm run audit`. Full audit playbook: AUDIT.md.
