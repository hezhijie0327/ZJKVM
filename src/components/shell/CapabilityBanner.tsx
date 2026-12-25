import { Alert } from "@hezhijie0327/zjdesign";
import { isSecureContext, supportsMediaDevices, supportsSerial } from "@/lib/browser";
import { useI18n } from "@/lib/i18n";

/** Honest capability notice: the KVM stack (serial injection, capture-card
 *  video, keyboard lock) is Chromium-desktop on a secure context. Solid
 *  warning-soft Alert band — never alpha-tinted grounds. */
export function CapabilityBanner() {
  const { t } = useI18n();
  const missing: string[] = [];
  if (!isSecureContext()) missing.push(t("browser.secureMissing"));
  if (!supportsSerial()) missing.push(t("browser.serialMissing"));
  if (!supportsMediaDevices()) missing.push(t("browser.mediaMissing"));
  if (missing.length === 0) return null;
  return (
    <Alert tone="warning" className="rounded-none border-x-0 border-t-0 px-4 py-2.5 text-xs">
      {missing.join(" · ")}
    </Alert>
  );
}
