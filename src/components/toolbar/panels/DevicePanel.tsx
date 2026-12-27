import {
  Button,
  Dropdown,
  IconButton,
  Input,
  ROW_LABEL,
  SectionLabel,
  Segmented,
  Slider,
  StatusRow,
  Switch,
} from "@hezhijie0327/zjdesign";
import { cn, DIVIDE_LIST, META, PANEL_COL, PANEL_ROW } from "@hezhijie0327/zjdesign/styles";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { isCaptureLike } from "@/lib/media/camera";
import * as storage from "@/lib/storage";
import {
  activePanelAtom,
  cameraGrantedAtom,
  customResolutionsAtom,
  demoModeAtom,
  firmwareAtom,
  micGrantedAtom,
  mutedAtom,
  resolutionAtom,
  rotationAtom,
  scaleModeAtom,
  serialStateAtom,
  videoDeviceIdAtom,
  videoDevicesAtom,
  videoStateAtom,
  volumeAtom,
} from "@/state/atoms";
import {
  applyResolution,
  connectVideo,
  disconnectSerial,
  disconnectVideo,
  grantCamera,
  grantMic,
  openSerial,
  probeVideoDevices,
  startDemo,
  stopDemoMode,
} from "@/state/connection";
import type { Resolution, Rotation } from "@/types";

const PRESETS: Resolution[] = [
  { width: 3840, height: 2160 },
  { width: 2560, height: 1440 },
  { width: 1920, height: 1080 },
  { width: 1280, height: 720 },
  { width: 800, height: 600 },
  { width: 640, height: 480 },
];

const RES_KEY = (r: Resolution) => `${r.width}x${r.height}`;

const ACTION_BTN = "px-3";

/** Unified device panel split into two short tabs so neither desktop Popover
 *  nor mobile MobileSheet becomes an 800px laundry list:
 *  - links: serial, capture device + open/disconnect, demo switch, permissions;
 *  - display: resolution/custom/rotation/zoom and audio volume. */
export function DevicePanel() {
  const { t } = useI18n();
  const allDevices = useAtomValue(videoDevicesAtom);
  const [deviceId, setDeviceId] = useAtom(videoDeviceIdAtom);
  const [resolution, setResolution] = useAtom(resolutionAtom);
  const [customs, setCustoms] = useAtom(customResolutionsAtom);
  const [rotation, setRotation] = useAtom(rotationAtom);
  const [scale, setScale] = useAtom(scaleModeAtom);
  const videoState = useAtomValue(videoStateAtom);
  const serialState = useAtomValue(serialStateAtom);
  const demo = useAtomValue(demoModeAtom);
  const firmware = useAtomValue(firmwareAtom);
  const micGranted = useAtomValue(micGrantedAtom);
  const cameraGranted = useAtomValue(cameraGrantedAtom);
  const [volume, setVolume] = useAtom(volumeAtom);
  const [muted, setMuted] = useAtom(mutedAtom);
  const setActivePanel = useSetAtom(activePanelAtom);
  const [tab, setTab] = useState<"links" | "display">("links");

  const [customWidth, setCustomWidth] = useState("");
  const [customHeight, setCustomHeight] = useState("");
  const [customNote, setCustomNote] = useState<string | null>(null);

  // KVM 视角只关心采集卡:虚拟摄像头(OBS 等)不属于这条链路。若全部设备
  // 都不像采集卡(特殊命名),兜底显示全部,避免真卡从列表消失。
  const devices = (() => {
    const captures = allDevices.filter((d) => isCaptureLike(d.label));
    return captures.length > 0 ? captures : allDevices;
  })();

  const allResolutions = [...PRESETS, ...customs];

  const handleDevice = async (id: string) => {
    setDeviceId(id);
    await connectVideo(id);
  };

  const handleResolution = async (key: string) => {
    const found = allResolutions.find((r) => RES_KEY(r) === key);
    if (!found) return;
    setResolution(found);
    await applyResolution(found.width, found.height);
  };

  const addCustom = () => {
    const width = Number(customWidth);
    const height = Number(customHeight);
    if (
      !Number.isInteger(width) ||
      !Number.isInteger(height) ||
      width < 160 ||
      height < 120 ||
      width > 7680 ||
      height > 4320
    ) {
      setCustomNote(t("device.resRange"));
      return;
    }
    const value = { width, height };
    if (allResolutions.some((r) => RES_KEY(r) === RES_KEY(value))) {
      setCustomNote(t("video.customExists"));
      return;
    }
    // pure updater + storage outside it: StrictMode double-invokes updaters
    // and the storage side effect must not run twice
    storage.addCustomResolution(value);
    setCustoms((list) => [...list, value]);
    setCustomWidth("");
    setCustomHeight("");
    setCustomNote(null);
  };

  const toggleDemo = () => {
    if (demo) stopDemoMode();
    else startDemo();
    // Hand the stage back to the user once demo starts or stops.
    setActivePanel(null);
  };

  return (
    <div>
      <div className="px-3 pt-2.5 pb-2">
        <Segmented
          label={t("tb.devices")}
          value={tab}
          onChange={(next) => setTab(next as "links" | "display")}
          options={[
            { value: "links", label: t("device.tabLinks") },
            { value: "display", label: t("device.tabDisplay") },
          ]}
          size="sm"
          className="w-full [&>button]:min-w-0 [&>button]:flex-1"
        />
      </div>

      {tab === "links" ? (
        <div className={cn(DIVIDE_LIST, "border-t border-line")}>
          <div>
            <StatusRow
              label={t("status.serial")}
              tone={
                demo ? "demo" : serialState === "connected" ? "ok" : serialState === "connecting" ? "pending" : "idle"
              }
              text={
                demo
                  ? t("status.demo")
                  : serialState === "connected"
                    ? t("device.connected")
                    : serialState === "connecting"
                      ? t("connect.connecting")
                      : t("device.disconnected")
              }
            >
              {!demo && serialState === "connected" ? (
                <Button variant="outline" size="sm" className={ACTION_BTN} onClick={() => void disconnectSerial()}>
                  {t("status.disconnectSerial")}
                </Button>
              ) : !demo && serialState !== "connecting" ? (
                <Button variant="outline" size="sm" className={ACTION_BTN} onClick={() => void openSerial()}>
                  {t("connect.serialButton")}
                </Button>
              ) : null}
            </StatusRow>
            {firmware && <p className={cn(META, "px-4 pb-2.5 -mt-1")}>{t("status.fw", { v: firmware })} · CH9329</p>}
          </div>

          <div className="py-1">
            <div className={PANEL_ROW}>
              <label className={ROW_LABEL} htmlFor="panel-video-device">
                {t("video.device")}
              </label>
              <Dropdown
                id="panel-video-device"
                label={t("video.device")}
                value={videoState === "disconnected" ? "" : deviceId}
                onChange={handleDevice}
                onOpen={() => void probeVideoDevices()}
                options={devices.map((device) => ({
                  value: device.deviceId,
                  label: device.label || t("connect.videoAuto"),
                }))}
                className="w-40"
              />
            </div>
            <StatusRow
              label={t("device.state")}
              tone={
                demo ? "demo" : videoState === "connected" ? "ok" : videoState === "connecting" ? "pending" : "idle"
              }
              text={
                demo
                  ? t("status.demo")
                  : videoState === "connected"
                    ? t("device.connected")
                    : videoState === "connecting"
                      ? t("connect.connecting")
                      : t("device.disconnected")
              }
            >
              {!demo && videoState === "connected" ? (
                <Button variant="outline" size="sm" className={ACTION_BTN} onClick={() => disconnectVideo()}>
                  {t("status.disconnectVideo")}
                </Button>
              ) : !demo && videoState === "disconnected" ? (
                <Button variant="primary" size="sm" className={ACTION_BTN} onClick={() => void connectVideo()}>
                  {t("connect.openVideo")}
                </Button>
              ) : null}
            </StatusRow>
            {videoState === "disconnected" && !demo && devices.length === 0 && (
              <p className={cn(META, "px-4 pt-1 pb-2 leading-relaxed")}>{t("connect.authHint")}</p>
            )}
          </div>

          <div className={cn(PANEL_ROW, "py-3")}>
            <div className="min-w-0">
              <p className={ROW_LABEL}>{t("status.demo")}</p>
              <p className={cn(META, "mt-1 leading-relaxed")}>{t("demo.note")}</p>
            </div>
            <Button variant="outline" size="sm" className={cn(ACTION_BTN, "shrink-0")} onClick={toggleDemo}>
              {demo ? t("demo.stop") : t("demo.start")}
            </Button>
          </div>

          <div>
            <SectionLabel label={t("device.permissions")} />
            {cameraGranted !== null && (
              <StatusRow
                label={t("video.camera")}
                tone={cameraGranted ? "ok" : "idle"}
                text={cameraGranted ? t("video.cameraGranted") : t("device.disconnected")}
              >
                {!cameraGranted && (
                  <Button variant="outline" size="sm" className={ACTION_BTN} onClick={() => void grantCamera()}>
                    {t("video.cameraRequest")}
                  </Button>
                )}
              </StatusRow>
            )}
            {micGranted !== null && (
              <StatusRow
                label={t("audio.mic")}
                tone={micGranted ? "ok" : "idle"}
                text={micGranted ? t("audio.micGranted") : t("device.disconnected")}
              >
                {!micGranted && (
                  <Button variant="outline" size="sm" className={ACTION_BTN} onClick={() => void grantMic()}>
                    {t("audio.micRequest")}
                  </Button>
                )}
              </StatusRow>
            )}
          </div>
        </div>
      ) : (
        <div className={cn(DIVIDE_LIST, "border-t border-line")}>
          <div className={PANEL_ROW}>
            <span className={ROW_LABEL}>{t("video.resolution")}</span>
            <Dropdown
              label={t("video.resolution")}
              value={RES_KEY(resolution)}
              onChange={handleResolution}
              options={allResolutions.map((r) => ({
                value: RES_KEY(r),
                label: `${RES_KEY(r)}${customs.some((c) => RES_KEY(c) === RES_KEY(r)) ? " ★" : ""}`,
              }))}
              className="w-40"
            />
          </div>
          <div className={PANEL_COL}>
            <span className={ROW_LABEL}>{t("video.customAdd")}</span>
            <form
              className="flex items-center gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                addCustom();
              }}
            >
              <Input
                type="number"
                inputMode="numeric"
                aria-label={t("video.width")}
                placeholder={t("video.width")}
                value={customWidth}
                onChange={(event) => {
                  setCustomWidth(event.target.value);
                  setCustomNote(null);
                }}
                className="h-9 min-w-0 flex-1 text-center text-control"
                inputClassName="kvm-input text-center"
                min={160}
                max={7680}
              />
              <span aria-hidden="true" className={META}>
                ×
              </span>
              <Input
                type="number"
                inputMode="numeric"
                aria-label={t("video.height")}
                placeholder={t("video.height")}
                value={customHeight}
                onChange={(event) => {
                  setCustomHeight(event.target.value);
                  setCustomNote(null);
                }}
                className="h-9 min-w-0 flex-1 text-center text-control"
                inputClassName="kvm-input text-center"
                min={120}
                max={4320}
              />
              <IconButton className="shrink-0" label={t("common.add")} type="submit">
                <Plus aria-hidden="true" className="size-4" />
              </IconButton>
            </form>
            {customNote && <p className={cn(META, "text-warning")}>{customNote}</p>}
          </div>
          <div className={PANEL_COL}>
            <span className={ROW_LABEL}>{t("video.rotation")}</span>
            <Segmented
              label={t("video.rotation")}
              value={rotation}
              onChange={(value) => setRotation(value as Rotation)}
              options={[
                { value: 0, label: "0°" },
                { value: 90, label: "90°" },
                { value: 180, label: "180°" },
                { value: 270, label: "270°" },
              ]}
              className="w-full [&>button]:flex-1 [&>button]:min-w-0"
            />
          </div>
          <div className={PANEL_COL}>
            <span className={ROW_LABEL}>{t("video.scale")}</span>
            <Segmented
              label={t("video.scale")}
              value={String(scale)}
              onChange={(value) => setScale(value === "auto" ? "auto" : Number(value))}
              options={[
                { value: "auto", label: t("common.auto") },
                { value: "0.75", label: "75%" },
                { value: "1", label: "100%" },
                { value: "1.5", label: "150%" },
                { value: "2", label: "200%" },
              ]}
              className="w-full [&>button]:flex-1 [&>button]:min-w-0 [&>button]:px-2"
            />
          </div>

          <div>
            <div className={PANEL_ROW}>
              <span className={ROW_LABEL}>{t("audio.sound")}</span>
              {/* switch = sound audible (NOT mute) — the inverted semantics read
                  like the toggle kept switching itself off */}
              <Switch checked={!muted} onChange={(next) => setMuted(!next)} label={t("audio.sound")} />
            </div>
            <div className={cn(PANEL_COL, "gap-2 py-3")}>
              <span className={ROW_LABEL}>{t("audio.volume")}</span>
              <Slider
                value={Math.round(volume * 100)}
                min={0}
                max={100}
                onChange={(value) => {
                  setVolume(value / 100);
                  setMuted(false);
                }}
                label={t("audio.volume")}
                display={`${Math.round(volume * 100)}%`}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
