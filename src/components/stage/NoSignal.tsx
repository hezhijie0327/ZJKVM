import { cn, GHOST_TEXT, PAPER_STRIP, STRIP_PRIMARY } from "@hezhijie0327/zjdesign/styles";
import { WiringDiagram } from "@/components/stage/WiringDiagram";
import { useI18n } from "@/lib/i18n";

interface StageNoticeProps {
  title: string;
  /** The connect entry — omitted when the notice rides a live stream */
  onConnect?: () => void;
  /** Let clicks pass through to the stage (the silent-HDMI overlay) */
  inert?: boolean;
}

/** The stage's centred notice: serif heading over the wiring guide, optional
 *  connect entry. One component for both dark-stage states (no stream / no
 *  HDMI signal) — the overlay shell is the stage's own. */
export function StageNotice({ title, onConnect, inert = false }: StageNoticeProps) {
  const { t } = useI18n();
  return (
    <div
      className={cn(
        "absolute inset-0 z-20 flex items-center justify-center overflow-x-clip overflow-y-auto py-6",
        inert && "pointer-events-none",
      )}
    >
      <div className="relative flex w-full max-w-2xl flex-col items-center gap-2 px-6 text-center">
        {/* the stage's hollow brand watermark sits behind the notice —
            decorative whitespace (aria-hidden, pointer-safe by the overlay) */}
        <span aria-hidden="true" className={cn(GHOST_TEXT, "-mb-4 -mt-10 text-[6rem] text-ink-3/25 sm:text-[7rem]")}>
          KVM
        </span>
        <h1 className="relative font-serif text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{title}</h1>
        <WiringDiagram />
        {onConnect ? (
          <button
            type="button"
            onClick={onConnect}
            className={cn(
              PAPER_STRIP,
              STRIP_PRIMARY,
              "mt-2 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-pop",
            )}
          >
            {t("connect.title")}
          </button>
        ) : null}
      </div>
    </div>
  );
}

/** The stage with no stream attached: the wiring guide and the connect
 *  entry. */
export function NoSignal({ onConnect }: { onConnect: () => void }) {
  const { t } = useI18n();
  return <StageNotice title={t("stage.noSignal")} onConnect={onConnect} />;
}
