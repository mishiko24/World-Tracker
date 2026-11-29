// SIPRI military spending: shown on the site by permission, on three conditions (agreed with SIPRI, Nov 2026):
//   1. only while the site is free (no ads, sponsorship or other revenue): a paid licence comes first
//   2. never shared, redistributed or downloadable: not in shareable images, exports or the public repo
//   3. SIPRI's credit and terms shown wherever the data appears
// Everything that makes an image or export checks this file. The data itself: scripts/data/fetch/sipri.ts.

import { PILLAR_ORDER } from "./countryData";

export const SIPRI_CREDIT = "Information from the Stockholm International Peace Research Institute (SIPRI) Military Expenditure Database";
export const SIPRI_DATABASE_URL = "https://doi.org/10.55163/CQGC9685";
export const SIPRI_TERMS_URL = "https://www.sipri.org/about/terms-and-conditions";

// List-view / map columns (CountrySummary fields) that hold SIPRI figures.
export const SIPRI_COLUMNS: ReadonlySet<string> = new Set(["militarySpendingUsd", "militarySpending", "militaryPerPerson", "militaryGovShare"]);

export function isSipriColumn(columnId: string): boolean {
  return SIPRI_COLUMNS.has(columnId) || columnId === "pillar.military";
}

// Power Level pillars shown on share images: the military pillar's score is made from SIPRI figures.
export const SHAREABLE_PILLARS = PILLAR_ORDER.filter((p) => p !== "military");
