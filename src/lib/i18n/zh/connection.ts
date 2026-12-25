import type { TKey } from "@/lib/i18n/en";

// Domain wordbook module: connection. Composed in zh.ts; mirrors en/connection.ts.
export const zhConnection = {
  // 连接门
  "connect.title": "连接设备",
  "connect.videoAuto": "自动检测",
  "connect.openVideo": "打开视频",
  "connect.cameraDenied": "摄像头权限被拒绝,请在浏览器站点设置中开启后重试。",
  "connect.serialButton": "打开串口",
  "connect.connecting": "连接中…",
  "connect.noVideo": "未找到采集设备。",
  "connect.authHint": "列表为空时,点击一次「打开视频」授权摄像头,采集卡即可自动识别。",
  "device.state": "链路",
  "device.connected": "已连接",
  "device.disconnected": "未连接",
  "device.resRange": "有效范围 160×120 – 7680×4320",
  "device.tabLinks": "连接",
  "device.tabDisplay": "画面与声音",
  "device.permissions": "权限",
  // LED 锁定状态
  "led.num": "NUM",
  "led.caps": "CAPS",
  "led.scroll": "SCRL",
  "led.hint": "目标机键盘锁定状态,来自设备回读",
  // 状态芯片
  "status.hid": "HID",
  "status.disconnectVideo": "断开视频",
  "status.disconnectSerial": "断开串口",
  "status.info": "状态信息",
  "status.hidHint": "被控机的 USB 枚举状态,熄灭表示键鼠注入没有接收端",
  "status.serial": "串口",
  "status.demo": "演示",
  "status.fw": "固件 {v}",
  "status.statsHint": "采集分辨率与帧率",
} satisfies Partial<Record<TKey, string>>;
