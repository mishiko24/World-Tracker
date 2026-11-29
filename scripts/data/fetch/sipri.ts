// SIPRI Military Expenditure Database: military spending per country, yearly since 1949.
//
// NOT open data. SIPRI allows World Tracker to display it while the site is free (no ads or sponsorship), as long
// as the data is never shared, redistributed or downloadable, and SIPRI's terms are shown with it. So:
//   - the cache goes to data-private/ (gitignored, the repo is public), fetched again in each workflow that needs it
//   - logs show structure and counts only, never values (Actions logs are public)
//   - the site keeps SIPRI figures out of every shareable image and export (see src/data/sipri.ts)
//
// The data is one Excel workbook linked from https://www.sipri.org/databases/milex, one sheet per measure,
// countries as rows (by name, with region headings in between), years as columns.

import ExcelJS from "exceljs";
import { nameMatcher } from "../lib/countries.ts";
import { fetchBytes, fetchText, PRIVATE_CACHE_DIR, writeCache } from "../lib/io.ts";

const PAGE = "https://www.sipri.org/databases/milex";

export async function fetchSipri(): Promise<void> {
  const page = await fetchText(PAGE, "SIPRI milex page");
  const links = [...new Set([...page.matchAll(/href="([^"]+\.xlsx)"/gi)].map((m) => new URL(m[1], PAGE).href))];
  console.log(`  xlsx links on the milex page: ${links.map((l) => l.split("/").pop()).join(", ")}`);
  const workbookUrl = links.find((l) => /Milex-data-\d{4}-\d{4}[^/]*\.xlsx$/i.test(l));
  if (workbookUrl === undefined) {
    throw new Error("SIPRI: no SIPRI-Milex-data-YYYY-YYYY*.xlsx link on the milex page");
  }
  const book = new ExcelJS.Workbook();
  const bytes = await fetchBytes(workbookUrl, "SIPRI workbook");
  await book.xlsx.load(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
  console.log(`  ${workbookUrl.split("/").pop()}: sheets ${book.worksheets.map((w) => `"${w.name}"`).join(", ")}`);

  // Structure dump (no values): the first rows' text cells and where the year columns start.
  const matchName = nameMatcher();
  for (const sheet of book.worksheets) {
    console.log(`  --- "${sheet.name}": ${sheet.rowCount} rows x ${sheet.columnCount} columns`);
    for (let r = 1; r <= Math.min(8, sheet.rowCount); r++) {
      const cells = (sheet.getRow(r).values as unknown[]).slice(1, 6).map((v) => (typeof v === "number" ? "<number>" : String(v ?? "").slice(0, 40)));
      console.log(`    row ${r}: ${cells.join(" | ")}`);
    }
    const headerRow = findHeaderRow(sheet);
    if (headerRow === null) {
      continue;
    }
    const header = sheet.getRow(headerRow).values as unknown[];
    const years = header.filter((v) => typeof v === "number" && v >= 1940 && v <= 2100) as number[];
    console.log(`    header row ${headerRow}: ${header.slice(1, 4).map(String).join(" | ")} … years ${years[0]}–${years.at(-1)}`);
    const unmatched: string[] = [];
    let matched = 0;
    for (let r = headerRow + 1; r <= sheet.rowCount; r++) {
      const name = sheet.getRow(r).getCell(1).text.trim();
      if (name === "") {
        continue;
      }
      if (matchName(name) === null) {
        unmatched.push(name);
      } else {
        matched++;
      }
    }
    console.log(`    names: ${matched} matched, unmatched: ${unmatched.join("; ")}`);
  }
  writeCache("sipri", {}, PRIVATE_CACHE_DIR);
}

// The row whose cells hold many year numbers.
function findHeaderRow(sheet: ExcelJS.Worksheet): number | null {
  for (let r = 1; r <= Math.min(20, sheet.rowCount); r++) {
    const years = (sheet.getRow(r).values as unknown[]).filter((v) => typeof v === "number" && v >= 1940 && v <= 2100);
    if (years.length >= 10) {
      return r;
    }
  }
  return null;
}
