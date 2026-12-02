/** UI copy dictionaries (i18n): English (i18n/en.ts) is the baseline; other
 *  locales fall back to EN key by key. Shared component labels live in
 *  @hezhijie0327/zjdesign/i18n (LocaleProvider); this module supplies ZJKVM's
 *  domain wordbooks and bridges the live translator into state/t.ts for
 *  non-React modules (connection manager, recorder). */

import { createTranslator, LocaleProvider, useZjLocale, type ZjLocale } from "@hezhijie0327/zjdesign/i18n";
import { type ReactNode, useCallback, useEffect, useMemo } from "react";
import { EN, type TKey } from "@/lib/i18n/en";
import { ZH } from "@/lib/i18n/zh";
import * as storage from "@/lib/storage";
import { setTranslator } from "@/state/t";

/** UI language. */
export type Lang = "en" | "zh";

const translateKvm = createTranslator<TKey>({ en: EN, "zh-CN": ZH }, EN);

function detectInitialLocale(): ZjLocale {
  const saved = storage.getLanguage();
  if (saved === "en") return "en";
  if (saved === "zh") return "zh-CN";
  return navigator.language.toLowerCase().startsWith("zh") ? "zh-CN" : "en";
}

function TranslatorBridge({ children }: { children: ReactNode }) {
  const { locale } = useZjLocale();
  const t = useMemo(() => translateKvm(locale), [locale]);
  // Non-React modules (connection manager, recorder) share the same translator
  useEffect(() => {
    setTranslator(t);
  }, [t]);
  return children;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  return (
    <LocaleProvider
      initialLocale={detectInitialLocale()}
      onLocaleChange={(next) => storage.setLanguage(next === "zh-CN" ? "zh" : "en")}
      storageKey={false}
    >
      <TranslatorBridge>{children}</TranslatorBridge>
    </LocaleProvider>
  );
}

export function useI18n() {
  const { locale, setLocale } = useZjLocale();
  const lang: Lang = locale === "zh-CN" ? "zh" : "en";
  const setLang = useCallback(
    (next: Lang) => {
      setLocale(next === "zh" ? "zh-CN" : "en");
    },
    [setLocale],
  );
  const t = useMemo(() => translateKvm(locale), [locale]);
  return useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
}
