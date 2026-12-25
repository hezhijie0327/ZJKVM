import type { TKey } from "@/lib/i18n/en";

// Domain wordbook module: stage. Composed in zh.ts; mirrors en/stage.ts.
export const zhStage = {
  // 舞台
  "stage.title": "远程画面",
  "stage.noSignal": "等待视频信号",
  "stage.waiting": "正在等待视频信号…",
  "stage.noHdmi": "HDMI 无信号",
  "stage.wiring.title": "接线指南",
  "stage.wiring.target": "被控机",
  "stage.wiring.host": "本机 · 浏览器",
  "stage.wiring.monitor": "显示器(可选)",
  "stage.wiring.hid": "USB 键鼠",
  "stage.wiring.usb": "USB 画面/HID",
  "stage.wiring.usbSwitch": "开关拨至 T",
  "stage.wiring.loop": "HDMI 环出",
  // 视频面板
  "video.resolution": "分辨率",
  "video.rotation": "旋转",
  "video.scale": "缩放",
  "video.device": "采集设备",
  "video.camera": "相机",
  "video.cameraGranted": "已授权",
  "video.cameraRequest": "授权相机",
  "video.customAdd": "添加自定义分辨率",
  "video.width": "宽",
  "video.height": "高",
  "video.customExists": "已存在",
  // 音频面板
  "audio.volume": "音量",
  "audio.sound": "声音",
  "audio.mic": "麦克风",
  "audio.micRequest": "授权麦克风",
  "audio.micGranted": "已授权",
  "audio.micFail": "麦克风授权被拒绝——请检查浏览器站点设置。",
  "audio.noAudio": "当前视频流没有音轨。",
  // 录制
  "rec.start": "录制",
  "rec.stop": "停止",
  "rec.live": "正在录制屏幕",
} satisfies Partial<Record<TKey, string>>;
