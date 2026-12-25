import { IconButton, InstallAppButton, LanguageToggle, NavBar, ThemeToggle } from "@hezhijie0327/zjdesign";
import { Wordmark } from "@hezhijie0327/zjdesign/brand";
import { useSetAtom } from "jotai";
import { Info } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { aboutOpenAtom } from "@/state/atoms";

/** Global chrome only: wordmark left, family action quartet right (help ·
 *  install · theme · language). Link/telemetry/LED readback lives directly on
 *  the monitor frame's status strip, not hidden behind an info popover. */
export function Navigation() {
  const { t, lang, setLang } = useI18n();
  const setAboutOpen = useSetAtom(aboutOpenAtom);

  return (
    <NavBar
      actions={
        <>
          <IconButton label={t("nav.help")} onClick={() => setAboutOpen(true)}>
            <Info aria-hidden="true" className="size-4" />
          </IconButton>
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
