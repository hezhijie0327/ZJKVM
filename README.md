# ZJKVM

[![Version](https://img.shields.io/badge/Version-1.0.0-informational)](https://github.com/hezhijie0327/ZJKVM/releases)
[![License](https://img.shields.io/badge/License-Apache%202.0--Commons%20Clause-blue)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Biome](https://img.shields.io/badge/Biome-60A5FA?logo=biome&logoColor=white)](https://biomejs.dev/)

**ZJKVM** —— 运行在浏览器里的 USB KVM 控制台,为 **NanoKVM-USB** 硬件量身打造。

基于 **Vite + React 19 纯 SPA**，Tailwind CSS v4，jotai，UI 组件、tokens 与主题/多语言底座消费自家族设计系统 `@hezhijie0327/zjdesign`。所有数据只在本地浏览器与设备之间流转：视频由浏览器直接解码采集卡画面（getUserMedia），键鼠指令通过 Web Serial 写入 CH9329，不经任何服务器。设计语言遵循 [DESIGN.md](./DESIGN.md)（暖纸底 × 墨字 × 琥珀金，零 webfont），工程契约见 [AGENTS.md](./AGENTS.md)。

## 特性

- **一体监视器控制台**:平面 `MonitorFrame` 框沿承载状态条与控制条,chrome 不遮挡远端画面;桌面强玻璃标题弹层、移动端底部四格动作坞(`设备 / 键盘 / 鼠标 / 工具`)+ 原生 `MobileSheet`;HID / 演示链路、分辨率帧率、NUM/CAPS/SCRL 锁定灯与 REC 计时直接显示在状态条上
- **设备统一管理**:设备面板「连接 / 画面与声音」双分页集中管理采集卡、HID 串口、演示模式、权限与显示/音量设置;无信号首屏为平直双角胶带 `PaperSheet` 纸面接线引导单
- **采集即插即用**:自动识别与热插拔监听,断流自动重连;预设与自定义分辨率实时切换(最高 4K),旋转(0°/90°/180°/270°)与缩放(75%–200%);窗口显示井随片源宽高比自适应(无信号默认 16:9,零内部黑边)
- **画面全屏(沉浸式)**:一键隐藏框上所有控制条与页脚铺满远端画面;顶部浮游玻璃工具胶囊随鼠标/按键唤醒、静置且无面板打开时自动隐藏,保持 OS 键锁定与快捷键直通
- **完整键鼠注入**:物理键盘安全转发(IME / AltGr / 省电策略适配)、虚拟键盘(含小键盘)、绝对 / 相对双模式鼠标与全尺寸触屏手势(手机竖屏点按/拖动/双指滚轮/长按右键直达远端,锁定页面不随手指滚动;横屏短屏自动进入全幅影院态)
- **剪贴板与快捷键**:剪贴板逐键输入(可调速度、预览与中途取消)、组合键直通转发(适配 BIOS 按键场景)
- **LED 与遥测回读**:NUM / CAPS / SCRL 锁定状态、固件版本、实时分辨率与实测帧率
- **效率工具**:PNG 截图(下载 + 复制)、WebM 录制(边录边写盘)、画中画监视小窗
- **演示模式**:无硬件体验完整控制台(虚拟采集卡 + 指令可视化回显,可从设备面板「连接」页、「工具」动作坞或「关于」一键开启)
- **简体中文 / English** 界面,亮 / 暗 / OLED 黑 / 跟随系统四档主题(`@property` 整页交叉淡化,首帧防闪烁)
- **Lighthouse 双端门禁**:桌面 + 移动端四项 100 分(Performance ≥ 90),零 webfont、零图片资源

## 快速开始

```bash
pnpm install        # 安装依赖(包管理器:pnpm)
pnpm dev            # 开发服务器 http://localhost:3010(无硬件?点纸面「连接设备」或「关于」开启演示模式)
pnpm build          # tsc --noEmit + vite build(两者都必须通过)
pnpm lint           # Biome(格式化 + Lint)
pnpm audit          # Lighthouse 门禁(先 build;LH_FORM_FACTOR=mobile 跑移动端)
pnpm icons          # 重新生成 PWA 图标(零依赖 PNG 编码器)
```

## 系统要求

| 项目 | 要求 |
| --- | --- |
| 硬件 | NanoKVM-USB(HDMI 采集 + CH9329 HID) |
| 浏览器 | 桌面版 Chrome / Edge(Web Serial 与采集卡访问需要安全上下文) |
| 系统 | macOS / Windows / Linux;移动端浏览器可观看视频并使用触控操作 |

## 工作原理

ZJKVM 与 NanoKVM-USB 通过两条本机通道通信:

- **视频**:采集卡是标准 UVC 设备,浏览器通过 `getUserMedia` 直接解码,支持按 `groupId` 配对同源音频。
- **键鼠**:Web Serial 以 57600 波特率发送 CH9329 兼容指令帧(`57 AB` 帧头 + 校验和),映射为标准 USB HID 报告——键盘 8 字节 Boot 协议、鼠标绝对(12bit)/ 相对(±127)两种模式。

## 目录结构

```
src/
├── main.tsx / App.tsx   # 启动引导 + AppShell 布局组合
├── components/
│   ├── stage/           # 舞台:MonitorFrame 里的 <video> letterbox / 信号判定 / PaperSheet 引导单与接线图 / videoRect 几何
│   ├── toolbar/         # 监视器控制条组装(录制 / 截图 / 画中画 / 全屏)、状态叶组件与面板(设备 / 键盘 / 鼠标 / 工具)
│   ├── input/           # 鼠标入口与绝对 / 相对模式、物理键盘转发、触屏手势
│   └── shell/           # 全局导航(关于 / 安装 / 主题 / 语言)/ 能力横幅 / 关于弹窗
├── （虚拟键盘 ./keyboard、虚拟触控板 ./touchpad、MonitorFrame / ActionDock / MobileSheet 均来自 @hezhijie0327/zjdesign）
├── lib/
│   ├── device/          # 字节级协议层:CH9329 帧序 + HID 键表(勿动,见 AGENTS.md)
│   ├── i18n/            # 词库(EN 基准,zh 镜像)
│   └── media/           # 采集卡与麦克风封装
├── state/               # jotai 原子、连接编排、设置持久化(usePersistedSettings)
├── styles/              # global.css(tokens 消费包)+ kvm.css(KVM 专属皮肤)
└── config/site.ts       # 站点配置
scripts/                  # Lighthouse 双端门禁 + PWA 图标生成
AUDIT.md                  # 审计手册(下一轮审计从 §2 起步)
```

UI 组件、设计片段与 tokens 均来自 `@hezhijie0327/zjdesign`(每个组件目录带 `index.ts` barrel);app 侧只保留 KVM 专属的组合层与共享原子。

## License

[Apache License 2.0 with Commons Clause v1.0](LICENSE)
