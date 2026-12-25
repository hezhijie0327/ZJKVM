import { Button, PaperSheet } from "@hezhijie0327/zjdesign";
import { CARD_TITLE, cn, EYEBROW, ICON_TILE_SOFT, META } from "@hezhijie0327/zjdesign/styles";
import { Cable, MonitorPlay } from "lucide-react";
import { WiringDiagram } from "@/components/stage/WiringDiagram";
import { useI18n } from "@/lib/i18n";
import { startDemo } from "@/state/connection";

interface StageNoticeProps {
  title: string;
  /** The connect entry — omitted when the notice rides a live stream */
  onConnect?: () => void;
  /** The demo entry — only on the no-signal notice (demo owns the stage) */
  onDemo?: () => void;
  /** Let clicks pass through to the stage (the silent-HDMI overlay) */
  inert?: boolean;
}

/** No-signal notice on one straight cotton-paper sheet (`PaperSheet` two-corner
 *  tape cancels torque -> 0° tilt; tape sits outside clip-path per family §7).
 *  Composition inside: icon disc + title + wiring diagram + connect / demo
 *  buttons. Only the interactive notice enables pointer events inside
 *  MonitorFrame's pass-through overlay slot. */
export function StageNotice({ title, onConnect, onDemo, inert = false }: StageNoticeProps) {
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
          {onConnect || onDemo ? (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              {onConnect ? (
                <Button variant="primary" onClick={onConnect}>
                  {t("connect.title")}
                </Button>
              ) : null}
              {onDemo && (
                <Button variant="outline" onClick={onDemo}>
                  <MonitorPlay aria-hidden="true" className="size-4" />
                  {t("demo.start")}
                </Button>
              )}
            </div>
          ) : null}
          {onDemo && <p className={cn(META, "mt-2")}>{t("demo.note")}</p>}
        </PaperSheet>
      </div>
    </div>
  );
}

/** The stage with no stream attached: the wiring paper guide, the connect
 *  entry and the demo entry (no hardware needed to look around). */
export function NoSignal({ onConnect }: { onConnect: () => void }) {
  const { t } = useI18n();
  return <StageNotice title={t("stage.noSignal")} onConnect={onConnect} onDemo={() => startDemo()} />;
}
