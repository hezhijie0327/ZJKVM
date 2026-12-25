import type { TKey } from "@/lib/i18n/en";

// Domain wordbook module: common. Composed in zh.ts; mirrors en/common.ts.
export const zhCommon = {
  // 通用
  "common.close": "关闭",
  "common.add": "添加",
  "common.on": "开",
  "common.off": "关",
  "common.auto": "自动",
  // 能力检测
  "browser.serialMissing": "当前浏览器不支持 Web Serial,键鼠注入需要桌面版 Chrome / Edge。",
  "browser.secureMissing": "摄像头与串口访问需要安全上下文(HTTPS 或 localhost)。",
  "browser.mediaMissing": "当前浏览器不支持媒体设备枚举。",
  // 设备面板(统一管理采集卡 / 串口 / 音频)
  "tb.devices": "设备",
  "tools.title": "工具",
  // 导航与关于
  "nav.help": "关于",
  "nav.skipVideo": "跳到视频",
  "about.demoButton": "试用演示模式",
  "about.demoStop": "停止演示",
  "about.demoNote": "模拟采集卡与键鼠注入,无需真实硬件。",
  "about.title": "关于 ZJKVM",
  "about.feature1": "HDMI 采集预览,最高 4K60,支持旋转与缩放",
  "about.feature2": "完整键鼠注入,物理键盘转发安全适配省电策略",
  "about.feature3": "视频录制与一键截图,全部保存在本机",
  "about.feature4": "任意 Chromium 浏览器即可运行,支持 Windows / macOS / Linux 目标机",
  "about.blurb":
    "ZJKVM 把一张 USB 采集卡和一颗 CH9329 HID 芯片,变成跑在浏览器里的完整 KVM 控制台——键入的内容与画面不出本机。",
  // 工具栏
  "tb.keyboard": "键盘",
  "tb.mouse": "鼠标",
  "tb.screenshot": "截图",
  "tb.pip": "画中画",
  "tb.exitFullscreen": "退出画面全屏",
  "tb.fullscreen": "画面全屏",
  "toast.micGranted": "麦克风已授权,重开后混入采集卡音频",
  "nav.recording": "录制中",
  // 通知提示（Toast）
  "toast.snapSaved": "截图已保存",
  "toast.snapCopied": "截图已复制到剪贴板",
  "toast.snapFail": "截图失败",
  "toast.pipFail": "画中画打开失败",
  "toast.recSaved": "录制已保存",
  "toast.recFail": "录制失败",
  "toast.connected": "设备已连接",
  "toast.disconnected": "设备连接已断开",
  "toast.videoFail": "无法打开采集卡",
  "toast.videoLost": "视频信号丢失,正在自动重连…",
  "toast.videoLostGiveUp": "视频信号丢失——请从工具栏重新打开视频",
  "toast.serialFail": "串口打开失败",
  "toast.serialReconnected": "串口已自动重连",
  // 快捷键（ShortcutLayer）
  "shortcuts.theme": "切换主题",
} satisfies Partial<Record<TKey, string>>;
