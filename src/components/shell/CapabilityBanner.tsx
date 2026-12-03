import { isSecureContext, supportsMediaDevices, supportsSerial } from "@/lib/browser";
import { useI18n } from "@/lib/i18n";

/** Honest capability notice: the KVM stack (serial injection, capture-card
 *  video, keyboard lock) is Chromium-desktop on a secure context. Browsers
 *  without it used to render silently dead buttons — say it up front. */
export function CapabilityBanner() {
  const { t } = useI18n();
  const missing: string[] = [];
  if (!isSecureContext()) missing.push(t("browser.secureMissing"));
  if (!supportsSerial()) missing.push(t("browser.serialMissing"));
  if (!supportsMediaDevices()) missing.push(t("browser.mediaMissing"));
  if (missing.length === 0) return null;
  return (
    <div role="status" className="border-b border-warning/40 bg-warning/10 px-4 py-2 text-center text-xs text-ink-2">
      {missing.join(" · ")}
    </div>
  );
}
