// SIPRI Military Expenditure Database: military spending per country, yearly since 1949.
//
// NOT open data. SIPRI allows World Tracker to display it while the site is free (no ads or sponsorship), as long
// as the data is never shared, redistributed or downloadable, and SIPRI's terms are shown with it. So:
//   - the cache goes to data-private/ (gitignored, the repo is public), fetched again in each workflow that needs it
//   - logs show structure and counts only, never values (Actions logs are public)
//   - the site keeps SIPRI figures out of every shareable image and export (src/data/sipri.ts)
//
// The data is one Excel workbook linked from https://www.sipri.org/databases/milex (SIPRI-Milex-data-1949-2025_v1.2
// in Nov 2026): one sheet per measure, a header row ("Country", "Notes", …, then the years), then countries by name
// with region headings in between. "..." / ". ." = no data, "xxx" = the country didn't exist.

import ExcelJS from "exceljs";
import { nameMatcher } from "../lib/countries.ts";
import { fetchBytes, fetchText, PRIVATE_CACHE_DIR, writeCache } from "../lib/io.ts";

const PAGE = "https://www.sipri.org/databases/milex";
const HISTORY_FROM = 1990; // yearly history kept for charts

export interface SipriEntry {
  usd: [year: number, dollars: number][]; // current US$, oldest first
  gdpShare: [year: number, percent: number][];
  perCapita: [year: number, dollars: number] | null; // newest
  govShare: [year: number, percent: number] | null; // newest; share of general government spending
}

// Names in the sheets that are not countries we show: region headings and states that no longer exist.
const NOT_COUNTRIES = new Set([
  "Africa", "North Africa", "sub-Saharan Africa", "Americas", "Central America and the Caribbean", "North America", "South America",
  "Asia & Oceania", "Oceania", "South Asia", "East Asia", "South East Asia", "Central Asia", "Europe", "Central Europe",
  "Eastern Europe", "Western Europe", "European Union", "Middle East",
  "Czechoslovakia", "German Democratic Republic", "Yugoslavia", "USSR", "Yemen, North",
]);

type Series = Map<string, Map<number, number>>; // country id -> year -> value

export async function fetchSipri(): Promise<void> {
  const page = await fetchText(PAGE, "SIPRI milex page");
  const links = [...new Set([...page.matchAll(/href="([^"]+\.xlsx)"/gi)].map((m) => new URL(m[1], PAGE).href))];
  const workbookUrl = links.find((l) => /Milex-data-\d{4}-\d{4}[^/]*\.xlsx$/i.test(l));
  if (workbookUrl === undefined) {
    throw new Error(`SIPRI: no SIPRI-Milex-data-YYYY-YYYY*.xlsx link on the milex page (xlsx links: ${links.join(", ")})`);
  }
  const book = new ExcelJS.Workbook();
  const bytes = await fetchBytes(workbookUrl, "SIPRI workbook");
  await book.xlsx.load(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
  console.log(`  ${workbookUrl.split("/").pop()}`);

  const usd = readSheet(book, "Current US$", 1e6); // US$ m.
  const gdp = percentSheet(book, "Share of GDP");
  const perCapita = readSheet(book, "Per capita", 1);
  const gov = percentSheet(book, "Share of Govt. spending");

  const byCountry: Record<string, SipriEntry> = {};
  for (const id of new Set([...usd.keys(), ...gdp.keys(), ...perCapita.keys(), ...gov.keys()])) {
    byCountry[id] = {
      usd: history(usd.get(id)),
      gdpShare: history(gdp.get(id)),
      perCapita: newest(perCapita.get(id)),
      govShare: newest(gov.get(id)),
    };
  }
  writeCache("sipri", byCountry, PRIVATE_CACHE_DIR);
}

function history(series: Map<number, number> | undefined): [number, number][] {
  return [...(series ?? new Map<number, number>())].filter(([year]) => year >= HISTORY_FROM).sort((a, b) => a[0] - b[0]);
}

function newest(series: Map<number, number> | undefined): [number, number] | null {
  return [...(series ?? new Map<number, number>())].sort((a, b) => b[0] - a[0])[0] ?? null;
}

// Shares are stored as fractions (0.034) or percents (3.4) depending on the sheet: decided from the median value
// (a few percent either way). Not the largest: wartime shares go above 100% of GDP (Kuwait 1991).
function percentSheet(book: ExcelJS.Workbook, name: string): Series {
  const series = readSheet(book, name, 1);
  const values = [...series.values()].flatMap((years) => [...years.values()]).sort((a, b) => a - b);
  const scale = values[Math.floor(values.length / 2)] < 0.5 ? 100 : 1;
  console.log(`  "${name}": stored as ${scale === 100 ? "fractions" : "percents"}`);
  for (const years of series.values()) {
    for (const [year, v] of years) {
      years.set(year, v * scale);
    }
  }
  return series;
}

function readSheet(book: ExcelJS.Workbook, name: string, unit: number): Series {
  const sheet = book.getWorksheet(name);
  if (sheet === undefined) {
    throw new Error(`SIPRI: no sheet "${name}" (sheets: ${book.worksheets.map((w) => w.name).join(", ")})`);
  }
  const headerRow = findHeaderRow(sheet);
  const yearOfColumn = new Map<number, number>();
  sheet.getRow(headerRow).eachCell((cell, col) => {
    if (typeof cell.value === "number" && cell.value >= 1940 && cell.value <= 2100) {
      yearOfColumn.set(col, cell.value);
    }
  });
  const matchName = nameMatcher();
  const series: Series = new Map();
  const unknown: string[] = [];
  for (let r = headerRow + 1; r <= sheet.rowCount; r++) {
    const row = sheet.getRow(r);
    const label = row.getCell(1).text.trim();
    if (label === "" || NOT_COUNTRIES.has(label)) {
      continue;
    }
    const id = matchName(label);
    if (id === null) {
      unknown.push(label);
      continue;
    }
    const years = new Map<number, number>();
    for (const [col, year] of yearOfColumn) {
      const v = numberOf(row.getCell(col).value);
      if (v !== null) {
        years.set(year, v * unit);
      }
    }
    if (years.size > 0) {
      series.set(id, years);
    }
  }
  if (unknown.length > 0) {
    throw new Error(`SIPRI "${name}": rows that match no country: ${unknown.join("; ")} (add to NAME_OVERRIDES or NOT_COUNTRIES)`);
  }
  const years = [...yearOfColumn.values()];
  console.log(`  "${name}": ${series.size} countries, ${Math.min(...years)}–${Math.max(...years)}`);
  return series;
}

// A number, or a formula's numeric result; "...", ". .", "xxx" and notes are no data.
function numberOf(value: ExcelJS.CellValue): number | null {
  if (typeof value === "number") {
    return value;
  }
  if (value !== null && typeof value === "object" && "result" in value && typeof value.result === "number") {
    return value.result;
  }
  return null;
}

function findHeaderRow(sheet: ExcelJS.Worksheet): number {
  for (let r = 1; r <= Math.min(20, sheet.rowCount); r++) {
    if (sheet.getRow(r).getCell(1).text.trim() === "Country") {
      return r;
    }
  }
  throw new Error(`SIPRI "${sheet.name}": no header row starting with "Country" in the first 20 rows`);
}
