import { describe, expect, it } from "vitest";
import { ar } from "./ar";
import { en } from "./en";

type Tree = { readonly [k: string]: string | Tree };

/** Flattens a message tree to `dotted.key → value`. */
function flatten(tree: Tree, prefix = "", out = new Map<string, string>()): Map<string, string> {
  for (const [k, v] of Object.entries(tree)) {
    if (typeof v === "string") out.set(prefix + k, v);
    else flatten(v, `${prefix}${k}.`, out);
  }
  return out;
}

const enFlat = flatten(en as Tree);
const arFlat = flatten(ar as Tree);
const placeholders = (s: string) => (s.match(/\{[^}]*\}/g) ?? []).sort();

/** Values that are legitimately the same in both languages. */
const SAME_AS_ENGLISH = new Set([
  "app.name", // brand name, kept in Latin
  "language.short", // in `ar` the switch shows the other language: "EN"
  "language.name", // "English", written in its own script
  "units.short.players", // empty in both
]);

/** Latin words allowed in Arabic values: brand, standard acronyms, URL scheme, and developer-only config names. */
const LATIN_ALLOWED = new Set(["AlienHunt", "QR", "GPS", "EN", "English", "https", "MapTiler", "NEXT_PUBLIC_MAPTILER_KEY"]);

describe("Arabic dictionary", () => {
  it("has exactly the English key set", () => {
    expect([...arFlat.keys()].sort()).toEqual([...enFlat.keys()].sort());
  });

  it("keeps every placeholder token", () => {
    for (const [key, value] of enFlat) expect(placeholders(arFlat.get(key) ?? ""), key).toEqual(placeholders(value));
  });

  it("has no empty value where English has text", () => {
    for (const [key, value] of enFlat) if (value !== "") expect(arFlat.get(key), key).not.toBe("");
  });

  it("translates every value except the allowlist", () => {
    for (const [key, value] of enFlat) {
      if (value === "" || SAME_AS_ENGLISH.has(key)) continue;
      expect(arFlat.get(key), key).not.toBe(value);
    }
  });

  it("uses no Latin letters outside placeholders and allowed words", () => {
    for (const [key, value] of arFlat) {
      const words = value.replace(/\{[^}]*\}/g, "").match(/[A-Za-z_]+/g) ?? [];
      expect(words.filter((w) => !LATIN_ALLOWED.has(w)), key).toEqual([]);
    }
  });

  it("uses no tatweel and no diacritics other than shadda", () => {
    for (const [key, value] of arFlat) expect(/[ـً-ِْ]/.test(value), key).toBe(false);
  });
});
