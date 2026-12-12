import { useI18n } from "@/lib/i18n";

/** Redrawn wiring map (from Sipeed's NanoKVM-USB diagram, family tokens):
 *  the target's HDMI out feeds the dongle, the dongle injects USB HID back
 *  into the target, its HOST port carries video/audio/HID to the computer
 *  running this console, and an optional HDMI loop-out reaches a monitor.
 *  Shown whenever the stage sits dark so the fix is one glance away. */
export function WiringDiagram() {
  const { t } = useI18n();
  return (
    // below ~38rem the 620-unit schematic would squeeze its 9-12px labels
    // under the legibility floor — scroll the diagram instead
    <div className="mt-1 max-w-2xl overflow-x-auto [mask-image:linear-gradient(90deg,black_88%,transparent)]">
      <svg
        viewBox="0 0 620 204"
        role="img"
        aria-label={t("stage.wiring.title")}
        className="w-full min-w-[40rem]"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        <defs>
          <marker
            id="wiring-arrow"
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0 0L8 4L0 8Z" fill="var(--ink-3)" />
          </marker>
        </defs>

        {/* target desktop tower: power button, drive bays, vent grille, feet */}
        <rect x="18" y="40" width="76" height="112" rx="7" fill="var(--surface-2)" stroke="var(--ink-3)" />
        <circle cx="56" cy="56" r="5" fill="var(--surface-2)" stroke="var(--ink-3)" />
        <circle cx="56" cy="56" r="2" fill="var(--ink-3)" />
        <rect x="27" y="68" width="58" height="5" rx="2" fill="var(--ink-3)" />
        <rect x="27" y="78" width="58" height="3" rx="1.5" fill="var(--ink-3)" />
        <rect x="28" y="116" width="56" height="3" rx="1.5" fill="var(--ink-3)" />
        <rect x="28" y="124" width="56" height="3" rx="1.5" fill="var(--ink-3)" />
        <rect x="28" y="132" width="56" height="3" rx="1.5" fill="var(--ink-3)" />
        <rect x="24" y="152" width="10" height="5" rx="2" fill="var(--ink-3)" />
        <rect x="78" y="152" width="10" height="5" rx="2" fill="var(--ink-3)" />
        <text x="56" y="176" textAnchor="middle" fontSize="12" fontWeight="500" fill="var(--ink)">
          {t("stage.wiring.target")}
        </text>

        {/* NanoKVM USB dongle (accent border = the hub everything meets at);
          inside, the USB-A port's T/H switch glyph — the physical toggle
          maps that port to the target or to this computer. */}
        <rect x="246" y="64" width="128" height="64" rx="12" fill="var(--surface-2)" stroke="var(--accent)" />
        <text x="310" y="85" textAnchor="middle" fontSize="12" fill="var(--ink)">
          NanoKVM USB
        </text>
        <text x="288" y="109" textAnchor="middle" fontSize="12" fill="var(--ink-3)">
          T
        </text>
        <rect x="298" y="100" width="24" height="11" rx="5.5" fill="var(--surface-2)" stroke="var(--ink-3)" />
        <circle cx="304" cy="105.5" r="3.5" fill="var(--ink-3)" />
        <text x="332" y="109" textAnchor="middle" fontSize="12" fill="var(--ink-3)">
          H
        </text>
        <text x="310" y="146" textAnchor="middle" fontSize="12" fill="var(--ink-3)">
          {t("stage.wiring.usbSwitch")}
        </text>

        {/* monitor (optional loop-out) */}
        <rect x="498" y="20" width="104" height="58" rx="6" fill="var(--surface-2)" stroke="var(--ink-3)" />
        <rect x="540" y="78" width="20" height="6" rx="2" fill="var(--ink-3)" />
        <rect x="526" y="86" width="48" height="5" rx="2" fill="var(--ink-3)" />
        <text x="550" y="106" textAnchor="middle" fontSize="12" fill="var(--ink)">
          {t("stage.wiring.monitor")}
        </text>

        {/* host laptop */}
        <rect x="512" y="122" width="76" height="44" rx="5" fill="var(--surface-2)" stroke="var(--ink-3)" />
        <rect x="502" y="166" width="96" height="7" rx="3" fill="var(--ink-3)" />
        <text x="550" y="192" textAnchor="middle" fontSize="12" fill="var(--ink)">
          {t("stage.wiring.host")}
        </text>

        {/* HDMI: target out → dongle in */}
        <line x1="94" y1="84" x2="242" y2="84" stroke="var(--ink-3)" strokeWidth="1.5" markerEnd="url(#wiring-arrow)" />
        <text x="168" y="74" textAnchor="middle" fontSize="12" fill="var(--ink-3)">
          HDMI
        </text>

        {/* HID: dongle → target (keyboard/mouse injection) */}
        <line
          x1="246"
          y1="114"
          x2="98"
          y2="114"
          stroke="var(--ink-3)"
          strokeWidth="1.5"
          markerEnd="url(#wiring-arrow)"
        />
        <text x="168" y="134" textAnchor="middle" fontSize="12" fill="var(--ink-3)">
          {t("stage.wiring.hid")}
        </text>

        {/* optional HDMI loop-out */}
        <line
          x1="374"
          y1="84"
          x2="492"
          y2="46"
          stroke="var(--ink-3)"
          strokeWidth="1.5"
          strokeDasharray="4 3"
          markerEnd="url(#wiring-arrow)"
        />
        <text x="440" y="54" textAnchor="middle" fontSize="12" fill="var(--ink-3)">
          {t("stage.wiring.loop")}
        </text>

        {/* USB: dongle → host computer */}
        <line
          x1="374"
          y1="112"
          x2="506"
          y2="140"
          stroke="var(--ink-3)"
          strokeWidth="1.5"
          markerEnd="url(#wiring-arrow)"
        />
        <text x="448" y="116" textAnchor="middle" fontSize="12" fill="var(--ink-3)">
          {t("stage.wiring.usb")}
        </text>
      </svg>
    </div>
  );
}
