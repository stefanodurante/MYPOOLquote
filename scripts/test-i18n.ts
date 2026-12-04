import assert from "node:assert/strict";
import { DEFAULT_LOCALE, isLocale, t } from "../lib/i18n";

for (const locale of ["it", "es", "en"] as const) {
  assert.equal(isLocale(locale), true);
  assert.notEqual(t(locale, "appName"), "appName");
  assert.notEqual(t(locale, "loginTitle"), "loginTitle");
}

assert.equal(isLocale("fr"), false);
assert.equal(t(DEFAULT_LOCALE, "missing-key"), "missing-key");
console.log("Localization tests passed for it, es and en.");
