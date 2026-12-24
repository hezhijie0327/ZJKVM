import { GripDots, IconButton, Popover, toast as pushToast } from "@hezhijie0327/zjdesign";
import { useDragPosition, useExitPresence, useIsMobile } from "@hezhijie0327/zjdesign/hooks";
import { cn, GLASS_STRONG, SCROLLBAR_NONE, TOOLBAR, TOOLBAR_DIVIDER } from "@hezhijie0327/zjdesign/styles";
import { useAtomValue, useSetAtom } from "jotai";
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Keyboard as KeyboardIcon,
  Maximize2,
  Minimize2,
  MousePointer2,
  PictureInPicture2,
  Square,
  Usb,
  Video,
} from "lucide-react";
import { type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { supportsKeyboardLock, supportsPictureInPicture } from "@/lib/browser";
import { useI18n } from "@/lib/i18n";
import { downloadBlob } from "@/lib/recorder";
import { captureFrame, copyBlobToClipboard } from "@/lib/snapshot";
import { activePanelAtom, type ConsolePanel, toolbarCollapsedAtom, toolbarPosAtom, videoRefAtom } from "@/state/atoms";
import { DevicePanel, KeyboardPanel, MousePanel } from "./panels";
import { useRecording } from "./useRecording";

/** Console toolbar. Desktop: draggable glass pill under the navigation, one
 *  panel open at a time (anchored popovers). Mobile: a fixed bottom dock —
 *  one scrollable button row (safe-area aware) with the open panel rendered
 *  as a sheet above the dock, so the status bar never gets covered. */
/** True while ANY package Modal (portaled to body) is open — its clicks must
 *  not dismiss the toolbar panel (the paste preview lives inside it). */
function anyModalOpen(exclude?: Element | null): boolean {
  // the panel sheet is a dialog too — callers pass it so the sheet's own
  // dismiss guards don't see the sheet as "another modal" (which would
  // dead-lock outside-tap and Escape dismissal entirely)
  return Array.from(document.querySelectorAll('[role="dialog"][aria-modal="true"]')).some((el) => el !== exclude);
}

export function Toolbar() {
  const { t } = useI18n();
  const activePanel = useAtomValue(activePanelAtom);
  const setActivePanel = useSetAtom(activePanelAtom);
  const collapsed = useAtomValue(toolbarCollapsedAtom);
  const setCollapsed = useSetAtom(toolbarCollapsedAtom);
  const pos = useAtomValue(toolbarPosAtom);
  const setPos = useSetAtom(toolbarPosAtom);
  const video = useAtomValue(videoRefAtom);

  const toolbarRef = useRef<HTMLDivElement>(null);
  const deviceButtonRef = useRef<HTMLButtonElement>(null);
  const keyboardButtonRef = useRef<HTMLButtonElement>(null);
  const mouseButtonRef = useRef<HTMLButtonElement>(null);

  const [dragging, setDragging] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const lastPanelRef = useRef<ConsolePanel | null>(activePanel);
  if (activePanel !== null) {
    lastPanelRef.current = activePanel;
  }
  const panelKey = activePanel ?? lastPanelRef.current;
  const { render: panelRendered, closing: panelClosing } = useExitPresence(activePanel !== null);

  // the sheet is a stage surface, not a dead end: an outside tap or Escape
  // dismisses it (the pill itself is exempt — its button toggles)
  useEffect(() => {
    if (activePanel === null) {
      return;
    }
    const onDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (anyModalOpen(panelRef.current)) {
        return;
      }
      if (panelRef.current?.contains(target) || toolbarRef.current?.contains(target)) {
        return;
      }
      // the desktop Popover portals its panel to body — outside both refs
      // above; the marker class is the only way to recognize panel clicks
      // (a missed click reads as "outside" and the closing panel goes inert
      // under the pointer, so the control never receives it)
      if (target instanceof Element && target.closest(".kvm-toolbar-panel")) {
        return;
      }
      setActivePanel(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !anyModalOpen(panelRef.current)) {
        setActivePanel(null);
      }
    };
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [activePanel, setActivePanel]);
  const isMobile = useIsMobile();
  const togglePanel = useCallback(
    (panel: ConsolePanel) => {
      // the mobile sheet anchors under the pill; a pill dragged to the
      // stage bottom would open it past the clipped stage, so the pill
      // returns to its home row first
      if (isMobile && activePanel !== panel && pos.y > 48) {
        setPos({ ...pos, y: 48 });
      }
      setActivePanel(activePanel === panel ? null : panel);
    },
    [activePanel, setActivePanel, isMobile, pos, setPos],
  );
  // Stable onClose: the Popover re-subscribes document listeners whenever the
  // identity changes, and this component's parents re-render at 1 Hz.
  const closePanel = useCallback(() => setActivePanel(null), [setActivePanel]);

  /* ── Drag (any pointer: mouse drag, touch drag via touch-none) ── */
  /* The pill lives in stage coordinates (absolute top-2 inside #stage) — the
     clamp runs against the stage box with nav/footer clearance, not the
     viewport, or the pill escapes past the stage edge and strands half-clipped. */
  const clampToStage = useCallback((next: { x: number; y: number }, width: number, height: number) => {
    const stage = document.getElementById("stage");
    const sw = stage?.clientWidth ?? window.innerWidth;
    const sh = stage?.clientHeight ?? window.innerHeight;
    const maxX = sw / 2 - width / 2 - 8;
    return {
      x: Math.max(-maxX, Math.min(maxX, next.x)),
      y: Math.max(48, Math.min(sh - height - 48, next.y)),
    };
  }, []);

  /* A saved position from an older clamp policy self-heals on mount. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: mount-time heal only
  useLayoutEffect(() => {
    const width = toolbarRef.current?.offsetWidth ?? 400;
    const height = toolbarRef.current?.offsetHeight ?? 36;
    const clamped = clampToStage(pos, width, height);
    if (clamped.x !== pos.x || clamped.y !== pos.y) setPos(clamped);
  }, []);

  const onHandlePointerDown = useDragPosition({
    getPos: () => pos,
    getSize: () => {
      // the ref exists on both desktop and mobile branches — size is real
      return {
        width: toolbarRef.current?.offsetWidth ?? 400,
        height: toolbarRef.current?.offsetHeight ?? 36,
      };
    },
    onStart: () => setDragging(true),
    onMove: (pos, { width, height }) => setPos(clampToStage(pos, width, height)),
    onEnd: () => setDragging(false),
  });

  /* ── Recording ── */
  const { recording, toggleRecording } = useRecording();

  /* ── Screenshot ── */
  const snapshot = async () => {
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
  };

  /* ── Picture in picture ── */
  const togglePip = async () => {
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (video) {
        await video.requestPictureInPicture();
      }
    } catch {
      pushToast(t("toast.pipFail"), "danger");
    }
  };

  /* ── Fullscreen (+ keyboard lock so Win/Cmd reach the target machine) ── */
  type KeyboardLock = { lock?: (keys?: string[]) => Promise<void>; unlock?: () => void };
  const keyboardApi = supportsKeyboardLock()
    ? (navigator as Navigator & { keyboard: KeyboardLock }).keyboard
    : undefined;

  useEffect(() => {
    const sync = () => setIsFullscreen(Boolean(document.fullscreenElement));
    sync();
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        keyboardApi?.unlock?.();
        await document.exitFullscreen();
      } else {
        const stage = toolbarRef.current?.closest(".kvm-stage");
        if (!stage) return;
        await stage.requestFullscreen();
        // only lock OS keys once fullscreen actually took
        await keyboardApi?.lock?.(["MetaLeft", "MetaRight", "AltLeft", "AltRight"]);
      }
    } catch {
      // fullscreen rejected — ignore
    }
  };

  /** The three panel toggles: each lives in its own positioned wrapper so
   *  the anchored Popover opens under ITS button, not the bar's centre. */
  const panelButtons = (withPopovers: boolean) =>
    PANEL_BUTTONS.map(({ key, ref, icon, label }) => (
      <span className="relative shrink-0" key={key}>
        <IconButton
          ref={ref}
          label={label}
          active={activePanel === key}
          expanded={activePanel === key}
          onClick={() => togglePanel(key)}
          className="shrink-0"
        >
          {icon}
        </IconButton>
        {withPopovers ? (
          <Popover
            open={activePanel === key}
            onClose={() => {
              if (!anyModalOpen()) closePanel();
            }}
            anchorRef={ref}
            className={cn(
              // dismiss guard's marker — see the onDown effect above
              "kvm-toolbar-panel",
              key === "keyboard" ? "w-96 max-w-[calc(100vw-1.5rem)]" : "w-80 max-w-[calc(100vw-1.5rem)]",
            )}
          >
            {PANELS[key]}
          </Popover>
        ) : null}
      </span>
    ));

  const buttons = () => (
    <>
      <span aria-hidden="true" className={TOOLBAR_DIVIDER} />

      <IconButton
        label={recording ? t("rec.stop") : t("rec.start")}
        aria-pressed={recording}
        onClick={toggleRecording}
        className={cn("shrink-0", recording && "text-danger hover:text-danger")}
      >
        {recording ? (
          // live: the stop glyph blinks with the same 2.4 s rhythm as the
          // picture-badge REC dot
          <Square aria-hidden="true" className="kvm-rec-dot size-4 fill-current" />
        ) : (
          <Video aria-hidden="true" className="size-4" />
        )}
      </IconButton>
      <IconButton label={t("tb.screenshot")} onClick={snapshot} className="shrink-0">
        <Camera aria-hidden="true" className="size-4" />
      </IconButton>
      {supportsPictureInPicture() && (
        <IconButton label={t("tb.pip")} onClick={togglePip} className="shrink-0">
          <PictureInPicture2 aria-hidden="true" className="size-4" />
        </IconButton>
      )}

      <span aria-hidden="true" className={TOOLBAR_DIVIDER} />

      <IconButton
        label={t(isFullscreen ? "tb.exitFullscreen" : "tb.fullscreen")}
        onClick={toggleFullscreen}
        className="shrink-0"
      >
        {isFullscreen ? (
          <Minimize2 aria-hidden="true" className="size-4" />
        ) : (
          <Maximize2 aria-hidden="true" className="size-4" />
        )}
      </IconButton>
      <IconButton label={t("tb.collapse")} onClick={() => setCollapsed(true)} className="shrink-0">
        <ChevronUp aria-hidden="true" className="size-4" />
      </IconButton>
    </>
  );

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

  const PANEL_BUTTONS = [
    {
      key: "devices" as const,
      ref: deviceButtonRef,
      icon: <Usb aria-hidden="true" className="size-4" />,
      label: t("tb.devices"),
    },
    {
      key: "keyboard" as const,
      ref: keyboardButtonRef,
      icon: <KeyboardIcon aria-hidden="true" className="size-4" />,
      label: t("tb.keyboard"),
    },
    {
      key: "mouse" as const,
      ref: mouseButtonRef,
      icon: <MousePointer2 aria-hidden="true" className="size-4" />,
      label: t("tb.mouse"),
    },
  ];

  if (collapsed) {
    return (
      // absolute like the expanded pill (not fixed): a viewport-fixed top-2
      // would sit under the sticky navigation (z-50) and become unreachable.
      // justify-end: Chrome paints its native picture-in-picture placeholder
      // at the video's top CENTER — a centered chevron lands right on it.
      <div className="pointer-events-none absolute inset-x-0 top-2 z-40 flex justify-end px-2">
        <div className="pointer-events-auto">
          <IconButton label={t("tb.expand")} active onClick={() => setCollapsed(false)} className="shadow-pop">
            <ChevronDown aria-hidden="true" className="size-4" />
          </IconButton>
        </div>
      </div>
    );
  }

  if (isMobile) {
    return (
      <>
        {/* Floating pill dock at the top of the stage — same grammar, free
            drag and collapse as desktop. absolute (not fixed): it anchors to
            the stage below the page header; a viewport-fixed top would hide
            under the header. */}
        <div
          role="toolbar"
          aria-label="KVM"
          aria-orientation="horizontal"
          className="pointer-events-none absolute inset-x-0 top-2 z-40 flex justify-center px-2"
          style={{ transform: `translateY(${pos.y}px)` }}
        >
          <div
            ref={toolbarRef}
            className={cn(
              TOOLBAR,
              SCROLLBAR_NONE,
              "pointer-events-auto max-w-full select-none overflow-x-auto",
              dragging && "cursor-grabbing",
            )}
            style={{ transform: `translateX(${pos.x}px)` }}
          >
            {/* pointer-only affordance — dragging has no keyboard path, so it
                stays out of the AT tree and tab order */}
            <button
              type="button"
              aria-hidden="true"
              tabIndex={-1}
              onPointerDown={onHandlePointerDown}
              className="grid size-8 shrink-0 cursor-grab touch-none place-items-center rounded-full text-ink-3 transition-colors active:text-ink"
            >
              <GripDots />
            </button>
            {panelButtons(false)}
            {buttons()}
          </div>
        </div>

        {/* Panel sheet drops from under the pill — anchored to the pill's
            live offset (the drag moves it), dismissible outside/Escape */}
        {panelRendered && panelKey && PANELS[panelKey] ? (
          <div
            aria-label={PANEL_LABELS[panelKey]}
            aria-modal="true"
            ref={panelRef}
            role="dialog"
            inert={panelClosing || undefined}
            className={cn(
              "rounded-panel",
              GLASS_STRONG,
              "absolute inset-x-2 z-40 max-h-[60dvh] overflow-y-auto overscroll-contain",
              panelClosing ? "animate-glass-out" : "animate-glass-in",
            )}
            style={{ top: `calc(0.5rem + ${pos.y}px + 3.375rem)` }}
          >
            {PANELS[panelKey]}
          </div>
        ) : null}
      </>
    );
  }

  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-2 z-40 flex justify-center px-2"
      style={{ transform: `translateY(${pos.y}px)` }}
    >
      <div
        ref={toolbarRef}
        className={cn(
          TOOLBAR,
          SCROLLBAR_NONE,
          "pointer-events-auto max-w-[calc(100vw-1rem)] select-none overflow-x-auto",
          dragging && "cursor-grabbing",
        )}
        style={{ transform: `translateX(${pos.x}px)` }}
        role="toolbar"
        aria-label="KVM"
        aria-orientation="horizontal"
      >
        {/* pointer-only affordance — dragging has no keyboard path, so it
            stays out of the AT tree and tab order */}
        <button
          type="button"
          aria-hidden="true"
          tabIndex={-1}
          onPointerDown={onHandlePointerDown}
          className={cn(
            "grid size-8 cursor-grab touch-none place-items-center rounded-full text-ink-3 transition-colors hover:text-ink",
            dragging && "cursor-grabbing",
          )}
        >
          <GripDots />
        </button>

        {panelButtons(true)}
        {buttons()}
      </div>
    </div>
  );
}
