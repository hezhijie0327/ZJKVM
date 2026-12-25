// Domain wordbook module: connection. Composed in en.ts — add keys here and in the matching zh module.
export const enConnection = {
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
  "device.state": "Link",
  "device.connected": "Connected",
  "device.disconnected": "Disconnected",
  "device.resRange": "Valid range 160×120 – 7680×4320",
  "device.tabLinks": "Links",
  "device.tabDisplay": "Video & audio",
  "device.permissions": "Permissions",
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
} as const;
