import { ar } from "./ar";
import { en } from "./en";

type Leaves<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Leaves<T[K], `${P}${K}.`>;
}[keyof T & string];

export type MessageKey = Leaves<typeof en>;
export type MessageParams = Record<string, string | number>;

export type Locale = "en" | "ar";
/** Chosen UI language. Read per request by server/app.ts and the root layout; written by `setLocaleCookie`. */
export const LOCALE_COOKIE = "ah_locale";
export const isLocale = (v: unknown): v is Locale => v === "en" || v === "ar";

const dictionaries: Record<Locale, unknown> = { en, ar };

declare global {
  // Per-request locale on the server: an AsyncLocalStorage that server/app.ts creates and runs Next inside.
  // It lives on globalThis so the Next-bundled copy of this module sees the same instance.
  var __ahLocaleStore: { getStore(): { locale: Locale } | undefined } | undefined;
}

let pageLocale: Locale | undefined;

/** Server: the request's locale (cookie, via server/app.ts). Browser: `<html lang>` as the server rendered it. */
export function getLocale(): Locale {
  if (typeof window === "undefined") return globalThis.__ahLocaleStore?.getStore()?.locale ?? "en";
  // A language switch is a full page load, so one read per page is enough.
  return (pageLocale ??= document.documentElement.lang === "ar" ? "ar" : "en");
}

export const getDir = (): "ltr" | "rtl" => (getLocale() === "ar" ? "rtl" : "ltr");

/** For Intl / toLocale*: Arabic text with Western digits, to match codes and the mono timers. */
export const intlLocale = () => (getLocale() === "ar" ? "ar-u-nu-latn" : "en");

/** Browser only. The caller then does a full page navigation so the server renders the new language. */
export function setLocaleCookie(locale: Locale) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}

function lookup(key: string): string | undefined {
  const v = key.split(".").reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), dictionaries[getLocale()]);
  return typeof v === "string" ? v : undefined;
}

export const hasMessage = (key: string) => lookup(key) !== undefined;

/** 90 → "1 min 30 s", 300 → "5 min", 3600 → "1 h". */
export function formatDuration(totalSec: number): string {
  const sec = Math.max(0, Math.round(totalSec));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const parts: string[] = [];
  if (h) parts.push(t("units.hours", { n: h }));
  if (m) parts.push(t("units.minutes", { n: m }));
  if (s || parts.length === 0) parts.push(t("units.seconds", { n: s }));
  return parts.join(" ");
}

function interpolate(template: string, params?: MessageParams): string {
  return template.replace(/\{(\w+)(?:\|(\w+))?\}/g, (whole, name: string, fmt?: string) => {
    const v = params?.[name];
    if (v === undefined) return whole;
    if (fmt === "duration" && typeof v === "number") return formatDuration(v);
    return String(v);
  });
}

/** Typed lookup. `{param}` interpolation; `{param|duration}` formats seconds. */
export function t(key: MessageKey, params?: MessageParams): string {
  return interpolate(lookup(key) ?? key, params);
}

/** For keys produced at runtime by src/shared (issues, summary, events). Falls back to the key. */
export function tm(msg: { key: string; params?: MessageParams }): string {
  return interpolate(lookup(msg.key) ?? msg.key, msg.params);
}

/** Server error code (REST `error.code`, WS `error.code`, ack `error`) → UI text. Server English never reaches the UI. */
export function serverErrorText(code: string | undefined): string {
  const key = `errors.server.${code}`;
  return code && hasMessage(key) ? tm({ key }) : t("errors.generic");
}
