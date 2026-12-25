// Domain wordbook module: common. Composed in en.ts — add keys here and in the matching zh module.
export const enCommon = {
  // 通用
  "common.close": "Close",
  "common.add": "Add",
  "common.on": "On",
  "common.off": "Off",
  "common.auto": "Auto",
  // 能力检测
  "browser.serialMissing":
    "This browser does not support Web Serial. Use desktop Chrome or Edge for keyboard/mouse injection.",
  "browser.secureMissing": "A secure context (HTTPS or localhost) is required for camera and serial access.",
  "browser.mediaMissing": "This browser does not support media device enumeration.",
  // 设备面板(统一管理采集卡 / 串口 / 音频)
  "tb.devices": "Devices",
  "tools.title": "Tools",
  // 导航与关于
  "nav.help": "About",
  "nav.skipVideo": "Skip to video",
  "about.demoButton": "Try demo mode",
  "about.demoStop": "Stop demo mode",
  "about.demoNote": "Simulates the capture card and key/mouse injection — no hardware needed.",
  "about.title": "About ZJKVM",
  "about.feature1": "HDMI capture preview at up to 4K60 with rotation and zoom",
  "about.feature2": "Full keyboard and mouse injection, including wake-lock safe physical forwarding",
  "about.feature3": "Stream recording and one-click snapshots, saved locally",
  "about.feature4": "Runs in any Chromium browser — Windows, macOS and Linux targets",
  "about.blurb":
    "ZJKVM turns a USB capture card and a CH9329 HID dongle into a full KVM console that runs entirely in your browser — nothing you type or see ever leaves your machine.",
  // 工具栏
  "tb.keyboard": "Keyboard",
  "tb.mouse": "Mouse",
  "tb.screenshot": "Screenshot",
  "tb.pip": "Picture in picture",
  "tb.exitFullscreen": "Exit picture fullscreen",
  "tb.fullscreen": "Picture fullscreen",
  "toast.micGranted": "Microphone granted — capture-card audio joins on reopen",
  "nav.recording": "Recording",
  // 通知提示（Toast）
  "toast.snapSaved": "Snapshot saved",
  "toast.snapCopied": "Snapshot copied to clipboard",
  "toast.snapFail": "Snapshot failed",
  "toast.pipFail": "Picture-in-picture failed",
  "toast.recSaved": "Recording saved",
  "toast.recFail": "Recording failed",
  "toast.connected": "Device connected",
  "toast.disconnected": "Device disconnected",
  "toast.videoFail": "Could not open the capture card",
  "toast.videoLost": "Video signal lost — reconnecting…",
  "toast.videoLostGiveUp": "Video signal lost — reopen it from the toolbar",
  "toast.serialFail": "Could not open the serial port",
  "toast.serialReconnected": "Serial reconnected automatically",
  // 快捷键（ShortcutLayer）
  "shortcuts.theme": "Toggle theme",
} as const;
