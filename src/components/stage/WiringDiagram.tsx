import { Laptop, Monitor, PcCase } from "lucide-react";
import { useI18n } from "@/lib/i18n";

/** Wiring map for the NanoKVM-USB topology (KVM-domain content, drawn on family
 *  tokens): target HDMI feeds the dongle, USB HID returns to the target, and the
 *  HOST port carries video/audio/HID to this browser (optional HDMI loop-out to
 *  a monitor). Devices render as inline lucide icon SVGs sized to the dongle
 *  card; the T/H toggle is a token-drawn replica of the package `Switch` off
 *  state. Pure SVG only — WebKit renders `foreignObject` HTML unscaled, which
 *  broke the mobile layout. Labels carry a paper-colored paint-order halo so no
 *  line or neighbor label ever cuts through glyphs, on desktop or phone scale. */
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
        <PcCase aria-hidden="true" x={15} y={66} width={80} height={80} strokeWidth={0.75} style={iconInk} />
        <text x="57" y="160" textAnchor="middle" fontSize="13" fill="var(--ink)">
          {t("stage.wiring.target")}
        </text>

        {/* NanoKVM USB dongle — the physical T/H toggle drawn as the package
            `Switch` off state (recessed surface-2 track, thumb at T side) */}
        <rect
          x="232"
          y="68"
          width="136"
          height="68"
          rx="14"
          fill="var(--surface)"
          stroke="var(--accent)"
          strokeWidth="2"
        />
        <text x="300" y="95" textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--ink)">
          NanoKVM USB
        </text>
        <text x="270" y="119" textAnchor="end" fontSize="11" fontWeight="600" fill="var(--ink-3)">
          T
        </text>
        <rect
          x="278"
          y="103"
          width="44"
          height="24"
          rx="12"
          fill="var(--surface-2)"
          stroke="var(--line)"
          strokeWidth="1"
        />
        <circle
          cx="290"
          cy="115"
          r="10"
          fill="var(--switch-thumb)"
          stroke="var(--line)"
          strokeOpacity="0.6"
          strokeWidth="1"
        />
        <text x="330" y="119" textAnchor="start" fontSize="11" fontWeight="600" fill="var(--ink-3)">
          H
        </text>
        <text x="300" y="150" textAnchor="middle" fontSize="13" fill="var(--ink-2)" style={labelHalo}>
          {t("stage.wiring.usbSwitch")}
        </text>

        {/* monitor (optional loop-out) */}
        <Monitor aria-hidden="true" x={506} y={12} width={84} height={84} strokeWidth={0.75} style={iconInk} />
        <text x="548" y="110" textAnchor="middle" fontSize="13" fill="var(--ink)">
          {t("stage.wiring.monitor")}
        </text>

        {/* host laptop */}
        <Laptop aria-hidden="true" x={510} y={120} width={76} height={76} strokeWidth={0.75} style={iconInk} />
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
        <text x="163" y="81.5" textAnchor="middle" fontSize="13" fontWeight="500" fill="var(--ink-2)" style={labelHalo}>
          HDMI
        </text>
        <text x="163" y="136" textAnchor="middle" fontSize="13" fontWeight="500" fill="var(--ink-2)" style={labelHalo}>
          {t("stage.wiring.hid")}
        </text>
        <text
          x="430.3"
          y="58.2"
          textAnchor="middle"
          fontSize="13"
          fill="var(--ink-2)"
          style={labelHalo}
          transform="rotate(-18.7 430.3 58.2)"
        >
          {t("stage.wiring.loop")}
        </text>
        <text
          x="429"
          y="153.3"
          textAnchor="middle"
          fontSize="13"
          fill="var(--ink-2)"
          style={labelHalo}
          transform="rotate(16.2 429 153.3)"
        >
          {t("stage.wiring.usb")}
        </text>
      </svg>
    </div>
  );
}
