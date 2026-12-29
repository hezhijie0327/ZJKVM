import { Switch } from "@hezhijie0327/zjdesign";
import { Laptop, Monitor, PcCase } from "lucide-react";
import { useI18n } from "@/lib/i18n";

/** Wiring map for the NanoKVM-USB topology (KVM-domain content, drawn on family
 *  tokens): target HDMI feeds the dongle, USB HID returns to the target, and the
 *  HOST port carries video/audio/HID to this browser (optional HDMI loop-out to
 *  a monitor). Devices render as lucide icons and the T/H toggle as the package
 *  `Switch` brick, embedded via `foreignObject` so everything scales with the
 *  SVG canvas; the illustration is inert (`pointer-events-none`, parent
 *  `role="img"` hides it from AT). Labels carry a paper-colored paint-order
 *  halo so no line or neighbor label ever cuts through glyphs, on desktop or
 *  phone scale. */
export function WiringDiagram() {
  const { t } = useI18n();
  const labelHalo = {
    paintOrder: "stroke",
    stroke: "var(--paper)",
    strokeWidth: 5,
    strokeLinejoin: "round",
  } as const;
  const iconInk = { color: "var(--ink-3)", opacity: 0.75 } as const;

  return (
    <div className="mx-auto mt-5 w-full max-w-xl min-w-0">
      <svg
        viewBox="0 0 620 232"
        role="img"
        aria-label={t("stage.wiring.title")}
        className="block w-full"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        <defs>
          <marker
            id="wiring-arrow"
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path d="M0 0L8 4L0 8Z" fill="var(--ink-3)" />
          </marker>
        </defs>

        {/* target tower */}
        <foreignObject x="15" y="52" width="80" height="108">
          <div className="flex h-full w-full items-center justify-center">
            <PcCase aria-hidden="true" className="size-[80px]" strokeWidth={0.75} style={iconInk} />
          </div>
        </foreignObject>
        <text x="57" y="188" textAnchor="middle" fontSize="14" fontWeight="600" fill="var(--ink)">
          {t("stage.wiring.target")}
        </text>

        {/* NanoKVM USB dongle — package Switch brick as the physical T/H toggle (inert) */}
        <foreignObject x="232" y="68" width="136" height="68">
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 rounded-card border-2 border-accent bg-surface">
            <span className="text-[13px] leading-none font-semibold" style={{ color: "var(--ink)" }}>
              NanoKVM USB
            </span>
            <span className="flex items-center gap-1">
              <span className="text-[11px] leading-none font-semibold" style={{ color: "var(--ink-3)" }}>
                T
              </span>
              <Switch
                checked={false}
                onChange={() => {}}
                label={t("stage.wiring.usbSwitch")}
                tabIndex={-1}
                className="pointer-events-none"
                style={{ cursor: "default" }}
              />
              <span className="text-[11px] leading-none font-semibold" style={{ color: "var(--ink-3)" }}>
                H
              </span>
            </span>
          </div>
        </foreignObject>
        <text x="300" y="164" textAnchor="middle" fontSize="13" fill="var(--ink-2)" style={labelHalo}>
          {t("stage.wiring.usbSwitch")}
        </text>

        {/* monitor (optional loop-out) */}
        <foreignObject x="506" y="12" width="84" height="84">
          <div className="flex h-full w-full items-center justify-center">
            <Monitor aria-hidden="true" className="size-[84px]" strokeWidth={0.75} style={iconInk} />
          </div>
        </foreignObject>
        <text x="548" y="104" textAnchor="middle" fontSize="13" fill="var(--ink)">
          {t("stage.wiring.monitor")}
        </text>

        {/* host laptop */}
        <foreignObject x="510" y="118" width="76" height="80">
          <div className="flex h-full w-full items-center justify-center">
            <Laptop aria-hidden="true" className="size-[76px]" strokeWidth={0.75} style={iconInk} />
          </div>
        </foreignObject>
        <text x="548" y="210" textAnchor="middle" fontSize="13" fill="var(--ink)">
          {t("stage.wiring.host")}
        </text>

        {/* signal lines */}
        <g fill="none" stroke="var(--ink-3)" strokeWidth="1.6" markerEnd="url(#wiring-arrow)">
          <line x1="98" y1="90" x2="226" y2="90" />
          <line x1="228" y1="118" x2="98" y2="118" />
          <line x1="372" y1="90" x2="496" y2="48" strokeDasharray="5 4" />
          <line x1="372" y1="118" x2="496" y2="154" />
        </g>

        {/* link labels (paper halo keeps them legible over every stroke) */}
        <text x="163" y="79" textAnchor="middle" fontSize="13" fontWeight="500" fill="var(--ink-2)" style={labelHalo}>
          HDMI
        </text>
        <text x="163" y="137" textAnchor="middle" fontSize="13" fontWeight="500" fill="var(--ink-2)" style={labelHalo}>
          {t("stage.wiring.hid")}
        </text>
        <text x="428" y="46" textAnchor="middle" fontSize="13" fill="var(--ink-2)" style={labelHalo}>
          {t("stage.wiring.loop")}
        </text>
        <text x="430" y="104" textAnchor="middle" fontSize="13" fill="var(--ink-2)" style={labelHalo}>
          {t("stage.wiring.usb")}
        </text>
      </svg>
    </div>
  );
}
