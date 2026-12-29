# AUDIT.md — ZJKVM audit playbook

Reusable ZJKVM audit playbook. Audit in rounds: bootstrap → gates → test matrix → browser measurement → fixes → regression → docs; backfill new lessons per §8 at round end — never audit the same mistake twice.

Goal: **audit in rounds until a round produces no new findings**. Playbook holds only procedures, matrices, recipes, long-term accepted contracts; per-round results, version snapshots, fix lists go into commit history and messages, not this file.

## 1. Environment setup

```sh
pnpm install            # single lockfile (pnpm); no CI, all gates run locally
pnpm dev                # dev server :3010 — with no hardware, "Demo mode" gives the full testable surface
pnpm build              # tsc --noEmit + vite build (both must pass)
```

- **Hardware is not an audit prerequisite**: Demo mode (virtual capture card + virtual HID) covers the whole interaction surface except real serial-port enumeration; real hardware only verifies connection timing (§4 real-device rows).
- Audit probe assertions run in **demo mode**: `window.__zjkvmDemo.state` = command-echo test hook (keyboard/mouse report state, `demoVideo.ts attachDebugHook`).
- Build-artifact verification = `pnpm build` then inspect `dist/`; Lighthouse gate ships its own static server mirroring production build, needs no dev instance.

## 2. Quality gates (every round, before browser work)

```sh
pnpm lint               # biome check: zero errors, zero warnings (incl. formatting)
pnpm tsc                # strict: zero errors
pnpm build              # artifacts build successfully
pnpm run audit          # Lighthouse desktop: all four category scores meet the §2 gate
LH_FORM_FACTOR=mobile pnpm run audit   # mobile must meet the gate too
```

- Gate thresholds: Performance ≥ 90 / Accessibility 100 / Best Practices 100 / SEO 100 (both form factors). On an anomalous performance score, re-run once as-is before concluding — one-off dip from marginal run-to-run variance ≠ product problem.
- `!` lines in audit output = insights (improvement opportunities), not gate failures; gate only looks at category scores.
- Machine needs Chromium/Edge; script auto-detects (darwin: Edge → Chrome → Chromium); `CHROME_PATH` overrides.
- Known insights (accepted, do not chase repeatedly): single page, single chunk — `unused-javascript` expected for a bundled SPA; CSS-only blocking in `render-blocking-insight` = registered contract (DESIGN.md §8); fifth category `agentic-browsing` scores 98 from the ard-schema `text/html` entry type — console entry really is an HTML page, standard discovery-type set lacks an "interactive application page" slot, fake type = dishonest — **accept 98**; gate checks four categories only.
- **`pnpm audit` (without `run`) is the registry security audit**; under npmmirror it errors outright (`ERR_PNPM_AUDIT_ENDPOINT_NOT_EXISTS`) — do not treat as gate failure.

## 3. Dependency updates (every round)

```sh
pnpm outdated
pnpm update             # in-range only; to pin use pnpm add pkg@<pin>
```

- After upgrading: `pnpm lint && pnpm tsc && pnpm build` all green → `pnpm run audit` on both form factors → regress affected surfaces.
- Heavy-dependency regression points: **lucide-react** (icon shapes, inline SVG), **vite** (artifact structure + CSS splitting), **wrangler** (deployment contract), **biome** (upgrade may prompt config migration — `biome migrate --write` suffices, diff should touch only schema lines), **lighthouse** (scoring methodology, new categories).
- Major-version upgrades get own task; never hitch a ride on an audit round.

## 4. Functional test matrix

| Surface | Action | Expected |
|---|---|---|
| Cold start | Load `/` (no hardware, include a tall window e.g. 1440×1200) | Inside MonitorFrame: media well keeps 16:9 (`wellW/wellH ≈ 16/9`, never stretched square), chrome strips outside; straight two-tape PaperSheet inside (icon disc + serif h1 + WiringDiagram, no action buttons — entries live on control bar, no watermark overlap); verbatim family Footer band at viewport bottom, `docScrollH === innerHeight`; no console errors |
| Adaptive source aspect | Connect demo (1280×720) or change `videoWidth`/`videoHeight` + dispatch `resize` | Window media well adopts source aspect (16:9 for 1280×720, 4:3 for 640×480 on synthetic `resize`), `<video>` fills well with no internal letterbox; returns to 16:9 default when stream detaches |
| Demo mode | Device panel 演示 row ("试用演示模式" / Try demo mode) | Test pattern on screen, single demo toast, status chips lit; `window.__zjkvmDemo` ready |
| Device panel | Monitor frame device button | Titled Popover (desktop) / MobileSheet (mobile); two tabs 连接 (serial, capture device/open/disconnect, demo row, permissions; open-video + open-serial both visible without scrolling) and 画面与声音 (resolution, custom size with INPUT_IDLE hairline borders, rotation, scale, volume); button states honest without hardware |
| Virtual keyboard | Toolbar keyboard button | Float/drawer rises; after clicking a key, `__zjkvmDemo.state` echoes matching HID report; modifier keys sticky; Esc and close button both dismiss it |
| Physical keyboard forwarding | Type keys with the page focused | Keystrokes land in `__zjkvmDemo.state`; auto-paused while input focused; not forwarded during IME composition |
| Mouse absolute mode | Move/click on the video | Coordinates mapped through videoRect (letterbox + rotation + scale inverse solve); demo echoes absolute-coordinate reports |
| Mouse relative mode / trackpad | Switch to relative, then drag | ±127 delta reports; touch: one finger = cursor, two fingers = wheel |
| Scroll wheel | Scroll over the video | Direction invertible, interval adjustable (mouse panel); demo echoes wheel reports |
| Shortcuts | Keyboard panel chips | Combos sent instantly; BIOS-class keys reachable |
| Clipboard paste | Paste preview | Key-by-key typing at adjustable speed, preview panel, cancel button usable even before typing starts, cancellable mid-way |
| Screenshot / recording | Toolbar | PNG download + copy; WebM recording with REC timer; disk-write failure stops session immediately; lost save stream stops it too |
| Picture-in-picture | PiP button | Monitor mini-window floats out (when supported); button does not appear when unsupported |
| LED / firmware readback | After connecting | NUM/CAPS/SCRL three lights track real state; firmware-version chip; 3s polling, transient failures silent |
| Theme | Cycle button auto→light→dark→black (T shortcut too) | Whole-page cross-fade incl. OLED .black; persists across reload; button label and icon update with state |
| Language | zh↔en | All UI copy flips, `html.lang` stays in sync, persisted |
| Settings persistence | Change any setting, then reload | `zjkvm-*` keys restored item by item (resolution/rotation/scale/mouse mode/keyboard position/touchpad position) |
| Monitor chrome layout | Resize desktop ↔ mobile / landscape phone | Desktop controls sit on MonitorFrame seams (zero overlay on remote pixels); no floating draggable pill (retired); package `useIsMobile()` switches to bottom ActionDock + MobileSheet only for coarse pointers with phone-sized width or height |
| Monitor status strip | Read MonitorFrame top strip | LinkStatusChip (HID on/off, demo, connecting), mono resolution/fps readout (`md+` on desktop), NUM/CAPS/SCRL LED chips (`lg+`), REC badge while recording; firmware in DevicePanel `连接`; demo stoppable from DevicePanel |
| Overlay focus | Open/close each overlay | Every item of the §4.0 contract holds |
| Picture fullscreen (`画面全屏`) | Click `画面全屏` (trusted click on headed desktop for OS transition + `keyboard.lock`) | Native fullscreen on `document.documentElement`: Navigation + Footer hidden (`fullBleed=true`), `MonitorFrame immersive` renders NO status/control/dock bars, media well fills viewport (`data-fullscreen`, radius/border/shadow zero); floating `TOOLBAR` pill visible on entry, hides after 2.5s idle on non-touch (`inert` + `opacity-0`), wakes on `pointermove`, never hides while a panel Popover is open; Popovers from the pill are body-portaled inside fullscreen, receive pointer hits; exit (`退出画面全屏` / Esc on headed) restores bars, adaptive media well, header, Footer, no page scroll |
| Nested Modal | Keyboard panel → type ASCII → `预览并输入` → press Escape | Paste preview Modal opens with focus inside; first Escape closes ONLY the Modal (panel stays open via `anyModalOpen()` guard); second Escape closes the panel |
| No-signal retry | Connect a capture card with no HDMI | After a 3s grace period escalates to the inert wiring guide (clicks pass through); on stream loss auto-reconnects twice (400ms/2500ms), then gives up with a toast |
| Mobile portrait | 375×812 and 320×720 with touch emulation on | Full-width black stage (`well.w === innerWidth`, `flex-1` between status strip and dock), `<video>` `touch-action: none`, root `overscroll-behavior: none`; `docScrollH === innerHeight`, `scrollY === 0` after finger drags on picture AND letterbox; touch tap/drag on picture updates `__zjkvmDemo` cursor (`buttons === 0` after release), letterbox-origin touch emits 0 new reports, two-finger wheel forwards wheel delta; bottom ActionDock hit-testable above Footer (`dock` centre `elementFromPoint` hits dock button after toast expiry; `footer.bottom === innerHeight`); MobileSheet focus trap/return via real tap |
| Mobile compact landscape | Rotate touch phone to 812×375 (`pointer: coarse`, height ≤500px) | `useLandscapeCompact()` hides header & Footer, switches to full-viewport immersive well (`well` 812×375, 16:9 picture ≈ 667×375, floating `TOOLBAR` pill present and wakeable by tap `pointerdown`, auto-hides on 2.5s idle when no panel open); rotate back to portrait restores header, Footer, dock and status strip; zero page scroll throughout |

### 4.0 Overlay and focus contract (every item is an assertion)

- **Modal**: on open, focus panel (`tabIndex=-1`); Tab trapped inside; on close, focus returns to trigger button; Esc / scrim click as usual. Assert `dialog.contains(activeElement)`.
- **Popover**: on close, focus returns to trigger button (except on outside pointerdown close — focus stays where user clicked, disclosure pattern); assert `activeElement` is trigger button after close.
- **MobileSheet**: on open focus lands on `PanelHeader` close button (`[data-dialog-close]`); Tab trapped inside sheet; scrim / Escape close, focus returns to trigger (`previouslyFocused` — assert with real mouse/CDP click or keyboard activation; synthetic `el.click()` does not focus trigger first).
- **Stacked Modal guard**: `Toolbar`'s `closePanel` checks `anyModalOpen()` (`[role="dialog"][aria-modal="true"]:not(.kvm-sheet)`); never bypass with raw `() => setActivePanel(null)` `onClose`, or modal clicks/Escape dismiss both dialog and underlying panel.
- **Disclosure buttons always use `aria-expanded`** (IconButton `expanded` prop), never aria-pressed; exception: record button — a state button, uses aria-pressed.
- **Dropdown**: ArrowDown/Up opens and moves through options, Home/End jumps to ends, opening focuses selected item (APG listbox); trigger button carries aria-expanded/haspopup.
- **Virtual keyboard**: Esc closes it (event keeps propagating — Esc also injected into target machine, KVM semantics); window blur releases all held keys (same family as physical-forwarding blur guard).
- **When demo-card autoplay is refused** (`play()` NotAllowedError without user activation), Stage attaches a one-shot pointerdown/keydown retry — assert "after a trusted click, `video.paused === false`".

### 4.1 Real-device rows (with a NanoKVM-USB)

- Serial connection must happen inside a user gesture (`requestPort`); saved device id only pre-fills device panel, **never autoplays**.
- CH9329 re-enumeration auto-rebind: after connecting, macOS tears down the /dev node → `disconnect` event → matching `connect` event silently reopens (no second picker); 5 consecutive flap-outs trip the circuit breaker — give up with a toast. Rebind itself triggers re-enumeration; without breaker it would loop forever.
- First action after successful connect/rebind = keyboard+mouse reset report (§6 race four-check); keys left dangling at disconnect must be zeroed on reconnect.
- LED polling: real lock-key state, `CHIP_VERSION`, `IS_CONNECTED` readback.

### 4.2 noVNC interaction benchmarking

Benchmark KVM interaction logic item by item against noVNC (de-facto standard VNC client); each item tagged with criticality; failing items get fixed on their own:

- **Blur releases all keys** (core): on window blur / page hide, release every held key — otherwise Ctrl/Alt stays stuck on remote after switching back. Check three entry points: physical forwarding `handleBlur`, virtual-keyboard blur effect, reset-on-serial-reconnect.
- **Input throttling** (core): high-frequency input must have rate control — mousemove throttling (pacedWrite 8ms serial chain), wheel direction/interval adjustable, bounded recomputation on remote geometry change. Absolute coordinates via `videoRect.ts` inverse solve; client coordinates never map directly onto video element.
- **Focus model** (core): trigger holds focus, panels/overlays return focus to trigger on close, key-sending paths never steal canvas focus (§4.0 contract = this principle in DOM form).
- **Shortcut policy**: forward everything, intercept nothing (noVNC semantics); ZJKVM's auto-pause on input surfaces = safer variation — kept.
- **Clipboard confirmation panel**: paste preview + cancellable even before typing starts — more conservative than noVNC's browser-permission-dependent path — kept.
- **Touch gestures**: gesture state machine disambiguates (one-finger tap/drag, two-finger wheel, long-press right-click), must be active at EVERY width on touch devices (old 650px width floor retired — phones under 650px need injection most). Handler gate stays `matchMedia`-reactive on `(any-pointer: coarse)` / touch capability, never a one-shot read; touches starting in letterbox outside rendered picture emit zero reports.
- **Connection state machine** (core): connecting/connected/disconnected one-way; disconnect distinguishes "never connected" from "connection interrupted"; videoState/serialState isomorphic.
- **keyboard.lock**: fullscreen locks OS keys, gated through `supportsKeyboardLock()`; failed fullscreen request does not lock keys; mobile branch's target element must be truly mounted (lesson from a missing ref disabling the whole keyboard already in §6 race/mount review).
- **Registered deviations (deliberately not adopted)**: side-docked toolbar (chrome rides MonitorFrame's own control bar, never a side rail), floating overlay toolbar pill over the picture (retired in MonitorFrame refresh — chrome on seams never covers remote pixels), idle auto-fade (persistent toolbar = KVM semantics), Wake Lock (no need), beforeunload session warning (no volatile remote session).

## 5. Browser measurement recipes

Three "fake bug" trap classes (rule out the trap before drawing product conclusions):

1. **Render pipeline freeze**: page-wide rAF never fires → all IO/animations stop. Probe: race `new Promise(r => requestAnimationFrame(r))` against a 1.5s timeout. Frozen, **React events and rendering are still alive** (post-click panel already in DOM; only entrance animation stuck at opacity:0 first frame): DOM-level functional assertions valid; visual assertions and every IO/animation-dependent measurement void (demo video is rAF-driven); switch to CDP headless (below) or a fresh browser. Also: demo canvas pausing frames on hidden tab = **designed behavior** (rAF pause), not a bug.
2. **Locator click timeout**: switch to coordinate clicks (first `scrollIntoView({behavior:"instant"})` — site is scroll-behavior smooth) or dispatch inside evaluate. Synthetic KeyboardEvents do not trigger React form submission — submission assertions always coordinate-click the button.
3. **Full-page screenshot svh/dvh reflow**: `fullPage:true` stretches viewport-unit elements into artifacts — use fixed viewport + stepped-scroll screenshots.

Headless essentials:

- Drive headless Edge/Chromium directly over bare CDP WebSocket (spawn + poll `/json/version`; do not rely on launcher output); fresh browser instance per measurement surface, unique profile directory each (reused profile hits SingletonLock, refuses to start).
- `--headless=new` follows system dark mode by default; to verify light mode, set class and `data-theme-mode` explicitly.
- **Without user activation, `play()` is always refused**: stream alive, video sits at frame 0, stage looks like no signal — Stage's one-shot trusted-interaction retry exists for this; probes kick it via CDP `Input.dispatchMouseEvent` trusted click before asserting video.
- Web Serial / keyboard.lock / showSaveFilePicker unavailable headless; assert these buttons' **gating state** (visibility / disabled / hint copy), not real connections.
- Viewport-sensitive measurements: CDP `Emulation.setDeviceMetricsOverride`.

### 5.1 Programmatic probes (every round)

```js
// 1. Horizontal-overflow scan (375/320 viewports): elements with scrollWidth > innerWidth should be 0
//    and no monitor/dock button bounding box extends past the viewport (no scrolling toolbar exception)
// 2. a11y quick scan: button[aria-label] coverage 100% (icon-only buttons);
//    role="switch" toggles keep aria-checked in sync; disclosure buttons aria-expanded
// 3. Demo command echo: assert __zjkvmDemo.state after virtual keyboard/mouse operations
// 4. Zero console errors: error/warn list after a full round of interaction (known registered items excepted)
```

- **Match echo arrays in decimal**: `__zjkvmDemo.state.keysEcho` = decimal JSON array (`[0,0,4,…]` = the A key, 0x04); matching string `"0x04"` is always false.
- **mermaid-style lazy-rendered content**: not compiled at build time — "build green" ≠ diagram valid. After a syntax change, stepped-scroll the dev page to trigger compilation, assert the placeholder contains an svg with no error panel (applies to any future IO-triggered content too).
- **Dead-key scan script** (i18n dimension): grep the whole repo for references to every dictionary key; when excluding directories, path-fragment matching must not swallow the dictionaries themselves (`includes("/i18n")` excludes the dictionary files too — source of the always-zero dead-key false negative). Baseline = en/zh key counts equal, every key has a consumer.

### 5.2 Screenshot walkthrough

Fixed viewport + stepped scroll: four sizes 320 / 375 / 768 / 1440 × light/dark/black themes; interaction states (virtual keyboard open, device panel both tabs open, paste preview Modal over panel, About modal, demo running, fullscreen frame, mobile sheet open). fullPage forbidden.

## 6. Code audit dimensions (scan checklist)

Dispatch parallel read-only Explore agents + self-review, covering:

0. **Protocol-layer red line**: `lib/device/proto.ts` / `keymap.ts` / `charcodes.ts` are **byte-frozen** (AGENTS.md); review only confirms "nobody touched them" (git log + diff against NanoKVM-USB upstream); roll back any "drive-by cleanup".
1. **Transport abstraction**: UI code goes only through `getActiveLink()`/`requireLink()`; grep the whole repo to confirm no direct serial access; DemoDevice/SerialDevice implement new interface methods in sync.
2. **Performance**: high-frequency paths (useVideoStats, pointer movement, polling) isolate updates in dedicated subscriber components — 1Hz telemetry must not re-render the stage tree; overlay onClose pinned with useCallback (a 1Hz re-rendering parent reinstalls document listeners every second via unstable closure); every event listener / observer / timer has cleanup, drag-style window listeners attach unmount cleanup; `useRef(new X())` becomes lazy initialization; rAF loops stop while hidden (demo freeze contract); chunk size stays in the same magnitude as the DESIGN.md §8 registered value.
3. **Animation completeness**: conditionally rendered surfaces have enter/exit animations + unmount fallback; disclosures have aria-expanded; looping animations such as REC breathing respect reduced-motion.
4. **i18n**: EN/zh key sets equal, every key has a consumer (script scan, §5.1); hardcoded user-visible strings limited to the whitelist (brand names, protocol names, ESC keycap, wiring-diagram model text, navigation eyebrow-style group labels STATUS/PASTE/VIDEO — registered design-language items); new copy enters the dictionary before wiring up.
5. **Design tokens**: no bare hex / `text-gray-*` (tokens and fragments ship from `@hezhijie0327/zjdesign`; recurring fragment assemblies become app atoms in `src/components/shared/` first); zero `dark:` usage.
6. **Gesture/input safety**: four physical-keyboard-forwarding guards (IME / AltGr / Meta release / input-surface auto-pause) each still present; virtual-key pointerdown/up come in pairs (layer-switch keys press-and-release immediately); both blur release-all-keys paths present; absolute coordinates always via `videoRect.ts` inverse solve; touch handler gate and compact-landscape gate matchMedia-reactive (no width floor on touch injection).
7. **Capability gating**: Chromium-only APIs (serial/keyboard.lock/showSaveFilePicker/PiP) all go through `lib/browser.ts` checks; unsupported browsers get honest degradation (capability banner + hidden buttons), never a failure only at click time.
8. **User-gesture red line**: serial and getUserMedia must be inside a click; saved device id only pre-fills, never auto-connects; refused `play()` has the trusted-interaction retry fallback.
9. **State-machine completeness**: orthogonality of videoState/serialState/demoMode — no combination produces contradictory UI; demo owns the stage exclusively, connectVideo entry points mutually exclusive, camera.open has a generation guard; stopDemoMode's suppression window (videoRetrySuppressed) not bypassed.
10. **Doc consistency**: styles.ts fragment table = DESIGN.md §3; layout tree = DESIGN.md §2; README matrix = measured reality; "a doc/implementation mismatch is treated as a bug".
11. **Dead-code triple scan**: ① grep consumers for every exported symbol, delete on zero consumers (exception: styles.ts family section — kept for two-way sync with zjblog; clean only the ZJKVM section); ② dictionary dead-key script scan; ③ write-only atom chains (definition + writes + no consumer = delete the whole chain).
12. **Race four-check**: connection entry points mutually exclusive; open-style concurrency has generation/sequence guards (loser tracks stop); disconnect residue zeroed (serial reconnect immediately sends keyboard/mouse reset); no side effects inside setState updaters (StrictMode double-invokes).

## 7. Environment trap list

- `pnpm audit` (without `run`) = registry security audit, not a gate of this project; under this machine's npmmirror it always errors (§2).
- audit needs local Chromium/Edge; audit rounds start with `pnpm build`.
- **Demo freeze ≠ bug**: hidden-tab rAF pause, resumes in foreground.
- Headless getUserMedia has no device → go straight to demo; real-camera assertions run only in headed environments.
- Headless has no user activation → `play()` refused, video at frame 0; kick with a trusted click before asserting (§5).
- Mobile semantics: `LH_FORM_FACTOR=mobile` Lighthouse emulation can pass, but Web Serial does not exist on real mobile — mobile walkthrough verifies UI form only, not serial functionality.
- Do not pipe gate commands into `| tail` and swallow the exit code — use `set -o pipefail` or read output directly.
- CSS parsers are sensitive to Tailwind directives: biome excluding `src/styles/**` is a registered contract — do not "fix" it.
- **Headless native Fullscreen rejection**: on some Windows headless Edge setups `requestFullscreen()` rejects `TypeError: not granted` even from a native `isTrusted` click with `navigator.userActivation.isActive === true` and focus (verified with a plain non-React probe button) — compositor limitation, not lost activation. Assert React/`fullscreenchange`/`MonitorFrame` chrome and portal hit-testing via a stubbed `fullscreenElement` getter + event; run real OS window fullscreen + `keyboard.lock` on headed Chrome/Edge. Native fullscreen also exits on browser-handled Escape.
- **Local package link / junction prebundle trap**: swapping `node_modules/@hezhijie0327/zjdesign` to a local checkout junction without changing `package.json`/`pnpm-lock.yaml` keeps `node_modules/.vite/deps` on the old prebundle (`does not provide an export named ...` white-screen crash). Remove `node_modules/.vite`, start `vite --force`.
- **Simulated TBT spikes from non-script host stalls**: under `throttlingMethod: simulate`, a host scheduling / scanner stall during trace (`long-tasks` `Unattributable` with `bootup-time` `script` ≈ 0 ms and `mainthread-work-breakdown` `Other` dominating while `Script Evaluation` stays ~110 ms) multiplies into 400–1500 ms simulated TBT (Perf 74–89) even with LCP ~1.1 s. Never lower thresholds or edit audit config — check host CPU load / concurrent headless sessions, re-run per §2 until a clean trace lands (clean traces on the same bundle score desktop 100 / mobile 99, `max-potential-fid` ~120 ms).

## 8. Closing the loop

1. Fix → `pnpm lint && pnpm tsc && pnpm build` → regress affected surfaces (matrix §4 / probes §5.1) → Lighthouse on both form factors (audit rounds).
2. Each round, land new lessons in docs: AGENTS.md (conventions + one-line lessons), DESIGN.md (fragments/deviations registered before code), this file — **procedures and long-term contracts only**: new traps → §7, new matrix rows → §4, new assertions → §4.0/§5.1; per-round results, version-number snapshots, concrete fix lists go into commit messages, not this file.
3. Commit style: conventional (`fix(scope): …` / `feat(toolbar): …` / `docs: …`), docs and code in separate commits; never commit build artifacts (dist/, .lighthouse-archive/ already ignored).
