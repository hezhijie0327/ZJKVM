import { toast as pushToast } from "@hezhijie0327/zjdesign";
import { cn, MONO_CHIP } from "@hezhijie0327/zjdesign/styles";
import { useAtomValue, useSetAtom } from "jotai";
import { LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Toolbar } from "@/components/toolbar";
import { useI18n } from "@/lib/i18n";
import {
  activePanelAtom,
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
import { NoSignal } from "./NoSignal";
import { useVideoStats } from "./useVideoStats";
import { WiringDiagram } from "./WiringDiagram";

/** The KVM stage: full-bleed ruled-paper surface, capture stream letterboxed
 *  in the middle, toolbar + REC floating above; video stats live in the
 *  statusbar pill (Statusbar) so the picture content stays clean. */
export function Stage() {
  const { t } = useI18n();
  const stream = useAtomValue(videoStreamAtom);
  const rotation = useAtomValue(rotationAtom);
  const scale = useAtomValue(scaleModeAtom);
  const mouseStyle = useAtomValue(mouseStyleAtom);
  const volume = useAtomValue(volumeAtom);
  const muted = useAtomValue(mutedAtom);
  const setActivePanel = useSetAtom(activePanelAtom);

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
  useEffect(() => {
    setSignal("pending");
    if (!stream) return;
    const judge = () => {
      const live = videoEl && videoEl.readyState >= 2 && videoEl.videoWidth > 0;
      setSignal(live ? "live" : "silent");
    };
    // Early live verdict only: metadata with real dimensions means frames
    // are coming — an input-less dongle never resolves dimensions, so we
    // never call "silent" off an event; the grace timeout owns that call.
    const onMeta = () => {
      if (videoEl && videoEl.videoWidth > 0) setSignal("live");
    };
    videoEl?.addEventListener("loadedmetadata", onMeta);
    videoEl?.addEventListener("resize", onMeta);
    // The poll is a grace fallback, not a monitor: once the source judged
    // live it stops (a transient re-buffer on a live picture must not flip
    // the stage to "silent" three seconds later).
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

  return (
    <>
      {/* The monitor: the video rides in the family media shell (MediaEmbed's
          hairline rounded card) lifted off the paper desk, so the letterbox
          reads inside the frame instead of as bare ruled paper. */}
      <div
        className={cn(
          "absolute inset-2 overflow-hidden rounded-xl border border-line bg-surface-2 shadow-card md:inset-3",
          !stream && "invisible",
        )}
      >
        {/* biome-ignore lint/a11y/useMediaCaption: live capture stream — there is no caption track */}
        <video
          id="video"
          ref={setVideoEl}
          autoPlay
          playsInline
          disablePictureInPicture={false}
          aria-label={t("stage.title")}
          className={cn("kvm-stage-video absolute inset-0 size-full object-contain", mouseStyle)}
          style={{ transform: [transform, zoom].filter(Boolean).join(" ") || undefined }}
        />
      </div>

      {/* Stats live in their own subscriber so the 1 Hz readout never
          re-renders the stage tree. */}
      <VideoStatsBridge videoEl={videoEl} />

      {stream && signal === "pending" && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <span className={cn(MONO_CHIP, "border-line/80 bg-bg/85 px-3 py-1 text-ink-2 backdrop-blur-md")}>
            <LoaderCircle aria-hidden="true" className="size-3 animate-spin" />
            {t("stage.waiting")}
          </span>
        </div>
      )}

      {stream && signal === "silent" && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-x-clip">
          <div className="relative flex w-full max-w-2xl flex-col items-center gap-2 px-6 text-center">
            <h2 className="font-serif text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              {t("stage.noHdmi")}
            </h2>
            <WiringDiagram />
          </div>
        </div>
      )}

      {!stream && <NoSignal onConnect={() => setActivePanel("devices")} />}

      <Toolbar />
    </>
  );
}

/** Publishes the 1 Hz fps/size readout into the global atom consumed by the
 *  navigation info menu. Isolated so the whole Stage does not re-render. */
function VideoStatsBridge({ videoEl }: { videoEl: HTMLVideoElement | null }) {
  const setStats = useSetAtom(videoStatsAtom);
  const stats = useVideoStats(videoEl);
  useEffect(() => {
    setStats(stats);
  }, [stats, setStats]);
  return null;
}
