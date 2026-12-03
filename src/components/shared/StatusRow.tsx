import { ROW_LABEL } from "@hezhijie0327/zjdesign";
import { cn, PANEL_ROW, PANEL_STATE_CHIP } from "@hezhijie0327/zjdesign/styles";
import type { ReactNode } from "react";

/** How one hardware link reads right now. */
export type StatusTone = "ok" | "pending" | "demo" | "idle";

const CHIP_TONE: Record<StatusTone, string> = {
  ok: "border-ok/60 text-ok",
  demo: "border-accent/60 text-accent",
  pending: "text-ink-3",
  idle: "text-ink-3",
};

const DOT_TONE: Record<StatusTone, string> = {
  ok: "bg-ok",
  demo: "bg-accent-strong",
  pending: "bg-warning",
  idle: "bg-line",
};

/** The panel status chip: a dot + text readout of one link's state,
 *  assembled from the family fragments once instead of per row. */
export function StatusChip({ tone, text }: { tone: StatusTone; text: string }) {
  return (
    <span role="img" aria-label={text} className={cn(PANEL_STATE_CHIP, CHIP_TONE[tone])}>
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", DOT_TONE[tone])} />
      {text}
    </span>
  );
}

interface StatusRowProps {
  label: string;
  tone: StatusTone;
  text: string;
  /** Optional action buttons riding next to the chip. */
  children?: ReactNode;
}

/** A device-panel row: label on the left, status chip + optional actions on
 *  the right (SERIAL / VIDEO / PERMISSIONS rows all share this shape). */
export function StatusRow({ label, tone, text, children }: StatusRowProps) {
  return (
    <div className={PANEL_ROW}>
      <span className={ROW_LABEL}>{label}</span>
      <span className="flex items-center gap-1.5">
        <StatusChip tone={tone} text={text} />
        {children}
      </span>
    </div>
  );
}
