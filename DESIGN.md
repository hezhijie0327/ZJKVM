# DESIGN.md — ZJKVM design language (ZJ family app-form extension)

ZJKVM is the app-form **console** member of the ZJ design family. The family
syntax lives in ZJBlog `DESIGN.md` (§1–18) and is packaged in
`@hezhijie0327/zjdesign` (`DESIGN.md`); this file records only the KVM-domain
extensions, compositions, and registered deviations. The family principles are
unchanged: warm paper / carbon ink / burnished amber, **material trinity**
(Paper = content, Glass = floating chrome above content, Ink = solid stamp
controls), physical paper torque & light, editorial typography, φ perception
scales on a 4px ergonomic grid, zero webfont, and a settled page with zero
perpetual loops.

## 1. Tokens: inherited from `@hezhijie0327/zjdesign/tokens`, zero changes

`src/styles/global.css` imports `@hezhijie0327/zjdesign/tokens` directly and
registers `@source` on the package `dist` (so fragment classes inside shipped JS
are generated) plus `src/`. KVM defines **no** color tokens — semantics land on
existing tokens and package fragments:

| Semantics                                                                 | Token / brick                                                                                                                                                  |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Desk ground (stage behind the monitor)                                    | `--bg` (`bg-bg`) — clean warm rag paper, **no ruled-line texture**                                                                                             |
| Monitor frame shell & seam strips                                         | `--surface` (`bg-surface`) + `border-line` + `shadow-card` (`MONITOR_FRAME` / `MONITOR_BAR`)                                                                   |
| Recessed tracks / hover / section bands                                   | `--surface-2` (`Segmented` track, `SectionLabel` band, icon hover)                                                                                             |
| Media well & letterbox                                                    | Fixed `bg-black` inside `MONITOR_WELL` (family §3 fixed-dark letterbox exemption — stays black in light / dark / OLED)                                         |
| No-signal guide surface                                                   | `--paper` cotton sheet via package `PaperSheet` (`bg-paper`, contour drop-shadow, sibling `Tape`)                                                              |
| Floating chrome (NavBar, headerless Popover menus, MobileSheet menu sheet, keyboard, touchpad, toast) | Optical glass `--glass` / `--glass-strong` (`border-glass-line`, `shadow-glass`, `backdrop-blur-glass backdrop-saturate-125`), never on reading content sheets |
| Titled settings `Popover` (`title` set) | Opaque `--surface` + `paper-optics` (package titled-Popover shell) with sticky opaque `PanelHeader` — settings/forms never sit on glass |
| Connected / HID on                                                        | `StatusChip` tone `ok` (celadon `--ok` dot); LED on chip `STATUS_CHIP` + `border-accent bg-accent-soft text-accent`                                            |
| Connecting / HID pending                                                  | `StatusChip` tone `pending` (`--warning` dot)                                                                                                                  |
| Demo mode                                                                 | `StatusChip` tone `demo` (`--accent-strong` dot + accent border)                                                                                               |
| Recording                                                                 | `Badge` `tone="danger" variant="soft"` (`bg-danger-soft text-danger`) + `.kvm-rec-dot` pulse dot + `aria-hidden` mono timer                                    |
| Lit / primary action                                                      | `Button` `variant="primary"` (`bg-accent-strong text-accent-contrast`) — ONE gold primary per surface                                                          |

Theme mechanism ships verbatim from the package: `.dark` + `.black` OLED tier,
`@property` whole-page color cross-fade, `THEME_BOOTSTRAP` injected by
`vite.config.ts` (no hand-maintained fork), dual `theme-color` metas converged by
package hooks, and the **four-step cycle `auto → light → dark → black`** driven
by package `ThemeToggle` (`variant="tri"`) and `ShortcutLayer` (`T` shortcut using
`nextThemeStyle`). KVM adds no theme fork and needs no forced-light deviation.

## 2. Layout: ONE flat MonitorFrame, chrome on seams, never over pixels

KVM composes package `AppShell` (`./layout`) with **`fullBleed={fullscreen}`**
and package `MonitorFrame` (`.`, `./media`):

```text
AppShell fullBleed={fullscreen} (outer flex col min-h-dvh bg-bg; family Footer stays isomorphic in window mode, hidden only in fullscreen; BackToTop omitted)
├── Navigation (package NavBar, optical glass, h-14, inner MEASURE track)
│   ├── Left: Wordmark "ZJKVM" + brand period (verbatim family signature, no separate logo)
│   └── Right: About IconButton · InstallAppButton · ThemeToggle (tri) · LanguageToggle
│   (Navigation + CapabilityBanner unmount while document.fullscreenElement is set)
├── CapabilityBanner (package Alert tone="warning" rounded-none hairline band, only when APIs missing)
├── <main id="stage"> (AppShell mainId="stage", flex-1 min-h-0 relative overflow-hidden bg-bg)
    └── Track wrapper: MEASURE + absolute inset-0 flex col py-2 sm:py-3 (fullscreen: absolute inset-0, no MEASURE)
        └── MonitorFrame (package: MONITOR_FRAME rounded-card border-line bg-surface shadow-card flex col; window aspectRatio fits media well to source/16:9; fullscreen immersive hides all bars)
            ├── Status strip (MONITOR_BAR min-h-9)
            │   ├── status: LinkStatusChip (StatusChip size="compact") + StatsReadout (mono tabular-nums)
            │   └── statusActions: RecBadge (when recording) · LedReadout (NUM/CAPS/SCRL, lg+) [mobile: + Record · Snapshot · PiP · Fullscreen square IconButtons]
            ├── Control bar (MONITOR_BAR min-h-12 — desktop / non-coarse branch only)
            │   ├── controls: 3 Button ghost triggers (Cable 设备 / Keyboard 键盘 / Mouse 鼠标, h-9 rounded-field, label sm:inline)
            │   │   └── each anchored to titled opaque-surface Popover title={label} (paper-optics shell + sticky PanelHeader) w-88 (keyboard w-96)
            │   └── controlActions: Record · Snapshot · PiP (capability-gated) · Fullscreen (IconButton shape="square")
            ├── Media well (MONITOR_WELL relative min-h-0 flex-1 bg-black)
            │   ├── <video id="video"> absolute inset-0 size-full object-contain (invisible when no stream, never unmounted)
            │   └── overlay slot (package wrapper: z-20 pointer-events-none)
            │       ├── pending: CANVAS_PILL waiting chip + Spinner
            │       ├── silent HDMI (>3s live track without dimensions): inert StageNotice (pointer-events pass-through)
            │       └── no stream: NoSignal interactive PaperSheet guide + ONE primary Button -> opens DevicePanel
            └── Bottom dock (phone-class branch only): dock seam -> ActionDock (设备 · 键盘 · 鼠标)
                └── Native MobileSheet (title -> sticky PanelHeader, strong-glass SHEET, bg-scrim-modal scrim)
└── Footer (package family Footer verbatim via AppShell footer slot: hairline top border, `py-8`, `© {year} Zhijie Online`, safe-area padding — omitted when `fullBleed={true}` in fullscreen)

App-owned package floats & globals (no positioned z-* wrapper divs around them):
├── VirtualKeyboard (@hezhijie0327/zjdesign/keyboard) — optical glass, own z-90, controlled position (zjkvm-keyboard-pos)
├── FloatingTouchpad (@hezhijie0327/zjdesign/touchpad) — optical glass, own z-90, controlled position (zjkvm-touchpad-pos)
├── MobileSheet from Toolbar when phone-class (one active ConsolePanel at a time)
└── ShortcutLayer + Toaster (package)
```

**Feedback and actions (registered)**:

- **Readback is direct on the monitor status strip** — HID/demo link state, live
  resolution/fps, NUM/CAPS/SCRL lock LEDs, and REC timer need zero clicks. The old
  navigation `Activity` status popover and bottom/statusbar chip pills are retired.
- **Actions live by task**: hardware link management (serial, capture device,
  open/disconnect, demo switch, camera/mic permissions) in DevicePanel `连接`;
  resolution/custom size/rotation/zoom/volume in DevicePanel `画面与声音`;
  keyboard settings & paste in KeyboardPanel; mouse mode/cursor/touchpad/wheel/
  jiggler in MousePanel; one-shot Screenshot/PiP live beside Record/Fullscreen on
  the desktop control bar and the phone status strip (never in a dock sheet).
  Demo starts from DevicePanel's `演示` row.
- **Cold start is a pure guide**: the no-stream `PaperSheet` shows only the
  wiring diagram under an icon disc and serif title — no action buttons on the
  paper. Connect and demo live one click away in DevicePanel's `连接` tab,
  opened from the control bar's `设备` trigger (both `打开视频` and `打开串口`
  are visible above the fold). Nothing calls `getUserMedia` or `requestPort`
  without a user click.

### Space, material and z-index rules

- **4px grid + φ tokens**: spacing utilities on Tailwind's 4px grid; type/radius/
  motion/duration roles from tokens (`tracking-editorial` on serif titles,
  `text-control` 13px on interactive labels, `text-xs` 12px meta floor,
  `text-chip` 11px on `STATUS_CHIP` only). Interactive controls never wear
  `text-xs` labels.
- **One track for chrome and frame**: both package `NavBar` and the stage wrapper
  use `MEASURE` (`max-w-7xl px-4`), so the wordmark's left edge and the action
  group's right edge equal the MonitorFrame's left/right edges on every viewport
  (verified at 1440px: both x=96..1344; at 375px and 320px: x=16). Fullscreen
  drops the `MEASURE` cap so the frame fills the viewport edge-to-edge.
- **Material boundaries (normative family trinity)**:
  - `Paper` (`--paper`) is only for static content sheets: the `PaperSheet` wiring
    guide and package `Modal`. Torn edges and `Tape` never touch a button, menu,
    Popover, MobileSheet, monitor strip, keyboard shell, or touchpad.
  - `Glass` is only for floating chrome above content (`NavBar`, headerless
    `Popover` menus, `MobileSheet` menu `SHEET`, `CANVAS_PILL` status hint,
    `VirtualKeyboard`, `FloatingTouchpad`, `Toaster`). The monitor frame itself is
    opaque `--surface` card stock and a titled `Popover` is opaque `bg-surface` +
    `paper-optics` (package shell whenever `title` is set), not glass; content
    never sits on translucent glass.
  - `Ink` is package `Button` / `IconButton` / `Chip` / `Switch` controls with
    shared `PRESS` physics; torn-strip `PAPER_STRIP` buttons are retired.
- **Surface hierarchy**: `--bg` desk → `--surface` monitor card / frame strips →
  `--surface-2` recessed tracks and `SectionLabel` bands. Never three stacked
  bordered shadowed cards; separate inner groups with hairlines (`DIVIDE_LIST`)
  and `SectionLabel` bands.
- **Radius vocabulary**: `rounded-full` ink buttons & round `IconButton`; `rounded-card`
  monitor card & modal; `rounded-menu` / `rounded-panel` menus and sheets; `rounded-field`
  square ghost buttons (`IconButton shape="square"`), panel triggers, text fields and
  `ActionDock` cells. Concentric inner radii only where inset media is used (video is
  flush inside the clipped card). No arbitrary `rounded-[Npx]`.
- **Elevation**: `shadow-card` static frame, `shadow-glass` optical glass chrome,
  `shadow-pop` lifted modal/menu surfaces (package fragments carry these). No bare
  or arbitrary `shadow-[...]` strings.
- **z-index ladder (named numeric classes only)**:

  | Tier    | Layer           | Contents                                                                                                                                |
  | ------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
  | `z-20`  | Monitor overlay | `MonitorFrame` overlay slot (`pointer-events-none` shell; interactive `NoSignal` opts into `pointer-events-auto`), overlay cursor marks |
  | `z-50`  | Shell chrome    | Package `NavBar` (unmounted in fullscreen)                                                                                              |
  | `z-60`  | Sheet scrim     | Package `MobileSheet` modal scrim (`bg-scrim-modal`)                                                                                    |
  | `z-90` | Floating chrome / menus | Headerless `Popover` (`MENU`), `MobileSheet` (`SHEET`), `VirtualKeyboard`, `FloatingTouchpad` (floats never open alongside a `Popover`/`MobileSheet` panel) |
  | `z-100` | Modal scrim     | Package `Modal` (paste preview, About, shortcut help)                                                                                   |
  | `z-110` | Notifications   | Package `Toaster`                                                                                                                       |

  Never wrap package `z-90` floats in a positioned `z-30` / `z-40` wrapper — the
  wrapper's stacking context traps the float below chrome (retired bug).

- **Panel ↔ float mutual exclusion**: opening a settings panel
  (`activePanel !== null` — desktop `Popover` or phone `MobileSheet`) closes
  `VirtualKeyboard` and `FloatingTouchpad` via an `App` effect on their open
  atoms; `KeyboardPanel` / `MousePanel` switches likewise close `activePanel`
  when turning a float on. `MobileSheet`'s scrim is `z-60` (below `z-90` floats)
  while its sheet is `z-90` (DOM-later over in-root floats), so leaving a float
  open would otherwise let it poke undimmed through the modal scrim or hide
  behind the sheet with its switch still ON. Closing flips only the open atoms:
  saved positions, drag inertia and HID semantics are unchanged, floats play
  `glass-out` inert immediately, and `VirtualKeyboard` unmount releases any
  latched modifiers.

- **Window-mode display sizing (desktop vs phone)**:
  - **Desktop / non-`useIsMobile()`**: `Stage` passes `aspectRatio` through
    `Toolbar` to package `MonitorFrame` — source `videoWidth / videoHeight` once
    metadata resolves (tracked via `<video>` `loadedmetadata`/`resize` events
    only, never a 1 Hz atom subscription), `16 / 9` when there is no stream or
    dimensions. `MonitorFrame` sizes the MEDIA WELL (`MONITOR_WELL`) to exact
    integer `wellW × wellH` inside its measured flex box via `ResizeObserver`
    (chrome heights and border deducted), so an `object-contain` video fills the
    well with **zero internal letterbox** and tall windows never stretch a
    width-capped card into a near-square black slab. Chrome strips stay on seams
    outside the well, centred on the `MEASURE` track above the family `Footer`.
  - **Phone portrait (`useIsMobile()` and not `immersive`)**: NO `aspectRatio`
    lock on the outer card and NO `MEASURE` paper margins — monitor is a flush
    full-width card (`rounded-none border-0`) where the media well `flex-1` fills
    **all** height between the status strip and bottom `ActionDock` (`w =
    innerWidth`, `bg-black` cinema stage). `<video>` (`object-contain`) renders
    at full screen width on pure black (letterbox is black cinema ground, never
    beige void around a tiny floating box). Family `Footer` stays below dock.
  - **Compact landscape phone (`useLandscapeCompact()`, `src/lib/useLandscapeCompact.ts`)**:
    `(pointer: coarse) and (max-height: 500px) and (orientation: landscape)` —
    four horizontal chrome bands would leave only ~131px picture height at
    `812×375`. This hook (`useSyncExternalStore` + `matchMedia`, SSR snapshot
    `false`) flips the console into the **same immersive stage as native
    fullscreen** (`immersive = fullscreen || compactLandscape` in `Toolbar`,
    `bleedShell = fullscreen || compactLandscape` in `App` for `fullBleed` and
    hiding header/Footer): media well fills `100vw × 100dvh` (`667×375` picture
    for 16:9 instead of `233×131`), floating `TOOLBAR` pill governs. Rotating
    back to portrait (or any resize out of the query) restores header, `Footer`,
    status strip and `ActionDock` automatically. Unlike native-fullscreen touch
    (pill pinned visible), compact-landscape touch auto-hides the pill on idle
    too so the landscape screen is pure picture; its right button offers native
    `画面全屏` (`Maximize2`) when not already in native fullscreen.

- **Touch injection & scroll lock (console law)**:
  - Touch handlers attach at **every viewport width** — the inherited `650px`
    width floor (`TOUCH_MIN_WIDTH`) is **retired** (it disabled touch injection
    on portrait phones, so finger drags never reached the target cursor). Gate
    stays `matchMedia`-reactive on `(any-pointer: coarse)` plus `maxTouchPoints` /
    `ontouchstart` capability check.
  - `input/touchpad.ts` `getCoordinate` returns `{x, y} | null`: gestures starting
    outside the letterbox-corrected rendered picture (`state.outsideTarget`)
    still `preventDefault` (browser never scrolls/zooms) but emit **zero** mouse
    reports and never fall back to a `{0.5, 0.5}` centre jump/click; moving out
    of the picture holds the last valid coordinate. Blur/cancel paths release.
  - Scroll lock: `kvm.css` sets `html, body { overscroll-behavior: none; }`;
    `<video>` carries `touch-none` (it is `size-full` covering the entire media
    well including letterbox bands). `MonitorFrame` `mediaClassName` is only
    `select-none` (NOT `touch-none`) so an interactive `NoSignal` `PaperSheet`
    overlay can still touch-scroll on short viewports. Verified: touch tap/drag
    on picture updates `__zjkvmDemo.state` mouse coords with `buttons === 0`
    after release, `window.scrollY === 0` and `docScrollH === innerHeight`.

- **Immersive picture-fullscreen contract (`画面全屏`)**: `tb.fullscreen` is
  labelled `画面全屏` / `Picture fullscreen` and `tb.exitFullscreen` is
  `退出画面全屏` / `Exit picture fullscreen` (`Minimize2` ↔ `Maximize2` family
  icon rule). `Toolbar` requests native fullscreen on **`document.documentElement`**
  (never `<main>` or a stage subtree) and calls `navigator.keyboard.lock` only
  after `requestFullscreen()` resolves. Fullscreening the document root keeps
  every `body`-portaled package surface (`Popover`, `Modal`, `MobileSheet`,
  `Toaster`) and App-level `VirtualKeyboard` / `FloatingTouchpad` inside the
  fullscreen subtree. App unmounts `Navigation`/`CapabilityBanner` and flips
  `AppShell fullBleed` to `true` (Footer hidden). `MonitorFrame` receives
  `fullscreen immersive`: every status/control/dock bar and radius/border/shadow
  is removed — the `bg-black` media well alone fills the viewport (letterbox on
  black is invisible). Controls come from ONE floating **`TOOLBAR`** optical-glass
  pill inside the `z-20` overlay slot (round `IconButton`s, `LinkStatusChip` on
  `sm+`, shared panel triggers with titled opaque-surface `Popover`s in immersive
  mode, `MobileSheet` on phone portrait, REC, screenshot, capability-gated PiP and exit button):
  - Wakes on `pointermove` (mouse/pen only — finger `pointermove` drags on touch
    do not pop chrome over the picture while dragging) and on `pointerdown` /
    `keydown` (all pointers) via passive window listeners (never `preventDefault`
    — physical keys still forward to the remote machine).
  - Auto-hides after **2.5 s** idle when `!isMobile || compactLandscape` (native
    fullscreen touch keeps it pinned; portrait fullscreen touch keeps it pinned)
    and ONLY while `activePanel === null` (never hides while a panel is in use). When hidden it
    carries `inert` + `pointer-events-none` + `opacity-0` (`transition-opacity dur-base`)
    so neither pointer nor Tab can land on invisible chrome.
  - Touch (`isMobile`) keeps the pill visible at all times (no hover to wake it).
  - Exit via browser-native Esc (native fullscreen) or the pill's exit button;
    exiting restores window-mode bars, adaptive media well and verbatim `Footer`.

- **Touch targets**: `IconButton` default `size-9` (36px), panel triggers `h-9`
  (36px), `Button` default `h-10` (40px; compact panel row action buttons `h-9`
  36px), `ActionDock` cells `min-h-12` (48px), nav `h-14` (56px). Baseline floor follows the family 36–40px
  rules; `STATUS_CHIP` is read-only (`h-6`, 11px mono registered exception).

## 3. Package bricks and fragments (`@hezhijie0327/zjdesign`)

All generic UI bricks, shells, rows, chips and fragments ship from the package;
ZJKVM assembles them with `cn(FRAGMENT, override)` (never template-string
fragment concatenation, never `!` important overrides, never local copies of
package fragments or shell strings).

| Brick / fragment (package)                                                                     | KVM use                                                                                                                                                                                                         |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MonitorFrame` (`MONITOR_FRAME` / `MONITOR_BAR` / `MONITOR_WELL`)                              | Flat monitor card: status strip, desktop control bar, fixed-black media well, overlay slot, bottom dock seam, `fullscreen` visual flag                                                                          |
| `ActionDock` (`ACTION_DOCK` / `ACTION_DOCK_ITEM`)                                              | Phone bottom dock (`设备` / `键盘` / `鼠标`), `aria-expanded` disclosure items                                                                                                                                  |
| `PanelHeader` (`PANEL_HEADER`), `Popover` `title`, `MobileSheet` `title` | Titled sticky opaque-surface panel headers with `data-dialog-close` close buttons (inside opaque `paper-optics` titled `Popover`, phone `MobileSheet`, and `eyebrow` header of the paste-preview `Modal`) |
| `IconButton` `shape="square"` (`ICON_BTN_SQUARE`)                                              | Square-ghost icon buttons on fixed monitor status/control bars (`rounded-field` + `PRESS`)                                                                                                                      |
| `Button` (`BTN_PRIMARY` / `BTN_OUTLINE` / `BTN_GHOST`)                                         | Primary gold CTA (`打开视频`, demo start), outline secondary, ghost panel triggers                                                                                                                              |
| `StatusChip` (`STATUS_CHIP`), `Badge`                                                          | Link/demo `StatusChip size="compact"`; `Badge` soft tones in About capabilities & REC timer; `STATUS_CHIP` fragment for LED chips with `role="img"` + `aria-label` (desktop/non-touch, `min-[360px]:flex`)      |
| `Alert`                                                                                        | `CapabilityBanner` (`tone="warning"` solid `bg-warning-soft` band, never `bg-warning/10`)                                                                                                                       |
| `PaperSheet` (`Tape` sibling physics)                                                          | Two-tape straight no-signal / HDMI-silent guide sheet                                                                                                                                                           |
| `SectionLabel`, `StatusRow`, `ROW_LABEL`, `PANEL_ROW`, `PANEL_COL`, `DIVIDE_LIST`, `CARD_FLAT` | Group bands and row rhythm inside Device / Keyboard / Mouse panels                                                                                                                                              |
| `Segmented`, `Switch`, `Slider`, `Dropdown`, `Button`, `IconButton`                            | Settings controls (package `Segmented` gold selected pill)                                                                                                                                                      |
| `Input` (`inputClassName="kvm-input"` spinner-off), `Textarea`, `Meter`                        | Custom resolution fields use package `Input` (canonical `field-optics` + `focus-within` ring shell, `inputClassName` for center alignment and `.kvm-input` spinner suppression); paste uses package `Textarea`. |
| `Modal`                                                                                        | About, paste preview (cotton paper `bg-paper`, `useDialogFocus`, `paper-in/out`)                                                                                                                                |
| `CANVAS_PILL`, `Spinner`                                                                       | Pending-stream floating glass waiting chip                                                                                                                                                                      |
| `MEASURE`                                                                                      | Shared chrome/content horizontal track                                                                                                                                                                          |
| `ICON_TILE_SOFT`, `EYEBROW`, `CARD_TITLE`                                                      | No-signal guide icon disc, `ZJKVM` eyebrow and serif heading recipe on `PaperSheet`                                                                                                                             |

**Domain-only compositions kept in ZJKVM** (not family-generic, never pushed into
the package): `WiringDiagram` (NanoKVM-USB T/H switch topology SVG on family
tokens, labels with `paint-order: stroke` paper halo so strokes never cross
glyphs), `LinkStatusChip` / `LedReadout` / `StatsReadout` / `RecBadge` (small
atom-subscribing readout leaves in `Toolbar.tsx`). Everything inside them is
built from package bricks/fragments.

## 4. Where paper physics lands

Exactly **two** paper carriers exist in the app:

1. **No-signal / HDMI-silent guide (`PaperSheet`)**: `tapes` at `corner: "start"`
   and `corner: "end"` with deterministic content seeds (`zjkvm-wiring-start` /
   `zjkvm-wiring-end`) and `tilt="none"` — two opposed corner presses cancel
   torque, so the sheet lies straight (0°), and tape + clipped face are siblings
   inside one outer group (package implementation). The outer scroll container is
   `overflow-y-auto` with an inner `m-auto` wrapper so the guide centers when tall
   enough and scrolls from the top (never top-clipped) on short viewports, with
   vertical padding reserved for the tape overhang. `GHOST_TEXT` hollow watermarks
   are **not** used (the old watermark collided with the title glyphs).
2. **Package `Modal`** (About, paste preview): cotton `--paper` sheet, straight,
   no tape.

Nothing else uses torn paper, tape, ruled paper, postmarks or watermarks. The stage
desk behind the monitor is clean `--bg` (the old 32px ruled-line stage texture is
retired).

## 5. Motion

All motion voices come from package tokens and hooks:

- **Ink**: `PRESS` (`active:scale-[0.975]` on `--dur-press`, release on `--dur-base`
  `--ease-spring`) baked into package `Button` / `IconButton` / `Switch` / `ActionDock`.
- **Glass**: `glass-in` / `glass-out` (`--dur-base` enter / `--dur-fast` exit)
  inside package `Popover`, `MobileSheet`, `VirtualKeyboard` and `FloatingTouchpad`;
  App pairs open state with package `useExitPresence` (default `DUR.fast` window)
  for keyboard/touchpad floats.
- **Paper**: `paper-in` / `paper-out` inside package `Modal`.
- **Activity-conditional loop (the ONLY one in ZJKVM)**: `.kvm-rec-dot` in
  `src/styles/kvm.css` runs package keyframes `zj-pulse` at `2.4s ease-in-out
  infinite`, and it mounts **only while recording** (`RecBadge`) — a settled page
  has zero running animations. The recording stop `Square` icon stays steady (no
  double blinking).
- Reduced motion and theme transition stand-down (`.zjs-palette-anim`) ship from
  package `tokens/behaviors.css` and `theme.ts`; KVM never re-implements them.

## 6. Accessibility

- Package primitives carry their roles: switches `role="switch"` + `aria-checked`,
  `Segmented` `role="radiogroup"` + `role="radio"` options, `ActionDock` disclosure
  items `aria-expanded` (and `aria-pressed` only for non-disclosure items), record
  button `aria-pressed`. Desktop panel trigger buttons carry explicit `aria-label`
  so their accessible name survives below `sm` when the visible text span hides.
- LED chips keep `role="img"` + `aria-label` `"NUM/CAPS/SCRL 开/关"` (`On/Off` in EN);
  REC timer digits and pulsing dot are `aria-hidden` inside a `Badge` carrying an
  `sr-only` label, plus a persistent `sr-only` `role="status"` announcing recording
  start/stop events — never every-second ticks.
- Overlay focus contract:
  - `Modal` and `MobileSheet` use package `useDialogFocus` + reference-counted
    `useScrollLock`: on open focus lands on `[data-dialog-close]` (PanelHeader
    close button), Tab/Shift+Tab trap inside, closing `inert` + `pointer-events-none`,
    and focus returns to the previously focused trigger on close start.
  - `Popover` returns focus to its trigger on Esc / non-pointer close; outside
    pointerdown leaves focus where the user clicked (disclosure pattern).
  - **Stacked Modal guard**: `closePanel` (`Popover` `onClose` and `MobileSheet`
    `onClose`) checks `anyModalOpen()` — `[role="dialog"][aria-modal="true"]:not(.kvm-sheet)`
    — so pointerdown or Escape targeting the paste-preview `Modal` closes ONLY the
    `Modal`, never the underlying `Popover` / `MobileSheet` (`.kvm-sheet` excludes the
    sheet itself from the check). `MobileSheet` owns its own scrim, so there is no
    custom document pointerdown dismiss listener to fight it.
- Focus ring `2px` `--accent` from package base; skip link goes to `#stage`
  (`AppShell mainId="stage"`, `skipLabel` from i18n).
- `PaperSheet` tape is decorative/`pointer-events-none` inside package `Tape`;
  `WiringDiagram` is one `role="img"` with `aria-label={t("stage.wiring.title")}`.

## 7. Responsive contract

| Condition                                                                                                                                         | Layout                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Package `useIsMobile()` portrait / non-compact (`(pointer: coarse)` AND (`max-width: 767px` or `max-height: 767px`), not `useLandscapeCompact()`) | Flush full-width monitor (`rounded-none border-0`): status strip on top, black cinema media well `flex-1` filling all middle height (`touch-none` on `<video>`, full-width `object-contain` picture), bottom `ActionDock` + `MobileSheet` sheets; family `Footer` below with `docScrollH === innerHeight`; status strip carries Record / Snapshot / PiP / Fullscreen square `IconButton`s matching the control bar |
| Compact landscape phone (`useLandscapeCompact()`: coarse, `max-height: 500px`, `orientation: landscape`)                                          | Edge-to-edge immersive picture stage (`bleedShell` hides header & `Footer`), full-viewport media well (16:9 picture ≈ `667×375` at `812×375`), floating auto-hiding `TOOLBAR` pill (tap/`pointerdown` wakes, 2.5s idle hides; right button enters native `画面全屏`); titled opaque-surface `Popover`s under the pill open panels                                                                                                                   |
| Non-`useIsMobile()` (desktop & fine-pointer narrow windows, iPad `768px`+)                                                                        | Status strip + middle control bar (`h-9` triggers with `sm:inline` labels, right `IconButton shape="square"` actions, PiP `hidden sm:grid` below `sm`, LEDs `lg:flex`) + anchored `Popover`s + measured `aspectRatio` well on `MEASURE` desk                                                                                                                                                                       |
| Viewport height / aspect                                                                                                                          | Landscape desktop well exact-fits source/16:9 (`aspectRatio`); portrait viewports (including fine-pointer narrow windows / preview panes, via `(orientation: portrait)`) and phone portrait omit `aspectRatio` so the frame fills the stage height; `<video>` `object-contain` (geometry in `stage/videoRect.ts` unchanged); `WiringDiagram` scales to width; `PaperSheet` uses `m-auto` + `overflow-y-auto`       |
| Narrow floor `320px`                                                                                                                              | Verified `documentElement.scrollWidth === innerWidth` and **zero** buttons outside the viewport — no horizontal-scrolling dock row exception needed                                                                                                                                                                                                                                                                |

## 8. Performance, bundle & audit contract

- **1 Hz isolation**: `useVideoStats` runs inside `VideoStatsBridge` (returns null)
  which publishes `videoStatsAtom`; `StatsReadout` and `RecBadge` are small leaf
  components subscribing to stats/duration themselves, so `Stage` and `Toolbar`
  never re-render on telemetry ticks and Popover document listeners stay pinned
  (`closePanel` `useCallback`). All native listeners/intervals clean up on unmount.
- **Demo canvas token colors**: `demoVideo.ts` reads dark token rules via package
  `tokenValue(name, true)` cached once per second (never per-frame stylesheet
  scans, never mid-crossfade computed values), with fallbacks only for the
  pre-stylesheet edge. Fixed test-bar colors are signal constants, not UI chrome.
  Demo `requestAnimationFrame` pausing while the tab is hidden remains by design.
- **Assets & fonts**: zero webfonts, zero raster illustrations in UI (icons inline
  lucide SVG; `WiringDiagram` inline SVG; `PaperSheet` pure CSS). `public/robots.txt`,
  `llms.txt`, `.well-known/ard.json` stay shipped.
- **Bundle snapshot** (published ZJDesign `0.10.0-a1094a1` with media-well `aspectRatio` + `immersive`):
  JS `≈491 kB` (`≈158 kB` gzip), CSS `≈162 kB` (`≈28 kB` gzip).
- **Lighthouse gate** (`pnpm run audit`, plus `LH_FORM_FACTOR=mobile`):
  measured desktop `100 / 100 / 100 / 100`, mobile `100 / 100 / 100 / 100`
  (clean traces; transient host non-script stalls on a shared Windows machine
  are handled by the AUDIT.md §2 / §7 re-run rule, never threshold changes)
  (Performance ≥ 90, A11y / BP / SEO = 100). Fifth category `agentic-browsing`
  scores `98` from the honest `text/html` ARD entry type — accepted insight
  (AUDIT.md §2), not chased.

## 9. Two-way sync checklist with ZJDesign

Component shells and fragments belong in `@hezhijie0327/zjdesign` FIRST, then
ZJKVM consumes them — never fork a generic brick into ZJKVM:

- **Fragments**: `src/styles/fragments.ts` (package) ↔ package `DESIGN.md` §3
  mechanical table (contract test `tokens-contract.test.tsx`) ↔ ZJBlog `DESIGN.md`
  §5 semantics table. The monitor/console fragments (`ICON_BTN_SQUARE`,
  `PANEL_HEADER`, `MONITOR_FRAME`, `MONITOR_BAR`, `MONITOR_WELL`, `ACTION_DOCK`,
  `ACTION_DOCK_ITEM`) live there.
- **Components**: `src/media/MonitorFrame.tsx` (`./media` + `.`), `src/elements/ActionDock`,
  `src/elements/PanelHeader`, `IconButton shape`, `Popover title`, `MobileSheet title`
  (package, with unit tests in `tests/monitor-console.test.tsx` and playground demo
  `MonitorFrame` in `#/media/monitor-frame`).
- **Tokens & theme**: package `src/tokens/*` and `hooks/theme.ts` only; KVM adds none.
- **KVM-only CSS**: `src/styles/kvm.css` holds only `.kvm-rec-dot` (activity pulse)
  and `.kvm-input` (native number spinner suppression). No stage background or
  keycap/scrollbar chrome copies in app CSS.
