import { BTN_OUTLINE, cn } from "@hezhijie0327/zjdesign/styles";
import { WiringDiagram } from "@/components/stage/WiringDiagram";
import { useI18n } from "@/lib/i18n";

/** The stage with no stream attached: serif heading, the wiring guide and
 *  the connect entry. */
export function NoSignal({ onConnect }: { onConnect: () => void }) {
  const { t } = useI18n();
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center overflow-x-clip">
      <div className="relative flex w-full max-w-2xl flex-col items-center gap-2 px-6 text-center">
        <h2 className="font-serif text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{t("stage.noSignal")}</h2>
        <WiringDiagram />
        <button
          type="button"
          onClick={onConnect}
          className={cn(
            BTN_OUTLINE,
            "mt-2 shadow-card transition-all hover:-translate-y-0.5 hover:text-accent hover:shadow-pop",
          )}
        >
          {t("connect.title")}
        </button>
      </div>
    </div>
  );
}
