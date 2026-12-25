import { PaperSheet } from "@hezhijie0327/zjdesign";
import { CARD_TITLE, cn, EYEBROW, ICON_TILE_SOFT } from "@hezhijie0327/zjdesign/styles";
import { Cable } from "lucide-react";
import { WiringDiagram } from "@/components/stage/WiringDiagram";
import { useI18n } from "@/lib/i18n";

interface StageNoticeProps {
  title: string;
  /** Let clicks pass through to the stage (the silent-HDMI overlay) */
  inert?: boolean;
}

/** No-signal notice on one straight cotton-paper sheet (`PaperSheet` two-corner
 *  tape cancels torque -> 0° tilt; tape sits outside clip-path per family §7).
 *  Composition inside: icon disc + title + wiring diagram — a pure guide, no
 *  actions (connect and demo live in DevicePanel's `连接` tab, opened from the
 *  control bar). Only the interactive notice enables pointer events inside
 *  MonitorFrame's pass-through overlay slot. */
export function StageNotice({ title, inert = false }: StageNoticeProps) {
  return (
    <div
      className={cn(
        "flex size-full overflow-y-auto overflow-x-hidden px-3 py-4 sm:px-6 sm:py-6",
        !inert && "pointer-events-auto",
      )}
    >
      <div className="m-auto w-full max-w-2xl px-1 py-2">
        <PaperSheet
          tapes={[
            { seed: "zjkvm-wiring-start", corner: "start" },
            { seed: "zjkvm-wiring-end", corner: "end" },
          ]}
          tilt="none"
          className="px-5 py-6 text-center sm:px-8 sm:py-8"
        >
          <span aria-hidden="true" className={cn(ICON_TILE_SOFT, "mx-auto size-14")}>
            <Cable aria-hidden="true" className="size-7" />
          </span>
          <p className={cn(EYEBROW, "mt-3")}>ZJKVM</p>
          {/* The no-signal notice is the page's main heading; the silent-HDMI
              overlay rides a live stream, so it ranks second. */}
          {inert ? (
            <h2 className={cn(CARD_TITLE, "mt-2 text-2xl sm:text-3xl")}>{title}</h2>
          ) : (
            <h1 className={cn(CARD_TITLE, "mt-2 text-2xl sm:text-3xl")}>{title}</h1>
          )}
          <WiringDiagram />
        </PaperSheet>
      </div>
    </div>
  );
}

/** The stage with no stream attached: the wiring paper guide. Connect and
 *  demo entries live in DevicePanel's `连接` tab on the control bar. */
export function NoSignal() {
  const { t } = useI18n();
  return <StageNotice title={t("stage.noSignal")} />;
}
