// No React here: the root layout (server) inlines this script in <head>, before anything renders.
/** sessionStorage flag set by the language switch: "rtl" (to Arabic) or "ltr" (to English). */
export const LANG_FX_KEY = "ah-lang-fx";

/**
 * Cross-document view transitions are opted in for every navigation (globals.css), but only the language
 * switch may animate. Old page (`pageswap`): no flag → skip. New page (`pagereveal`): consume the flag and
 * tag the transition `lang-rtl` / `lang-ltr`, or skip it.
 */
export const LANG_FX_SCRIPT = `(function(){var k="${LANG_FX_KEY}";function f(){try{return sessionStorage.getItem(k)}catch(e){return null}}addEventListener("pageswap",function(e){if(e.viewTransition&&!f())e.viewTransition.skipTransition()});addEventListener("pagereveal",function(e){var v=f();try{sessionStorage.removeItem(k)}catch(x){}var t=e.viewTransition;if(!t)return;if(v==="rtl"||v==="ltr")t.types.add("lang-"+v);else t.skipTransition()})})()`;
