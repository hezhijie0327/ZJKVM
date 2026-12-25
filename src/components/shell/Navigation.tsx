import { InstallAppButton, LanguageToggle, NavBar, ThemeToggle } from "@hezhijie0327/zjdesign";
import { Wordmark } from "@hezhijie0327/zjdesign/brand";
import { useI18n } from "@/lib/i18n";

/** Global chrome only: wordmark left, family action trio right (install ·
 *  theme · language). Link/telemetry/LED readback lives directly on the
 *  monitor frame's status strip, not hidden behind an info popover. */
export function Navigation() {
  const { lang, setLang } = useI18n();

  return (
    <NavBar
      actions={
        <>
          <InstallAppButton />
          <ThemeToggle variant="tri" />
          <LanguageToggle onClick={() => setLang(lang === "zh" ? "en" : "zh")} />
        </>
      }
    >
      <Wordmark>ZJKVM</Wordmark>
    </NavBar>
  );
}
