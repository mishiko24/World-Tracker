// Checks the static pages in dist/ (run after `npm run build && npm run build:site`):
// every internal link on every page points at something that exists, every page has a title, description,
// canonical URL and an absolute link-preview image that exists, and the sitemap lists every page.
// Then, in a browser against a server that behaves like GitHub Pages (site under /World-Tracker/, 404.html for
// missing addresses): guessed addresses forward to the right page.
// Run: node tests/site.mjs

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, relative } from "node:path";
import { chromium } from "playwright";

const DIST = "dist";
const SITE_URL = "https://mishiko24.github.io/World-Tracker/";

let failures = 0;
function fail(message) {
  if (failures < 30) console.log(`FAIL  ${message}`);
  failures++;
}

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return ["assets", "data", "cards"].includes(name) ? [] : htmlFiles(path);
    return name.endsWith(".html") ? [path] : [];
  });
}

// A link target exists if it is a file, or a folder with index.html.
function exists(path) {
  return existsSync(path) && (statSync(path).isFile() || existsSync(join(path, "index.html")));
}

const pages = htmlFiles(DIST).filter((p) => !p.endsWith("share-card.html"));
const staticPages = pages.filter((p) => readFileSync(p, "utf8").includes('class="site-header"'));
let links = 0;
for (const file of staticPages) {
  const html = readFileSync(file, "utf8");
  const where = relative(DIST, file);
  for (const tag of ["<title>", 'name="description"', 'rel="canonical"', 'property="og:image"']) {
    if (!html.includes(tag)) fail(`${where}: missing ${tag}`);
  }
  const image = html.match(/property="og:image" content="([^"]+)"/)?.[1];
  if (image !== undefined && !(image.startsWith(SITE_URL) && exists(join(DIST, image.slice(SITE_URL.length))))) {
    fail(`${where}: link-preview image ${image} missing`);
  }
  for (const [, src] of html.matchAll(/<img[^>]* src="([^"]+)"/g)) {
    if (!exists(join(dirname(file), src))) fail(`${where}: missing image ${src}`);
  }
  for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
    if (/^(https?:|data:|mailto:)/.test(href)) continue;
    links++;
    const target = join(dirname(file), href.replace(/[?#].*$/, ""));
    if (!exists(target)) fail(`${where}: broken link ${href}`);
  }
}

for (const file of ["index.html", "about.html"]) {
  const image = readFileSync(join(DIST, file), "utf8").match(/property="og:image" content="([^"]+)"/)?.[1];
  if (image === undefined || !exists(join(DIST, image.slice(SITE_URL.length)))) fail(`${file}: link-preview image missing (${image})`);
}

// Comparison pages: paired rows like the app (bars, values, gap from the winner's side), poster for card pairs.
const chinaUs = readFileSync(join(DIST, "compare/china-vs-united-states/index.html"), "utf8");
if (!chinaUs.includes('class="hero-card"')) fail("compare/china-vs-united-states: no share card shown");
if ((chinaUs.match(/class="pair"/g) ?? []).length < 15) fail("compare/china-vs-united-states: too few paired rows");
if (!chinaUs.includes('class="pair-value win"') || !chinaUs.includes('class="pair-gap"')) fail("compare/china-vs-united-states: no winner pill or gap");

// World maps: one per ranking, with its image, except SIPRI's (no images of SIPRI figures, src/data/sipri.ts).
const maps = readdirSync(join(DIST, "map"));
const rankings = readdirSync(join(DIST, "rank"));
const sipriRankings = rankings.filter((slug) => readFileSync(join(DIST, "rank", slug, "index.html"), "utf8").includes('class="note sipri"'));
if (sipriRankings.length < 4) fail(`only ${sipriRankings.length} SIPRI rankings carry the credit: ${sipriRankings.join(", ")}`);
if (maps.some((slug) => sipriRankings.includes(slug)) || readdirSync(join(DIST, "cards")).some((f) => sipriRankings.some((slug) => f === `map-${slug}.jpg`)))
  fail("a SIPRI ranking has a map page or map image");
if (maps.length !== rankings.length - sipriRankings.length) fail(`${maps.length} map pages for ${rankings.length - sipriRankings.length} non-SIPRI rankings`);
for (const slug of sipriRankings) {
  if (readFileSync(join(DIST, "rank", slug, "index.html"), "utf8").includes(`map/${slug}/`)) fail(`rank/${slug}: links to a map page`);
}
const wheatMap = readFileSync(join(DIST, "map/wheat-production/index.html"), "utf8");
if (!wheatMap.includes('class="hero-card"') || !wheatMap.includes("cards/map-wheat-production.jpg")) fail("map/wheat-production: no map image");

// Country pages: world rankings and then-and-now sections.
const usPage = readFileSync(join(DIST, "country/united-states/index.html"), "utf8");
if (!usPage.includes("<h2>World rankings</h2>") || !usPage.includes("<h2>Then and now</h2>")) fail("country/united-states: rankings or then-and-now missing");
if (!/<h2>Military<\/h2>.*Active personnel.*sipri\.org\/about\/terms-and-conditions.*<\/section>/s.test(usPage)) fail("country/united-states: military section or its SIPRI credit missing");
if (!/<h2>Military<\/h2>.*class="note sipri"/s.test(chinaUs)) fail("compare/china-vs-united-states: SIPRI credit missing under Military");
if (!existsSync(join(DIST, "rank/military-spending-usd/index.html"))) fail("no military spending ranking page");
// The US is #1 in military spending: its rankings (same as the "World rankings" share card) must still skip SIPRI's.
if (/<h2>World rankings<\/h2>(?:(?!<\/section>).)*rank\/military-/s.test(usPage)) fail("country/united-states: SIPRI figures in the world rankings");
if (!/<h2>Trade<\/h2>.*Top exports/s.test(usPage)) fail("country/united-states: trade section missing");
if (!existsSync(join(DIST, "map/exports/index.html"))) fail("no exports map page");

const sitemap = readFileSync(join(DIST, "sitemap.xml"), "utf8");
const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
for (const url of listed) {
  if (!url.startsWith(SITE_URL) || !exists(join(DIST, url.slice(SITE_URL.length)))) fail(`sitemap: ${url} doesn't exist`);
}
const countryPages = readdirSync(join(DIST, "country")).length;
const comparePages = readdirSync(join(DIST, "compare")).length;
if (listed.length < countryPages + comparePages) fail(`sitemap lists ${listed.length} URLs, fewer than the pages`);

console.log(`${staticPages.length} static pages, ${links} internal links, ${listed.length} sitemap URLs`);

// ---------- 404 forwarding ----------
const BASE = new URL(SITE_URL).pathname;
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json" };
const server = createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let file = url.startsWith(BASE) ? join(DIST, url.slice(BASE.length)) : null;
  if (file !== null && existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  const found = file !== null && existsSync(file);
  res.writeHead(found ? 200 : 404, { "content-type": TYPES[found ? extname(file) : ".html"] ?? "application/octet-stream" });
  res.end(readFileSync(found ? file : join(DIST, "404.html")));
}).listen(4191);
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome" });
const page = await browser.newPage();
await page.route("https://static.cloudflareinsights.com/**", (route) => route.abort()); // test runs aren't visits
const guesses = [
  ["compare/usa-vs-russia/", "compare/russia-vs-united-states/"],
  ["compare/united-states-vs-russia", "compare/russia-vs-united-states/"],
  ["compare/geo-vs-arm/", "compare/armenia-vs-georgia/"],
  ["compare/uk-vs-france", "compare/france-vs-united-kingdom/"],
  ["compare/tuvalu-vs-iceland/", "?c=TUV&vs=ISL"], // no page for this pair: open it on the map
  ["country/usa/", "country/united-states/"],
  ["georgia", "country/georgia/"],
  ["country/Côte d'Ivoire/", "country/cote-d-ivoire/"],
];
for (const [guess, expected] of guesses) {
  await page.goto(`http://localhost:4191${BASE}${guess}`);
  await page.waitForLoadState("load");
  const landed = decodeURIComponent(page.url()).replace(`http://localhost:4191${BASE}`, "");
  if (landed !== expected) fail(`404 forwarding: ${guess} -> ${landed}, expected ${expected}`);
}
await page.goto(`http://localhost:4191${BASE}no-such-thing/`);
if (!(await page.textContent("h1")).includes("not found")) fail("unknown address doesn't show the not-found page");
await browser.close();
server.close();
console.log(`${guesses.length} guessed addresses checked`);
console.log(failures === 0 ? "ALL PASS" : `${failures} FAILED`);
process.exit(failures === 0 ? 0 : 1);
