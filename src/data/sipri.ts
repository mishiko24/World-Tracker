// SIPRI military spending: shown on the site by permission, on three conditions (agreed with SIPRI, Nov 2026):
//   1. only while the site is free (no ads, sponsorship or other revenue): a paid licence comes first
//   2. never redistributed or downloadable: no data export, not in the embed, not in the public repo.
//      SIPRI confirmed (Nov 30): share images, static pages and rankings are fine, if the image says it was made
//      on World Tracker with data from SIPRI (SIPRI_IMAGE_CREDIT, drawn by src/share/sipriCredit.ts)
//   3. SIPRI's credit and terms shown wherever the data appears
// The data itself: scripts/data/fetch/sipri.ts. The embed (src/embed) must never show SIPRI figures.

export const SIPRI_CREDIT = "Information from the Stockholm International Peace Research Institute (SIPRI) Military Expenditure Database";
export const SIPRI_DATABASE_URL = "https://doi.org/10.55163/CQGC9685";
export const SIPRI_TERMS_URL = "https://www.sipri.org/about/terms-and-conditions";

// List-view / map columns (CountrySummary fields) that hold SIPRI figures.
export const SIPRI_COLUMNS: ReadonlySet<string> = new Set(["militarySpendingUsd", "militarySpending", "militaryPerPerson", "militaryGovShare"]);

export function isSipriColumn(columnId: string): boolean {
  return SIPRI_COLUMNS.has(columnId) || columnId === "pillar.military";
}

export const SIPRI_IMAGE_CREDIT = "Military spending: SIPRI Military Expenditure Database. Image made on World Tracker, not by SIPRI.";

// Written into every data file (country files, summary.json, meta.json), as SIPRI asked (Nov 30).
export const SIPRI_DATA_LICENCE =
  "Military spending figures: SIPRI Military Expenditure Database (https://doi.org/10.55163/CQGC9685), used by permission " +
  "for display on World Tracker only. Not for redistribution or download. SIPRI terms: https://www.sipri.org/about/terms-and-conditions. " +
  "Licences of all sources: https://github.com/mishiko24/World-Tracker/blob/main/DATA_LICENCES.md";
