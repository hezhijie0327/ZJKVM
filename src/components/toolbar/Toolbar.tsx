import {
  ActionDock,
  Badge,
  Button,
  formatDuration,
  IconButton,
  MobileSheet,
  MonitorFrame,
  Popover,
  toast as pushToast,
  StatusChip,
} from "@hezhijie0327/zjdesign";
import { useIsMobile } from "@hezhijie0327/zjdesign/hooks";
import { cn, STATUS_CHIP, TOOLBAR, TOOLBAR_DIVIDER } from "@hezhijie0327/zjdesign/styles";
import { useAtomValue, useSetAtom } from "jotai";
import {
  Cable,
  Camera,
  Keyboard as KeyboardIcon,
  type LucideIcon,
  Maximize2,
  Minimize2,
  MousePointer2,
  PictureInPicture2,
  Square,
  Video,
} from "lucide-react";
import { type ReactNode, type RefObject, useCallback, useEffect, useRef, useState } from "react";
import { supportsKeyboardLock, supportsPictureInPicture } from "@/lib/browser";
import { useI18n } from "@/lib/i18n";
import { downloadBlob } from "@/lib/recorder";
import { captureFrame, copyBlobToClipboard } from "@/lib/snapshot";
import {
  activePanelAtom,
  type ConsolePanel,
  demoModeAtom,
  ledsAtom,
  recordingAtom,
  recordingDurationAtom,
  serialStateAtom,
  usbConnectedAtom,
  videoRefAtom,
  videoStatsAtom,
  videoStreamAtom,
} from "@/state/atoms";
import { DevicePanel, KeyboardPanel, MousePanel } from "./panels";
import { useRecording } from "./useRecording";

/** True while a real Modal dialog (paste preview) is open above a Popover or
 *  MobileSheet — their close handlers stand down so modal clicks/Escape only
 *  dismiss the top dialog, never both layers. MobileSheets carry .kvm-sheet. */
function anyModalOpen(): boolean {
  return document.querySelectorAll('[role="dialog"][aria-modal="true"]:not(.kvm-sheet)').length > 0;
}

/** The monitor frame's chrome assembly (KVM domain wiring over ZJDesign
 *  MonitorFrame / ActionDock / Popover / MobileSheet bricks):
 *  - desktop: status strip + control bar on the frame seams, anchored strong-
 *    glass titled Popovers below each trigger;
 *  - mobile: status strip (status + REC + record/fullscreen icons) + bottom
 *    ActionDock opening native MobileSheets;
 *  - fullscreen: native fullscreen on document.documentElement keeps every
 *    body-portaled overlay inside the fullscreen subtree. */
export function Toolbar({
  children,
  overlay,
  aspectRatio,
  fullscreen,
  compactLandscape,
}: {
  children: ReactNode;
  overlay?: ReactNode;
  aspectRatio?: number;
  fullscreen: boolean;
  compactLandscape: boolean;
}) {
  const { t } = useI18n();
  const activePanel = useAtomValue(activePanelAtom);
  const setActivePanel = useSetAtom(activePanelAtom);
  const video = useAtomValue(videoRefAtom);
  const isMobile = useIsMobile();
  // Lifecycle hook stays mounted once across desktop/mobile layout branches.
  const { recording, toggleRecording } = useRecording();

  const deviceButtonRef = useRef<HTMLButtonElement>(null);
  const keyboardButtonRef = useRef<HTMLButtonElement>(null);
  const mouseButtonRef = useRef<HTMLButtonElement>(null);
  const lastPanelRef = useRef<ConsolePanel | null>(activePanel);
  if (activePanel !== null) {
    lastPanelRef.current = activePanel;
  }
  const panelKey = activePanel ?? lastPanelRef.current;

  // Stable close for Popover & MobileSheet: re-subscribing document listeners
  // on identity churn is avoided, and open Modals close alone.
  const closePanel = useCallback(() => {
    if (!anyModalOpen()) setActivePanel(null);
  }, [setActivePanel]);

  const togglePanel = useCallback(
    (panel: ConsolePanel) => {
      setActivePanel(activePanel === panel ? null : panel);
    },
    [activePanel, setActivePanel],
  );

  /* ── Screenshot ── */
  const snapshot = useCallback(async () => {
    if (!video?.videoWidth) {
      pushToast(t("toast.snapFail"), "danger");
      return;
    }
    try {
      const blob = await captureFrame(video);
      downloadBlob(blob, `zjkvm-snapshot-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.png`);
      try {
        await copyBlobToClipboard(blob);
        pushToast(t("toast.snapCopied"));
      } catch {
        pushToast(t("toast.snapSaved"));
      }
    } catch {
      pushToast(t("toast.snapFail"), "danger");
    }
  }, [video, t]);

  /* ── Picture in picture ── */
  const togglePip = useCallback(async () => {
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (video) {
        await video.requestPictureInPicture();
      }
    } catch {
      pushToast(t("toast.pipFail"), "danger");
    }
  }, [video, t]);

  /* ── Fullscreen on document.documentElement (+ keyboard.lock) ── */
  type KeyboardLock = { lock?: (keys?: string[]) => Promise<void>; unlock?: () => void };
  const keyboardApi = supportsKeyboardLock()
    ? (navigator as Navigator & { keyboard: KeyboardLock }).keyboard
    : undefined;

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        keyboardApi?.unlock?.();
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
        setActivePanel(null);
        // only lock OS keys once fullscreen actually took
        await keyboardApi?.lock?.(["MetaLeft", "MetaRight", "AltLeft", "AltRight"]);
      }
    } catch {
      // fullscreen rejected — ignore
    }
  }, [keyboardApi, setActivePanel]);

  const PANELS: Record<ConsolePanel, ReactNode> = {
    devices: <DevicePanel />,
    keyboard: <KeyboardPanel />,
    mouse: <MousePanel />,
  };

  const PANEL_LABELS: Record<ConsolePanel, string> = {
    devices: t("tb.devices"),
    keyboard: t("tb.keyboard"),
    mouse: t("tb.mouse"),
  };

  const PANEL_BUTTONS: {
    key: ConsolePanel;
    ref: RefObject<HTMLButtonElement | null>;
    Icon: LucideIcon;
  }[] = [
    { key: "devices", ref: deviceButtonRef, Icon: Cable },
    { key: "keyboard", ref: keyboardButtonRef, Icon: KeyboardIcon },
    { key: "mouse", ref: mouseButtonRef, Icon: MousePointer2 },
  ];

  // Immersive fullscreen floating chrome: auto-hide after idle unless a panel
  // is open (touch always keeps it reachable). Passive window listeners only
  // wake chrome — never preventDefault on keys meant for the remote machine.
  const [chromeAwake, setChromeAwake] = useState(true);
  const idleTimerRef = useRef<number | null>(null);
  const activePanelRef = useRef(activePanel);
  activePanelRef.current = activePanel;

  const wakeChrome = useCallback(() => {
    setChromeAwake(true);
    if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
    idleTimerRef.current = window.setTimeout(() => {
      if (activePanelRef.current === null) setChromeAwake(false);
    }, 2500);
  }, []);

  const immersive = fullscreen || compactLandscape;
  // Bottom dock sheets belong to the dock: in immersive modes (pill at top of
  // viewport) menus anchor under the pill trigger instead of sliding up detached.
  const dockSheets = isMobile && !immersive;

  useEffect(() => {
    if (!immersive) {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
      setChromeAwake(true);
      return;
    }
    // Touch drags on the picture must not pop chrome over it on every move:
    // mouse/pen movement wakes chrome, touch wakes on tap (pointerdown) only.
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "mouse" || event.pointerType === "pen") wakeChrome();
    };
    wakeChrome();
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", wakeChrome, { passive: true });
    window.addEventListener("keydown", wakeChrome);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", wakeChrome);
      window.removeEventListener("keydown", wakeChrome);
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
    };
  }, [immersive, wakeChrome]);

  const chromeHidden = immersive && (!isMobile || compactLandscape) && !chromeAwake && activePanel === null;

  const panelTriggers = (round: boolean) =>
    PANEL_BUTTONS.map(({ key, ref, Icon }) => {
      const label = PANEL_LABELS[key];
      return (
        <span className="relative shrink-0" key={key}>
          <Button
            ref={ref}
            variant="ghost"
            aria-label={label}
            title={label}
            aria-haspopup="dialog"
            aria-expanded={activePanel === key}
            onClick={() => togglePanel(key)}
            className={cn(
              "h-9 w-9 px-0 text-control sm:w-auto sm:px-3",
              round ? "rounded-full" : "rounded-field",
              activePanel === key && "bg-accent-soft text-accent hover:bg-accent-soft hover:text-accent",
            )}
          >
            <Icon aria-hidden="true" className="size-4 shrink-0" />
            <span className="hidden sm:inline">{label}</span>
          </Button>
          {!dockSheets && (
            <Popover
              open={activePanel === key}
              onClose={closePanel}
              anchorRef={ref}
              role="dialog"
              side={immersive ? "auto" : "bottom"}
              align={immersive ? "center" : "start"}
              variant="strong"
              title={label}
              className={cn("max-w-[calc(100vw-1.5rem)]", key === "keyboard" ? "w-96" : "w-88")}
            >
              {PANELS[key]}
            </Popover>
          )}
        </span>
      );
    });

  const fullscreenChrome = immersive ? (
    <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-center px-3">
      <div
        role="toolbar"
        aria-label="KVM"
        data-zj-bar
        aria-orientation="horizontal"
        inert={chromeHidden || undefined}
        className={cn(
          TOOLBAR,
          "pointer-events-auto max-w-full select-none transition-opacity dur-base",
          chromeHidden && "pointer-events-none opacity-0",
        )}
      >
        <span className="hidden shrink-0 sm:inline-flex">
          <LinkStatusChip />
        </span>
        {panelTriggers(true)}
        <span aria-hidden="true" className={TOOLBAR_DIVIDER} />
        <IconButton
          label={recording ? t("rec.stop") : t("rec.start")}
          aria-pressed={recording}
          onClick={() => void toggleRecording()}
          className={cn("shrink-0", recording && "bg-danger-soft text-danger hover:bg-danger-soft hover:text-danger")}
        >
          {recording ? (
            <Square aria-hidden="true" className="size-3.5 fill-current" />
          ) : (
            <Video aria-hidden="true" className="size-4" />
          )}
        </IconButton>
        <IconButton label={t("tb.screenshot")} onClick={() => void snapshot()} className="shrink-0">
          <Camera aria-hidden="true" className="size-4" />
        </IconButton>
        {supportsPictureInPicture() && (
          <IconButton label={t("tb.pip")} onClick={() => void togglePip()} className="hidden shrink-0 sm:grid">
            <PictureInPicture2 aria-hidden="true" className="size-4" />
          </IconButton>
        )}
        <IconButton
          label={fullscreen ? t("tb.exitFullscreen") : t("tb.fullscreen")}
          onClick={() => void toggleFullscreen()}
          className="shrink-0"
        >
          {fullscreen ? (
            <Minimize2 aria-hidden="true" className="size-4" />
          ) : (
            <Maximize2 aria-hidden="true" className="size-4" />
          )}
        </IconButton>
      </div>
    </div>
  ) : null;

  const fullscreenButton = (mobileTop = false) => (
    <IconButton
      label={t(fullscreen ? "tb.exitFullscreen" : "tb.fullscreen")}
      shape="square"
      onClick={() => void toggleFullscreen()}
      className={mobileTop ? "shrink-0" : undefined}
    >
      {fullscreen ? (
        <Minimize2 aria-hidden="true" className="size-4" />
      ) : (
        <Maximize2 aria-hidden="true" className="size-4" />
      )}
    </IconButton>
  );

  const recordButton = () => (
    <IconButton
      label={recording ? t("rec.stop") : t("rec.start")}
      shape="square"
      aria-pressed={recording}
      onClick={() => void toggleRecording()}
      className={cn("shrink-0", recording && "bg-danger-soft text-danger hover:bg-danger-soft hover:text-danger")}
    >
      {recording ? (
        <Square aria-hidden="true" className="size-3.5 fill-current" />
      ) : (
        <Video aria-hidden="true" className="size-4" />
      )}
    </IconButton>
  );

  return (
    <>
      <MonitorFrame
        fullscreen={immersive}
        immersive={immersive}
        aspectRatio={immersive || isMobile ? undefined : aspectRatio}
        className={!immersive && isMobile ? "rounded-none border-0" : undefined}
        mediaClassName="select-none"
        status={
          <div className="flex min-w-0 items-center gap-2" role="group" aria-label={t("status.info")}>
            <LinkStatusChip />
            <StatsReadout mobile={isMobile} />
          </div>
        }
        statusActions={
          <>
            <RecBadge />
            {!isMobile && <LedReadout />}
            {isMobile && (
              <>
                {recordButton()}
                <IconButton
                  label={t("tb.screenshot")}
                  shape="square"
                  onClick={() => void snapshot()}
                  className="shrink-0"
                >
                  <Camera aria-hidden="true" className="size-4" />
                </IconButton>
                {supportsPictureInPicture() && (
                  <IconButton
                    label={t("tb.pip")}
                    shape="square"
                    onClick={() => void togglePip()}
                    className="hidden shrink-0 min-[360px]:grid"
                  >
                    <PictureInPicture2 aria-hidden="true" className="size-4" />
                  </IconButton>
                )}
                {fullscreenButton(true)}
              </>
            )}
          </>
        }
        controls={isMobile ? undefined : panelTriggers(false)}
        controlActions={
          isMobile ? undefined : (
            <>
              {recordButton()}
              <IconButton label={t("tb.screenshot")} shape="square" onClick={() => void snapshot()}>
                <Camera aria-hidden="true" className="size-4" />
              </IconButton>
              {supportsPictureInPicture() && (
                <IconButton
                  label={t("tb.pip")}
                  shape="square"
                  onClick={() => void togglePip()}
                  className="hidden sm:grid"
                >
                  <PictureInPicture2 aria-hidden="true" className="size-4" />
                </IconButton>
              )}
              {fullscreenButton()}
            </>
          )
        }
        dock={
          dockSheets ? (
            <ActionDock
              label="KVM"
              activeKey={activePanel}
              onSelect={(key) => togglePanel(key as ConsolePanel)}
              items={PANEL_BUTTONS.map(({ key, Icon }) => ({
                key,
                label: PANEL_LABELS[key],
                icon: <Icon />,
                expanded: activePanel === key,
              }))}
            />
          ) : undefined
        }
        overlay={
          immersive ? (
            <>
              {overlay}
              {fullscreenChrome}
            </>
          ) : (
            overlay
          )
        }
      >
        {children}
      </MonitorFrame>

      {dockSheets && (
        <MobileSheet
          open={activePanel !== null}
          onClose={closePanel}
          label={panelKey ? PANEL_LABELS[panelKey] : PANEL_LABELS.devices}
          title={panelKey ? PANEL_LABELS[panelKey] : PANEL_LABELS.devices}
          closeLabel={t("common.close")}
          className="kvm-sheet"
        >
          {panelKey ? PANELS[panelKey] : null}
        </MobileSheet>
      )}

      {/* Recording transitions announced once — timer digits stay aria-hidden. */}
      <span className="sr-only" role="status">
        {recording ? t("rec.live") : ""}
      </span>
    </>
  );
}

/** Live HID/demo link readback (compact StatusChip), hint on hover. */
function LinkStatusChip() {
  const { t } = useI18n();
  const demo = useAtomValue(demoModeAtom);
  const serialState = useAtomValue(serialStateAtom);
  const usb = useAtomValue(usbConnectedAtom);

  const tone = demo
    ? "demo"
    : serialState === "connected"
      ? usb === false
        ? "pending"
        : "ok"
      : serialState === "connecting"
        ? "pending"
        : "idle";
  const text = demo
    ? t("status.demo")
    : serialState === "connecting"
      ? t("connect.connecting")
      : serialState === "connected" && usb !== false
        ? `${t("status.hid")} ${t("common.on")}`
        : `${t("status.hid")} ${t("common.off")}`;

  return (
    <span title={t("status.hidHint")} className="shrink-0">
      <StatusChip size="compact" tone={tone} text={text} />
    </span>
  );
}

/** Capture telemetry mono readout — only this span re-renders on 1 Hz stats. */
function StatsReadout({ mobile }: { mobile: boolean }) {
  const { t } = useI18n();
  const stream = useAtomValue(videoStreamAtom);
  const stats = useAtomValue(videoStatsAtom);
  if (!stream || stats.width <= 0) return null;
  return (
    <span
      title={t("status.statsHint")}
      className={cn(
        "truncate font-mono text-xs tabular-nums text-ink-2",
        mobile ? "hidden min-[380px]:inline" : "hidden md:inline",
      )}
    >
      {stats.width}×{stats.height}
      {!mobile && stats.fps !== null && stats.fps > 0 ? ` · ${stats.fps} fps` : ""}
    </span>
  );
}

/** Target NUM/CAPS/SCRL lock LEDs — desktop status strip (`lg+`). */
function LedReadout() {
  const { t } = useI18n();
  const leds = useAtomValue(ledsAtom);
  const hint = t("led.hint");
  const items = [
    { label: t("led.num"), on: leds.num },
    { label: t("led.caps"), on: leds.caps },
    { label: t("led.scroll"), on: leds.scroll },
  ];
  return (
    <span className="hidden items-center gap-1 min-[360px]:flex">
      {items.map(({ label, on }) => (
        <span
          key={label}
          role="img"
          className={cn(STATUS_CHIP, on && "border-accent bg-accent-soft text-accent")}
          title={hint}
          aria-label={`${label} ${on ? t("common.on") : t("common.off")}`}
        >
          <span aria-hidden="true" className={cn("size-1.5 rounded-full", on ? "bg-accent-strong" : "bg-line")} />
          {label}
        </span>
      ))}
    </span>
  );
}

/** REC timer badge — 1 Hz duration subscription stays inside this leaf. */
function RecBadge() {
  const { t } = useI18n();
  const recording = useAtomValue(recordingAtom);
  const duration = useAtomValue(recordingDurationAtom);
  if (!recording) return null;
  return (
    <Badge tone="danger" variant="soft" className="font-mono tabular-nums">
      <span className="sr-only">{t("nav.recording")}</span>
      <span aria-hidden="true" className="kvm-rec-dot size-1.5 rounded-full bg-danger" />
      <span aria-hidden="true">{formatDuration(duration * 1000)}</span>
    </Badge>
  );
}
