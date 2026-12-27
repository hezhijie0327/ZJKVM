import { toast as pushToast, Spinner } from "@hezhijie0327/zjdesign";
import { useIsMobile } from "@hezhijie0327/zjdesign/hooks";
import { CANVAS_PILL, cn, MEASURE } from "@hezhijie0327/zjdesign/styles";
import { useAtomValue, useSetAtom } from "jotai";
import { useEffect, useState } from "react";
import { Toolbar } from "@/components/toolbar";
import { useI18n } from "@/lib/i18n";
import { usePortraitViewport } from "@/lib/usePortraitViewport";
import {
  mouseStyleAtom,
  mutedAtom,
  rotationAtom,
  scaleModeAtom,
  videoRefAtom,
  videoStatsAtom,
  videoStreamAtom,
  volumeAtom,
} from "@/state/atoms";
import { connectVideo, videoRetrySuppressed } from "@/state/connection";
import { NoSignal, StageNotice } from "./NoSignal";
import { useVideoStats } from "./useVideoStats";

/** The KVM stage: warm paper desk (`--bg`) holding ONE MonitorFrame on the
 *  same MEASURE track as NavBar; chrome rides the frame seams, the capture
 *  stream letterboxes inside the fixed-dark media well, and chrome never
 *  floats over the picture. Fullscreen expands the frame flush to viewport. */
export function Stage({ fullscreen, compactLandscape }: { fullscreen: boolean; compactLandscape: boolean }) {
  const { t } = useI18n();
  const stream = useAtomValue(videoStreamAtom);
  const rotation = useAtomValue(rotationAtom);
  const scale = useAtomValue(scaleModeAtom);
  const mouseStyle = useAtomValue(mouseStyleAtom);
  const volume = useAtomValue(volumeAtom);
  const muted = useAtomValue(mutedAtom);
  const isMobile = useIsMobile();
  const portrait = usePortraitViewport();

  /* The video element registers itself in the global atom so input and
     recording code can reach it without an id lookup. */
  const videoEl = useAtomValue(videoRefAtom);
  const setVideoEl = useSetAtom(videoRefAtom);

  useEffect(() => {
    if (videoEl && stream && videoEl.srcObject !== stream) {
      videoEl.srcObject = stream;
      videoEl.play().catch(() => {
        // Autoplay-policy rejection (automation contexts, exotic restores):
        // the stream is live but frozen at frame 0 with a "live" verdict —
        // worse than a failed connect. One retry on the next real user
        // interaction (a trusted click/keypress always carries activation);
        // stale {once} listeners are harmless no-ops after recovery.
        const kick = () => {
          void videoEl.play().catch(() => {});
        };
        window.addEventListener("pointerdown", kick, { once: true });
        window.addEventListener("keydown", kick, { once: true });
      });
    }
  }, [videoEl, stream]);

  /* USB capture dongles re-enumerate under load (weak power/hub) — the track
     "ends" and the picture dies silently. Reconnect once on the spot and
     once after a grace period; tell the user either way. */
  useEffect(() => {
    if (!stream) return;
    const track = stream.getVideoTracks()[0];
    if (!track) return;

    let retryTimer: number | null = null;
    let attempts = 0;
    const onGone = () => {
      // An intentional demo stop ends its track too — that is teardown, not
      // a capture-card drop, so the auto-retry must stand down and leave the
      // stage to return to the no-signal state.
      if (videoRetrySuppressed()) return;
      attempts += 1;
      if (attempts > 2) {
        pushToast(t("toast.videoLostGiveUp"), "danger");
        return;
      }
      pushToast(t("toast.videoLost"));
      retryTimer = window.setTimeout(
        () => {
          void connectVideo();
        },
        attempts === 1 ? 400 : 2500,
      );
    };
    track.addEventListener("ended", onGone);
    track.addEventListener("mute", onGone);
    return () => {
      track.removeEventListener("ended", onGone);
      track.removeEventListener("mute", onGone);
      if (retryTimer !== null) window.clearTimeout(retryTimer);
    };
  }, [stream, t]);

  useEffect(() => {
    if (!videoEl) return;
    videoEl.volume = volume;
    videoEl.muted = muted;
  }, [videoEl, volume, muted]);

  /* Stream liveness, three states so the stage never sits blank: a connected
     source resolves dimensions within a few hundred ms (the element's own
     loadedmetadata/resize events flip us to "live" early), a dongle with no
     HDMI input keeps the track live-but-silent and escalates to the wiring
     guide after a 3 s grace, and in between a waiting chip gives instant
     feedback. A stream identity change (device switch, demo start) resets
     the verdict first — otherwise the previous source's "silent" sticks and
     the guide flashes over a live picture. */
  const [signal, setSignal] = useState<"pending" | "live" | "silent">("pending");
  const [sourceSize, setSourceSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  useEffect(() => {
    setSignal("pending");
    setSourceSize({ w: 0, h: 0 });
    if (!stream) return;
    const judge = () => {
      const live = videoEl && videoEl.readyState >= 2 && videoEl.videoWidth > 0;
      setSignal(live ? "live" : "silent");
      if (live && videoEl)
        setSourceSize((prev) =>
          prev.w === videoEl.videoWidth && prev.h === videoEl.videoHeight
            ? prev
            : { w: videoEl.videoWidth, h: videoEl.videoHeight },
        );
    };
    // Early live verdict only: metadata with real dimensions means frames
    // are coming — an input-less dongle never resolves dimensions, so we
    // never call "silent" off an event; the grace timeout owns that call.
    // Dimensions change only on loadedmetadata/resize, never per 1 Hz tick.
    const onMeta = () => {
      if (videoEl && videoEl.videoWidth > 0) {
        setSignal("live");
        setSourceSize((prev) =>
          prev.w === videoEl.videoWidth && prev.h === videoEl.videoHeight
            ? prev
            : { w: videoEl.videoWidth, h: videoEl.videoHeight },
        );
      }
    };
    videoEl?.addEventListener("loadedmetadata", onMeta);
    videoEl?.addEventListener("resize", onMeta);
    const timer = window.setInterval(() => {
      if (videoEl && videoEl.readyState >= 2 && videoEl.videoWidth > 0) {
        setSignal("live");
        window.clearInterval(timer);
      } else {
        judge();
      }
    }, 3000);
    const timer2 = window.setTimeout(judge, 3000);
    return () => {
      videoEl?.removeEventListener("loadedmetadata", onMeta);
      videoEl?.removeEventListener("resize", onMeta);
      window.clearInterval(timer);
      window.clearTimeout(timer2);
    };
  }, [stream, videoEl]);

  const transform = rotation === 0 ? undefined : `rotate(${rotation}deg)`;
  const zoom = scale === "auto" ? undefined : `scale(${scale})`;
  // Window-mode display well: native source aspect once known, 16:9 on the
  // desk (no signal / pending). Fullscreen goes immersive (MonitorFrame bars hidden).
  const aspectRatio = stream && sourceSize.w > 0 && sourceSize.h > 0 ? sourceSize.w / sourceSize.h : 16 / 9;

  const overlay = (
    <>
      {stream && signal === "pending" && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className={cn(CANVAS_PILL, "inline-flex items-center gap-1.5 px-3 py-1 text-xs text-ink-2")}>
            <Spinner size={3} />
            {t("stage.waiting")}
          </span>
        </div>
      )}
      {stream && signal === "silent" && <StageNotice inert title={t("stage.noHdmi")} />}
      {!stream && <NoSignal />}
    </>
  );

  return (
    <div
      className={
        fullscreen || isMobile
          ? "absolute inset-0 flex flex-col"
          : cn(MEASURE, "absolute inset-0 flex flex-col py-2 sm:py-3")
      }
    >
      <Toolbar
        fullscreen={fullscreen}
        compactLandscape={compactLandscape}
        overlay={overlay}
        aspectRatio={portrait ? undefined : aspectRatio}
      >
        {/* biome-ignore lint/a11y/useMediaCaption: live capture stream — there is no caption track */}
        <video
          id="video"
          ref={setVideoEl}
          autoPlay
          playsInline
          disablePictureInPicture={false}
          aria-label={t("stage.title")}
          className={cn(
            "absolute inset-0 size-full touch-none bg-black object-contain select-none",
            mouseStyle,
            !stream && "invisible",
          )}
          style={{ transform: [transform, zoom].filter(Boolean).join(" ") || undefined }}
        />
        {/* 1 Hz stats publish in their own subscriber so Stage never re-renders. */}
        <VideoStatsBridge videoEl={videoEl} />
      </Toolbar>
    </div>
  );
}

/** Publishes the 1 Hz fps/size readout into the global atom consumed by the
 *  monitor status strip. Isolated so the whole Stage does not re-render. */
function VideoStatsBridge({ videoEl }: { videoEl: HTMLVideoElement | null }) {
  const setStats = useSetAtom(videoStatsAtom);
  const stats = useVideoStats(videoEl);
  useEffect(() => {
    setStats(stats);
  }, [stats, setStats]);
  return null;
}
