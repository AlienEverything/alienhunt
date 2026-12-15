"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { getLocale, setLocaleCookie, t } from "@/i18n";
import { LANG_FX_KEY } from "@/lib/lang-fx-script";

/**
 * Key cap showing the other language in its own script. Pressing it sets the cookie and loads the same URL in
 * the new language; the cap plays a miniature of the scanner-beam page transition while the page loads
 * (styles in globals.css, "Language switch").
 */
export function LangToggle() {
  const [fx, setFx] = useState<"rtl" | "ltr" | null>(null);
  const current = getLocale();
  const target = current === "ar" ? "en" : "ar";

  function switchLanguage() {
    const dir = target === "ar" ? "rtl" : "ltr";
    try {
      sessionStorage.setItem(LANG_FX_KEY, dir);
    } catch {}
    setLocaleCookie(target);
    setFx(dir);
    // A real cross-document navigation (not a reload): the server renders the new language and the
    // view transition runs between the two documents.
    location.replace(location.pathname + location.search);
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={switchLanguage}
      disabled={fx !== null}
      aria-busy={fx !== null || undefined}
      aria-label={t("language.toggle")}
      title={t("language.toggle")}
      className="disabled:opacity-100!"
    >
      <span className="lang-cap" data-fx={fx ?? undefined} aria-hidden>
        <span className="lang-glyph lang-glyph-now" lang={target}>
          {t("language.short")}
        </span>
        <span className="lang-glyph lang-glyph-next" lang={current}>
          {t("language.current")}
        </span>
        <span className="lang-beam" />
      </span>
    </Button>
  );
}
