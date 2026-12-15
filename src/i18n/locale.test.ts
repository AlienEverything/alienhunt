import { AsyncLocalStorage } from "node:async_hooks";
import { afterEach, describe, expect, it } from "vitest";
import { ar } from "./ar";
import { en } from "./en";
import { formatDuration, getDir, getLocale, intlLocale, isLocale, serverErrorText, t, type Locale } from "./index";

const store = new AsyncLocalStorage<{ locale: Locale }>();
const inLocale = <T>(locale: Locale, fn: () => T) => store.run({ locale }, fn);

describe("per-request locale (server)", () => {
  afterEach(() => {
    globalThis.__ahLocaleStore = undefined;
  });

  it("defaults to English without a store or outside a request", () => {
    expect(getLocale()).toBe("en");
    globalThis.__ahLocaleStore = store;
    expect(getLocale()).toBe("en");
  });

  it("follows the store, so concurrent requests keep their own language", async () => {
    globalThis.__ahLocaleStore = store;
    const later = (locale: Locale) => inLocale(locale, async () => {
      await new Promise((r) => setTimeout(r, 5));
      return [getLocale(), getDir(), intlLocale(), t("start.title")];
    });
    const [a, e] = await Promise.all([later("ar"), later("en")]);
    expect(a).toEqual(["ar", "rtl", "ar-u-nu-latn", ar.start.title]);
    expect(e).toEqual(["en", "ltr", "en", en.start.title]);
  });

  it("formats durations with the current dictionary's units", () => {
    globalThis.__ahLocaleStore = store;
    const fmt = (l: Locale) => inLocale(l, () => formatDuration(3690));
    expect(fmt("en")).toBe("1 h 1 min 30 s");
    expect(fmt("ar")).toBe([ar.units.hours, ar.units.minutes, ar.units.seconds].map((u, i) => u.replace("{n}", String([1, 1, 30][i]))).join(" "));
    expect(inLocale("ar", () => t("lobby.kickTitle", { name: "Sam" }))).toBe(ar.lobby.kickTitle.replace("{name}", "Sam"));
  });

  it("only accepts the two locales", () => {
    expect(["en", "ar", "fr", "", undefined, "AR"].map(isLocale)).toEqual([true, true, false, false, false, false]);
  });
});

describe("server error codes", () => {
  it("known codes map to errors.server.*, anything else to the generic text", () => {
    expect(serverErrorText("username_taken")).toBe(en.errors.server.username_taken);
    expect(serverErrorText("closed")).toBe(en.errors.server.closed);
    for (const code of ["not_manual", "http_502", "toString", "__proto__", "", undefined]) expect(serverErrorText(code)).toBe(en.errors.generic);
  });

  it("uses the request's language", () => {
    globalThis.__ahLocaleStore = store;
    expect(inLocale("ar", () => serverErrorText("forbidden"))).toBe(ar.errors.server.forbidden);
    expect(inLocale("ar", () => serverErrorText("nope"))).toBe(ar.errors.generic);
    globalThis.__ahLocaleStore = undefined;
  });
});
