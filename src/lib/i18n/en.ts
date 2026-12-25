// UI 文案基准词库（English）：TKey 的来源。
// 新增语言 = 新建 ./<tag>.ts 导出 Record<TKey, string>（Partial 亦可，
// 缺失键回退 EN）+ 在 lib/i18n.tsx 的 CATALOGS 注册。
// {name} 形式的占位符由 t(key, vars) 替换。

export const EN = {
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

  // 连接与设备面板
  "connect.title": "Connect device",
  "connect.videoAuto": "Auto detect",
  "connect.openVideo": "Open video",
  "connect.cameraDenied": "Camera permission was denied. Enable it in the browser site settings, then retry.",
  "connect.serialButton": "Open serial port",
  "connect.connecting": "Connecting…",
  "connect.noVideo": "No capture device found.",
  "connect.authHint":
    "List empty? Click “Open video” once to grant camera access — the capture card is then recognized automatically.",

  // 设备面板(统一管理采集卡 / 串口 / 音频)
  "tb.devices": "Devices",
  "device.state": "Link",
  "device.connected": "Connected",
  "device.disconnected": "Disconnected",
  "device.resRange": "Valid range 160×120 – 7680×4320",
  "device.tabLinks": "Links",
  "device.tabDisplay": "Video & audio",
  "device.permissions": "Permissions",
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

  // LED 锁定状态
  "led.num": "NUM",
  "led.caps": "CAPS",
  "led.scroll": "SCRL",
  "led.hint": "Target keyboard lock states, read from the device",

  // 状态芯片
  "status.hid": "HID",
  "status.disconnectVideo": "Disconnect video",
  "status.disconnectSerial": "Disconnect serial",
  "status.info": "Status",
  "status.hidHint": "USB enumeration on the controlled machine — dim means key/mouse injections have no receiver",
  "status.serial": "Serial link",
  "status.demo": "DEMO",
  "status.fw": "FW {v}",
  "status.statsHint": "Capture resolution & frame rate",

  // 舞台
  "stage.title": "Remote video",
  "stage.noSignal": "Waiting for video",
  "stage.waiting": "Waiting for the video signal…",
  "stage.noHdmi": "No HDMI signal",
  "stage.wiring.title": "Wiring guide",
  "stage.wiring.target": "Target",
  "stage.wiring.host": "Host · browser",
  "stage.wiring.monitor": "Monitor (optional)",
  "stage.wiring.hid": "USB HID",
  "stage.wiring.usb": "USB video/HID",
  "stage.wiring.usbSwitch": "Switch to T",
  "stage.wiring.loop": "HDMI loop out",

  // 工具栏
  "tb.keyboard": "Keyboard",
  "tb.mouse": "Mouse",
  "tb.screenshot": "Screenshot",
  "tb.pip": "Picture in picture",
  "tb.exitFullscreen": "Exit picture fullscreen",
  "tb.fullscreen": "Picture fullscreen",

  // 视频面板
  "video.resolution": "Resolution",
  "video.rotation": "Rotation",
  "video.scale": "Zoom",
  "video.device": "Capture device",
  "video.camera": "Camera",
  "video.cameraGranted": "Granted",
  "video.cameraRequest": "Grant camera",
  "video.customAdd": "Add custom resolution",
  "video.width": "Width",
  "video.height": "Height",
  "video.customExists": "Already exists",

  // 音频面板
  "audio.volume": "Volume",
  "audio.sound": "Sound",
  "audio.mic": "Microphone",
  "audio.micRequest": "Grant microphone",
  "audio.micGranted": "Granted",
  "audio.micFail": "Microphone permission denied — check the browser site settings.",
  "toast.micGranted": "Microphone granted — capture-card audio joins on reopen",
  "audio.noAudio": "The current stream carries no audio track.",

  // 键盘
  "kb.targetMac": "Target is macOS",
  "kb.targetMacHint": "Key legends follow the target machine, not this browser's OS.",
  "kb.enable": "Forward physical keyboard",
  "kb.virtual": "Virtual keyboard",
  "kb.paste": "Clipboard paste",
  "kb.captureHint": "An input field has focus — forwarding paused.",
  "paste.placeholder": "Type or paste text (ASCII)…",
  "paste.send": "Preview & type",
  "paste.previewTitle": "Paste preview",
  "paste.charCount": "{n} characters",
  "paste.progress": "{typed}/{n} typed",
  "paste.cancel": "Cancel",
  "paste.confirm": "Type it out",
  "paste.sending": "Sending…",
  "paste.speed": "Typing speed",
  "paste.slow": "Slow",
  "paste.normal": "Standard",
  "paste.fast": "Fast",
  "paste.nonAscii": "Skipped {n} non-ASCII character(s) — HID cannot map them.",
  "paste.sent": "Typed {n} characters",
  /* demo test card: pressed-key names */
  "demo.hidLabel": "HID report (8B)",
  "demo.hidHeld": "held",
  "demo.hidReleased": "released",
  "demo.mouseLabel": "Mouse",
  "demo.reports": "reports",
  "demo.title": "Demo Capture",
  "demo.uvc": "virtual UVC",
  "demo.keysLabel": "KEYS",
  "demo.keysNone": "KEYS —",
  "demo.mod.lctrl": "LCtrl",
  "demo.mod.lshift": "LShift",
  "demo.mod.lalt": "LAlt",
  "demo.mod.lmeta": "LMeta",
  "demo.mod.rctrl": "RCtrl",
  "demo.mod.rshift": "RShift",
  "demo.mod.ralt": "RAlt",
  "demo.mod.rmeta": "RMeta",
  "demo.key.enter": "Enter",
  "demo.key.backspace": "Backspace",
  "demo.key.space": "Space",
  "demo.key.capslock": "Caps Lock",
  "demo.key.insert": "Insert",
  "demo.key.delete": "Delete",
  "demo.key.numlock": "Num Lock",
  "demo.key.scrolllock": "Scroll Lock",
  "demo.key.printscreen": "PrtSc",
  "demo.key.numpadenter": "Num Enter",
  "demo.key.numpadadd": "Num +",
  "demo.key.numpadsub": "Num -",
  "demo.key.numpadmult": "Num *",
  "demo.key.numpaddiv": "Num /",
  "demo.key.numpaddot": "Num .",
  "vk.title": "Virtual keyboard",
  "tp.title": "Virtual touchpad",
  "kb.physicalHint": "Host keystrokes inject into the target; auto-pauses while a form field is focused.",
  "kb.virtualHint": "On-screen tap keyboard — independent of physical-key forwarding; both can be on at once.",

  // 鼠标面板
  "mouse.mode": "Mode",
  "mouse.absolute": "Absolute",
  "mouse.relative": "Relative",
  "mouse.style": "Cursor",
  "mouse.styleDefault": "Default",
  "mouse.styleGrab": "Grab",
  "mouse.styleCross": "Cross",
  "mouse.styleHidden": "Hidden",
  "mouse.wheelDir": "Wheel direction",
  "mouse.forward": "Natural",
  "mouse.reverse": "Reverse",
  "mouse.wheelSpeed": "Wheel speed",
  "mouse.virtual": "Virtual touchpad",
  "mouse.virtualHint":
    "A laptop-style gesture pad: drag to move, tap to click, two fingers to scroll, long-press for right-click.",
  "mouse.jiggler": "Mouse jiggler",
  "mouse.jigglerHint": "Nudges the cursor after 15 s idle to keep the target awake.",
  "mouse.relativeHint": "Click the video to lock the pointer. Press Esc to release.",

  // 录制
  "rec.start": "Record",
  "nav.recording": "Recording",
  "rec.stop": "Stop",
  "rec.live": "Recording the screen",

  // 设置与其他
  "demo.banner": "Demo mode — no hardware attached; HID reports are echoed on the test card.",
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

export type TKey = keyof typeof EN;
