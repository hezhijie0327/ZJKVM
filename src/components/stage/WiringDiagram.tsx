import { useI18n } from "@/lib/i18n";

/** Wiring map for the NanoKVM-USB topology (KVM-domain content, drawn on family
 *  tokens): target HDMI feeds the dongle, USB HID returns to the target, and the
 *  HOST port carries video/audio/HID to this browser (optional HDMI loop-out to
 *  a monitor). Labels carry a paper-colored paint-order halo so no line or
 *  neighbor label ever cuts through glyphs, on desktop or phone scale. */
export function WiringDiagram() {
  const { t } = useI18n();
  const labelHalo = {
    paintOrder: "stroke",
    stroke: "var(--paper)",
    strokeWidth: 5,
    strokeLinejoin: "round",
  } as const;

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
        <rect
          x="20"
          y="50"
          width="74"
          height="112"
          rx="10"
          fill="var(--surface-2)"
          stroke="var(--ink-3)"
          strokeWidth="1.5"
        />
        <circle cx="57" cy="67" r="5" fill="none" stroke="var(--ink-3)" strokeWidth="1.5" />
        <circle cx="57" cy="67" r="2" fill="var(--ink-3)" />
        <rect x="30" y="82" width="54" height="5" rx="2" fill="var(--ink-3)" />
        <rect x="30" y="92" width="54" height="3" rx="1.5" fill="var(--ink-3)" />
        <rect x="31" y="126" width="52" height="3" rx="1.5" fill="var(--ink-3)" />
        <rect x="31" y="134" width="52" height="3" rx="1.5" fill="var(--ink-3)" />
        <rect x="31" y="142" width="52" height="3" rx="1.5" fill="var(--ink-3)" />
        <text x="57" y="188" textAnchor="middle" fontSize="14" fontWeight="600" fill="var(--ink)">
          {t("stage.wiring.target")}
        </text>

        {/* NanoKVM USB dongle */}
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
        <text x="300" y="94" textAnchor="middle" fontSize="14" fontWeight="600" fill="var(--ink)">
          NanoKVM USB
        </text>
        <text x="274" y="121" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--ink-3)">
          T
        </text>
        <rect
          x="286"
          y="110"
          width="28"
          height="14"
          rx="7"
          fill="var(--surface-2)"
          stroke="var(--ink-3)"
          strokeWidth="1.4"
        />
        <circle cx="293.5" cy="117" r="4.5" fill="var(--ink-3)" />
        <text x="326" y="121" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--ink-3)">
          H
        </text>
        <text x="300" y="164" textAnchor="middle" fontSize="13" fill="var(--ink-2)" style={labelHalo}>
          {t("stage.wiring.usbSwitch")}
        </text>

        {/* monitor (optional loop-out) */}
        <rect
          x="502"
          y="20"
          width="92"
          height="52"
          rx="8"
          fill="var(--surface-2)"
          stroke="var(--ink-3)"
          strokeWidth="1.5"
        />
        <rect x="540" y="72" width="16" height="6" fill="var(--ink-3)" />
        <rect x="526" y="78" width="44" height="5" rx="2.5" fill="var(--ink-3)" />
        <text x="548" y="104" textAnchor="middle" fontSize="13" fill="var(--ink)">
          {t("stage.wiring.monitor")}
        </text>

        {/* host laptop */}
        <rect
          x="508"
          y="134"
          width="80"
          height="44"
          rx="6"
          fill="var(--surface-2)"
          stroke="var(--ink-3)"
          strokeWidth="1.5"
        />
        <rect x="498" y="178" width="100" height="7" rx="3.5" fill="var(--ink-3)" />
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
