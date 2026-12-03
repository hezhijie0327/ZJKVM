import { GripDots, IconButton, Popover, toast as pushToast } from "@hezhijie0327/zjdesign";
import { useDragPosition, useIsMobile } from "@hezhijie0327/zjdesign/hooks";
import { CARD, cn, SCROLLBAR_NONE, TOOLBAR, TOOLBAR_DIVIDER } from "@hezhijie0327/zjdesign/styles";
import { useAtomValue, useSetAtom } from "jotai";
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Keyboard as KeyboardIcon,
  Maximize,
  MousePointer2,
  PictureInPicture2,
  Square,
  Usb,
  Video,
} from "lucide-react";
import { type ReactNode, useCallback, useLayoutEffect, useRef, useState } from "react";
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
  const isMobile = useIsMobile();
  const togglePanel = useCallback(
    (panel: ConsolePanel) => {
      setActivePanel(activePanel === panel ? null : panel);
    },
    [activePanel, setActivePanel],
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

  const buttons = (withAnchors: boolean) => (
    <>
      <IconButton
        ref={withAnchors ? deviceButtonRef : undefined}
        label={t("tb.devices")}
        active={activePanel === "devices"}
        expanded={activePanel === "devices"}
        onClick={() => togglePanel("devices")}
        className="shrink-0"
      >
        <Usb aria-hidden="true" className="size-4" />
      </IconButton>
      <IconButton
        ref={withAnchors ? keyboardButtonRef : undefined}
        label={t("tb.keyboard")}
        active={activePanel === "keyboard"}
        expanded={activePanel === "keyboard"}
        onClick={() => togglePanel("keyboard")}
        className="shrink-0"
      >
        <KeyboardIcon aria-hidden="true" className="size-4" />
      </IconButton>
      <IconButton
        ref={withAnchors ? mouseButtonRef : undefined}
        label={t("tb.mouse")}
        active={activePanel === "mouse"}
        expanded={activePanel === "mouse"}
        onClick={() => togglePanel("mouse")}
        className="shrink-0"
      >
        <MousePointer2 aria-hidden="true" className="size-4" />
      </IconButton>

      <span aria-hidden="true" className={TOOLBAR_DIVIDER} />

      <IconButton
        label={recording ? t("rec.stop") : t("rec.start")}
        aria-pressed={recording}
        onClick={toggleRecording}
        className={cn("shrink-0", recording && "text-danger hover:text-danger")}
      >
        {recording ? (
          // live: the stop glyph blinks with the same 1.2 s rhythm as the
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

      <IconButton label={t("tb.fullscreen")} onClick={toggleFullscreen} className="shrink-0">
        <Maximize aria-hidden="true" className="size-4" />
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

  if (collapsed) {
    return (
      // absolute like the expanded pill (not fixed): a viewport-fixed top-2
      // would sit under the sticky navigation (z-50) and become unreachable.
      <div className="pointer-events-none absolute inset-x-0 top-2 z-40 flex justify-center px-2">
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
              "pointer-events-auto max-w-full select-none overflow-x-auto bg-bg/85",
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
              className="grid size-8 shrink-0 cursor-grab touch-none place-items-center rounded-full text-ink-3 active:text-ink"
            >
              <GripDots />
            </button>
            {buttons(false)}
          </div>
        </div>

        {/* Panel sheet drops from under the pill */}
        {activePanel && PANELS[activePanel] && (
          <div
            className={cn(
              CARD,
              "animate-fade-up absolute inset-x-2 top-14 z-40 max-h-[60dvh] overflow-y-auto overscroll-contain shadow-pop",
            )}
          >
            {PANELS[activePanel]}
          </div>
        )}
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
        className={cn(TOOLBAR, "pointer-events-auto select-none", dragging && "cursor-grabbing")}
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
            "grid size-8 cursor-grab touch-none place-items-center rounded-full text-ink-3 hover:text-ink",
            dragging && "cursor-grabbing",
          )}
        >
          <GripDots />
        </button>

        {buttons(true)}

        {/* Panels drop below the pill */}
        <Popover open={activePanel === "devices"} onClose={closePanel} anchorRef={deviceButtonRef} className="w-80">
          <DevicePanel />
        </Popover>
        <Popover
          open={activePanel === "keyboard"}
          onClose={closePanel}
          anchorRef={keyboardButtonRef}
          className="w-96 max-w-[calc(100vw-1.5rem)]"
        >
          <KeyboardPanel />
        </Popover>
        <Popover open={activePanel === "mouse"} onClose={closePanel} anchorRef={mouseButtonRef} className="w-80">
          <MousePanel />
        </Popover>
      </div>
    </div>
  );
}
