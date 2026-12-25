import { Button, PaperSheet } from "@hezhijie0327/zjdesign";
import { CARD_TITLE, cn, EYEBROW, ICON_TILE_SOFT } from "@hezhijie0327/zjdesign/styles";
import { Cable } from "lucide-react";
import { WiringDiagram } from "@/components/stage/WiringDiagram";
import { useI18n } from "@/lib/i18n";

interface StageNoticeProps {
  title: string;
  /** The connect entry — omitted when the notice rides a live stream */
  onConnect?: () => void;
  /** Let clicks pass through to the stage (the silent-HDMI overlay) */
  inert?: boolean;
}

/** No-signal notice on one straight cotton-paper sheet (`PaperSheet` two-corner
 *  tape cancels torque -> 0° tilt; tape sits outside clip-path per family §7).
 *  Composition inside: icon disc + title + wiring diagram + ONE ink Button.
 *  Only the interactive notice enables pointer events inside MonitorFrame's
 *  pass-through overlay slot. */
export function StageNotice({ title, onConnect, inert = false }: StageNoticeProps) {
  const { t } = useI18n();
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
          {onConnect ? (
            <h1 className={cn(CARD_TITLE, "mt-2 text-2xl sm:text-3xl")}>{title}</h1>
          ) : (
            <h2 className={cn(CARD_TITLE, "mt-2 text-2xl sm:text-3xl")}>{title}</h2>
          )}
          <WiringDiagram />
          {onConnect ? (
            <div className="mt-5 flex items-center justify-center">
              <Button variant="primary" onClick={onConnect}>
                {t("connect.title")}
              </Button>
            </div>
          ) : null}
        </PaperSheet>
      </div>
    </div>
  );
}

/** The stage with no stream attached: the wiring paper guide and the connect
 *  entry. */
export function NoSignal({ onConnect }: { onConnect: () => void }) {
  const { t } = useI18n();
  return <StageNotice title={t("stage.noSignal")} onConnect={onConnect} />;
}
