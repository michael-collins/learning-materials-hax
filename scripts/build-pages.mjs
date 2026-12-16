// Build the published site for a static host (GitHub Pages): a read-only
// copy with no editing, the published pages only, and HAX's code included.
//   node scripts/build-pages.mjs <out-dir> [--domain https://user.github.io/repo/] [--hax-build <dir>] [--keep-drafts]
//
// 1. The site is copied without what only editing needs: git, node_modules,
//    the theme's source (its build stays), the PHP and dev-server files and
//    these scripts.
// 2. Drafts come out: every page that is unpublished, or under an
//    unpublished page (archived versions included), leaves site.json and its
//    page folder is deleted, as are folders left from deleted pages. HAX's search index, sitemap and feeds list them
//    too, so their entries go. The system page (content types) stays: the
//    theme reads it. Draft blocks (<oer-draft>, "Draft for review") inside
//    published pages come out of the page files and the search index: the
//    theme hides them from readers, but their words would still be there.
// 3. HAX's code goes in build/: the site's build/ is a link hax serve fills,
//    so the files come from an installed @haxtheweb/haxcms-nodejs (its
//    dist/public/build), the version the theme was made for, not HAX's CDN,
//    which serves whatever HAX releases next. --hax-build points at that
//    folder (the publish workflows download 26.12.0's).
// 4. Each published page gets <slug>/index.html with its title,
//    description, canonical link, citation tags and its own licence link
//    (in place of the site-wide one HAX writes) in real HTML (crawlers
//    that don't run JavaScript, such as Google Scholar, read them); the app
//    still loads and routes to the page. --domain makes the links absolute.
import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, rmSync, lstatSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
// the licence list and deed addresses the theme uses (a file with no imports)
import { ccLicense } from "../custom/src/types/licenses.js";
// the theme's page-level styles (it adds them itself once its code runs)
import { CSS as PAGE_STYLES } from "../custom/src/page-styles.js";

const SITE_DIR = path.resolve(new URL("..", import.meta.url).pathname);
const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : "");
const OUT = path.resolve(args.find((a, i) => !a.startsWith("--") && !["--domain", "--hax-build"].includes(args[i - 1])) || "");
if (!args.find((a, i) => !a.startsWith("--") && !["--domain", "--hax-build"].includes(args[i - 1]))) {
  console.error("usage: node scripts/build-pages.mjs <out-dir> [--domain https://user.github.io/repo/] [--hax-build <dir>] [--keep-drafts]");
  process.exit(1);
}
if (OUT === SITE_DIR || OUT.startsWith(`${SITE_DIR}${path.sep}`)) {
  console.error("the output folder must be outside the site folder");
  process.exit(1);
}
const KEEP_DRAFTS = args.includes("--keep-drafts");
const site = JSON.parse(readFileSync(path.join(SITE_DIR, "site.json"), "utf8"));
const DOMAIN = (opt("--domain") || site.metadata?.site?.domain || "").replace(/\/?$/, "/");
const abs = (rel) => (DOMAIN !== "/" ? new URL(rel, DOMAIN).href : rel);

/* ---------- what's published ---------- */

const all = site.items;
const byId = new Map(all.map((i) => [i.id, i]));
// unpublished itself, or under an unpublished page; the system page stays
const isDraft = (item) => {
  if (item.metadata?.pageType === "oer:system") return false;
  for (let c = item; c; c = byId.get(c.parent)) if (c.metadata?.published === false) return true;
  return false;
};
const drafts = KEEP_DRAFTS ? [] : all.filter(isDraft);
const draftIds = new Set(drafts.map((i) => i.id));
// a published course site shows its course's plan week by week, and plans
// are usually drafts: the plan stays in site.json (marked unpublished, so
// it's nowhere in the navigation, search or feeds, and has no page file)
const refs = (v) => (Array.isArray(v) ? v : v ? [v] : []).map((r) => (typeof r === "string" ? r : r?.page)).filter(Boolean);
const planIds = new Set();
for (const s of all) {
  if (s.metadata?.pageType !== "oer:course-site" || draftIds.has(s.id)) continue;
  const f = s.metadata?.oerFields || {};
  const course = refs(f.course)[0];
  const plan = refs(f.sequence)[0] || all.find((i) => i.metadata?.pageType === "oer:sequence" && !i.metadata?.oerSnapshotOf && refs(i.metadata?.oerFields?.courses).includes(course))?.id;
  if (plan) planIds.add(plan);
}
const items = all.filter((i) => !draftIds.has(i.id) || planIds.has(i.id));

/* ---------- 1. the site, copied ---------- */

// what HAX keeps in the site's folder for its own server, its tools or
// other hosts, none of it for readers: the git and hosting-service ignore
// files, the npm files, the SCORM package description (imsmanifest.xml and
// its schemas, for HAX's export)
const SKIP_TOP = new Set([
  ".git", ".github", "node_modules", "scripts", "dist", "build",
  "config.php", "index.php", "Dockerfile", "netlify.toml", "web-dev-server.haxcms.config.cjs", "create-cli.recipe",
  "AGENTS.md", "README.md", "CNAME", "ghpages.html",
  ".gitignore", ".dddignore", ".npmignore", ".netlifyignore", ".surgeignore", ".vercelignore",
  "package.json", "package-lock.json",
  "imsmanifest.xml", "adlcp_rootv1p2.xsd", "ims_xml.xsd", "imscp_rootv1p1p2.xsd", "imsmd_rootv1p2p1.xsd",
]);
// in theme/, HAX's starter template and the editor's style guide stay home
const SKIP_THEME = new Set(["theme.html", "style-guide.html"]);
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(SITE_DIR, OUT, {
  recursive: true,
  filter: (src) => {
    const rel = path.relative(SITE_DIR, src);
    if (!rel) return true;
    const parts = rel.split(path.sep);
    if (SKIP_TOP.has(parts[0]) && parts.length >= 1) return false;
    if (parts.includes("node_modules") || parts.includes(".DS_Store") || /^\.env/.test(parts.at(-1))) return false;
    // the theme: only its build ships
    if (parts[0] === "custom" && parts.length > 1 && parts[1] !== "build") return false;
    if (parts[0] === "theme" && SKIP_THEME.has(parts[1])) return false;
    return !lstatSync(src).isSymbolicLink();
  },
});

/* ---------- 2. drafts out ---------- */

const draftLocations = new Set(drafts.map((i) => i.location).filter(Boolean));
for (const loc of draftLocations) rmSync(path.join(OUT, path.dirname(loc)), { recursive: true, force: true });
// and the folders HAX leaves behind for deleted pages: unlinked, but anyone
// could open them by address
const pageFolders = new Set(items.map((i) => i.location && path.dirname(i.location)).filter(Boolean));
if (existsSync(path.join(OUT, "pages"))) {
  for (const d of readdirSync(path.join(OUT, "pages"))) {
    if (!pageFolders.has(`pages/${d}`) && statSync(path.join(OUT, "pages", d)).isDirectory()) rmSync(path.join(OUT, "pages", d), { recursive: true, force: true });
  }
}
writeFileSync(path.join(OUT, "site.json"), JSON.stringify({ ...site, items }, null, 2));
const draftSlugs = new Set(drafts.map((i) => i.slug).filter(Boolean));
const draftRefs = [...draftSlugs, ...draftLocations, ...draftIds];
const mentionsDraft = (text) => draftRefs.some((r) => text.includes(r));
// search index: [{ id, title, location, … }]
const lunrFile = path.join(OUT, "lunrSearchIndex.json");
if (existsSync(lunrFile)) {
  const lunr = JSON.parse(readFileSync(lunrFile, "utf8"));
  if (Array.isArray(lunr)) writeFileSync(lunrFile, JSON.stringify(lunr.filter((e) => !draftIds.has(e.id) && !draftLocations.has(e.location) && !draftSlugs.has(e.location))));
}
// sitemap and feeds: drop each <url>/<item>/<entry> that names a draft
const dropEntries = (file, tag) => {
  const f = path.join(OUT, file);
  if (!existsSync(f)) return;
  const xml = readFileSync(f, "utf8");
  writeFileSync(f, xml.replace(new RegExp(`<${tag}\\b[\\s\\S]*?</${tag}>\\s*`, "g"), (m) => (mentionsDraft(m) ? "" : m)));
};
dropEntries("sitemap.xml", "url");
dropEntries("rss.xml", "item");
dropEntries("atom.xml", "entry");
// llms.txt: one line per page
const llms = path.join(OUT, "llms.txt");
if (existsSync(llms)) writeFileSync(llms, readFileSync(llms, "utf8").split("\n").filter((line) => !(line.startsWith("- [") && mentionsDraft(line))).join("\n"));
// HAX writes these with the address it was served from (hax serve's
// localhost): the published address instead, or relative ones
const LOCAL = /https?:\/\/localhost(?::\d+)?\/learning-materials(?:\/|(?=["<\s]))/g;
// or with the site's own address (Settings → Domain) when this copy is
// published somewhere else (oer.dmd.psu.edu)
const SITE_DOMAIN = (site.metadata?.site?.domain || "").replace(/\/?$/, "/");
const OWN = SITE_DOMAIN !== "/" && SITE_DOMAIN !== DOMAIN ? new RegExp(SITE_DOMAIN.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/^https?/, "https?"), "g") : null;
for (const f of ["sitemap.xml", "sitemap-index.xml", "rss.xml", "atom.xml", "llms.txt", "robots.txt"]) {
  const file = path.join(OUT, f);
  if (!existsSync(file)) continue;
  let text = readFileSync(file, "utf8").replace(LOCAL, DOMAIN !== "/" ? DOMAIN : "");
  if (OWN) text = text.replace(OWN, DOMAIN !== "/" ? DOMAIN : "");
  writeFileSync(file, text);
}

// draft blocks: innermost first, so nested ones come out whole
const DRAFT_BLOCK = /<oer-draft\b[^>]*>(?:(?!<oer-draft\b)[\s\S])*?<\/oer-draft>/gi;
const withoutDraftBlocks = (html) => {
  let out = html;
  for (let prev = ""; prev !== out; ) {
    prev = out;
    out = out.replace(DRAFT_BLOCK, "");
  }
  return out;
};
// search text as HAX writes it, near enough: lowercase words, no punctuation
const searchText = (html) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&[a-z#0-9]+;/gi, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}\s-]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
const cleaned = new Map(); // slug → search text without the drafts
for (const item of items) {
  const file = item.location && path.join(OUT, item.location);
  if (!file || !existsSync(file)) continue;
  const html = readFileSync(file, "utf8");
  if (!/<oer-draft\b/i.test(html)) continue;
  const clean = withoutDraftBlocks(html);
  writeFileSync(file, clean);
  cleaned.set(item.slug, searchText(clean));
  // HAX's copies of the page in other formats: cleaned the same way, or
  // left out when that leaves them broken or still holding a draft
  for (const ext of ["json", "md", "xml", "yaml"]) {
    const other = path.join(path.dirname(file), `index.${ext}`);
    if (!existsSync(other)) continue;
    const text = withoutDraftBlocks(readFileSync(other, "utf8"));
    let ok = !/<oer-draft\b|&lt;oer-draft\b/i.test(text);
    if (ok && ext === "json") {
      try {
        JSON.parse(text);
      } catch {
        ok = false;
      }
    }
    if (ok) writeFileSync(other, text);
    else rmSync(other);
  }
}
if (cleaned.size && existsSync(lunrFile)) {
  const lunr = JSON.parse(readFileSync(lunrFile, "utf8"));
  for (const e of lunr) if (cleaned.has(e.location)) e.text = cleaned.get(e.location);
  writeFileSync(lunrFile, JSON.stringify(lunr));
}

/* ---------- 3. HAX's code ---------- */

function haxPublic() {
  const given = opt("--hax-build");
  if (given) return path.resolve(given.replace(/[\\/]build[\\/]?$/, ""));
  const require = createRequire(import.meta.url);
  for (const from of [SITE_DIR, path.join(SITE_DIR, "..")]) {
    try {
      return path.join(path.dirname(require.resolve("@haxtheweb/haxcms-nodejs/package.json", { paths: [from] })), "dist", "public");
    } catch {
      // not installed there
    }
  }
  return "";
}
const HAX_PUBLIC = haxPublic();
if (!HAX_PUBLIC || !existsSync(path.join(HAX_PUBLIC, "build"))) {
  console.error("HAX's build wasn't found: install @haxtheweb/haxcms-nodejs, or pass --hax-build <dist/public/build>");
  process.exit(1);
}
cpSync(path.join(HAX_PUBLIC, "build"), path.join(OUT, "build"), { recursive: true, dereference: true });
for (const f of ["build.js", "build-haxcms.js", "wc-registry.json"]) {
  if (!existsSync(path.join(OUT, f)) && existsSync(path.join(HAX_PUBLIC, f))) cpSync(path.join(HAX_PUBLIC, f), path.join(OUT, f));
}
writeFileSync(path.join(OUT, ".nojekyll"), "");

/* ---------- 4. a page file for every published page ---------- */

const SITE_TITLE = site.title || "";
const SITE_AUTHOR = site.metadata?.author?.name || "";
const sys = all.find((i) => i.metadata?.pageType === "oer:system");
const types = sys?.metadata?.oerContentTypes?.types || [];
const typeOf = (id) => types.find((t) => t.id === id) || { fields: [] };
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const pad = (n) => String(n).padStart(2, "0");
const ymd = (d, sep = "/") => `${d.getFullYear()}${sep}${pad(d.getMonth() + 1)}${sep}${pad(d.getDate())}`;
// a licence's deed address, as the footer links it ("" when it has none:
// All Rights Reserved, a licence in words only)
const deed = (code) => ccLicense(code)?.url || "";

// a page's fields, with its type's defaults (as the footer reads them)
function fieldsOf(item) {
  const values = { ...(item.metadata?.oerFields || {}) };
  for (const f of typeOf(item.metadata?.pageType).fields || []) {
    if ((values[f.name] === undefined || values[f.name] === "") && f.default) values[f.name] = f.default;
  }
  return values;
}

function citeInfo(item) {
  const isSnap = !!item.metadata?.oerSnapshotOf;
  const pageId = item.metadata?.oerSnapshotOf || item.id;
  const page = byId.get(pageId) || item;
  // linked chapters credit their source
  const src = item.metadata?.oerRef?.page ? byId.get(item.metadata.oerRef.page) || item : item;
  const f = fieldsOf(src);
  const authors = (Array.isArray(f.authors) ? f.authors : []).map((a) => (typeof a === "object" ? a.name : a)).filter(Boolean);
  if (!authors.length && f.author) authors.push(String(f.author));
  if (!authors.length && SITE_AUTHOR) authors.push(SITE_AUTHOR);
  const version = item.metadata?.version || "";
  const release = version ? (page.metadata?.oerVersions || []).find((r) => r.version === version) : null;
  const snap = version ? all.find((i) => i.metadata?.oerSnapshotOf === pageId && i.metadata?.version === version) : null;
  const pinned = isSnap || !!snap;
  const fieldDate = f.date ? new Date(f.date) : null;
  const issued =
    release?.date && Number(release.date)
      ? new Date(Number(release.date) * 1000)
      : fieldDate && !Number.isNaN(fieldDate.getTime())
        ? fieldDate
        : new Date((item.metadata?.updated || item.metadata?.created || Date.now() / 1000) * 1000);
  const permalink = abs(`?p=${pageId}${pinned && version ? `&version=${version}` : ""}`);
  return { title: item.metadata?.oerSnapshotTitle || item.title, authors, issued, version, permalink, license: f.license, description: item.description || src.description || "" };
}

function headFor(item) {
  const c = citeInfo(item);
  const updated = item.metadata?.updated ? new Date(item.metadata.updated * 1000) : null;
  const tags = String(item.metadata?.tags || "").split(",").map((t) => t.trim()).filter(Boolean);
  const people = c.authors.length ? c.authors : [SITE_TITLE];
  const meta = [
    ["citation_title", c.title],
    ...people.map((a) => ["citation_author", a]),
    ["citation_publication_date", ymd(c.issued)],
    ...(updated ? [["citation_online_date", ymd(updated)]] : []),
    ["citation_publisher", SITE_TITLE],
    ["citation_public_url", c.permalink],
    ["citation_abstract_html_url", abs(item.slug)],
    ["citation_language", "en"],
    ...(tags.length ? [["citation_keywords", tags.join("; ")]] : []),
    ["DC.title", c.title],
    ...people.map((a) => ["DC.creator", a]),
    ["DC.date", ymd(c.issued, "-")],
    ["DC.publisher", SITE_TITLE],
    ["DC.identifier", c.permalink],
    ["DC.language", "en"],
    ["DC.type", "Text"],
    ...(c.license ? [["DC.rights", deed(c.license) || String(c.license)]] : []),
    ...(c.description ? [["DC.description", c.description]] : []),
  ];
  return [
    ...meta.filter(([, v]) => v).map(([n, v]) => `  <meta name="${esc(n)}" content="${esc(v)}" data-oer-cite />`),
    ...(DOMAIN !== "/" ? [`  <link rel="canonical" href="${esc(abs(item.slug))}" />`] : []),
    ...licenseLink(item),
  ].join("\n");
}

// The page's licence for machines. HAX writes the site's licence setting
// into index.html as <link rel="license">, the same on every page, whatever
// the page says: that one comes out of the template (LICENSE_LINK) and each
// page file links the deed of the licence its footer shows, or has no such
// link when there's no deed (All Rights Reserved, a licence in words only)
// or no licence line (untyped pages). The running site does the same on
// every page change (custom/src/types/page-license.js).
function licenseLink(item) {
  const cc = item?.metadata?.pageType ? ccLicense(citeInfo(item).license) : null;
  return cc?.url ? [`  <link rel="license" href="${esc(cc.url)}" title="${esc(cc.name)}" />`] : [];
}
const LICENSE_LINK = /[ \t]*<link\b(?=[^>]*\srel=["'][^"']*\blicense\b)[^>]*>[ \t]*\r?\n?/gi;

// HAX's index.html sets its <base> from a script, after the browser has
// already fetched the preloaded files relative to the page's own address
// (404s on every deep link): a real <base> first, from the published path
const BASE = DOMAIN !== "/" ? new URL(DOMAIN).pathname.replace(/\/?$/, "/") : "/";
// and the loading screen in the site's light/dark choice from the first
// frame (custom/src/theme-choice.js decides the same, later; on the
// editing server there's no way in before it)
const SCHEME = `<script>try{var c=localStorage.getItem("oer-theme");document.documentElement.dataset.oerScheme=(c?c==="dark":matchMedia("(prefers-color-scheme: dark)").matches||JSON.parse(localStorage.getItem("app-hax-darkMode"))===true)?"dark":"light"}catch(e){}</script>`;
// and the theme's page-level styles, after HAX's loading-screen styles, so
// the loading screen is ours from the first frame too (HAX 26.12 loads
// nothing from theme/, so they come with the theme's code, later)
const withStyles = (html) => html.replace(/(<style id="loadingstyles">[\s\S]*?<\/style>)/, (m) => `${m}\n  <style id="oer-page-styles">${PAGE_STYLES}</style>`);
const withBase = (html) => withStyles(html.replace(/<head>/, `<head>\n  <base href="${esc(BASE)}" />\n  ${SCHEME}`));
const template = withBase(readFileSync(path.join(SITE_DIR, "index.html"), "utf8")).replace(LICENSE_LINK, "");
// the site's address opens its first page (HAX's home): that page's licence
const home = licenseLink(items.find((i) => i.id !== undefined));
writeFileSync(path.join(OUT, "index.html"), home.length ? template.replace(/<\/head>/, `${home.join("\n")}\n</head>`) : template);
let pages = 0;
const written = new Map(); // slug -> item, for the pages given a file
for (const item of items) {
  if (!item.slug || item.metadata?.published === false) continue;
  if (["oer:system", "oer:heading"].includes(item.metadata?.pageType)) continue;
  const c = citeInfo(item);
  // static hosts serve this file at "<slug>/", which HAX's router doesn't
  // match: drop the slash before anything routes
  const unslash = `<script>if(location.pathname.length>1&&location.pathname.endsWith("/"))history.replaceState(null,"",location.pathname.replace(/\\/+$/,"")+location.search+location.hash)</script>`;
  const html = template
    .replace(/(<base [^>]*>)/, `$1\n  ${unslash}`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(`${c.title} | ${SITE_TITLE}`)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(c.description)}$2`)
    .replace(/(<meta name="og:description" property="og:description" content=")[^"]*(")/, `$1${esc(c.description)}$2`)
    .replace(/(<meta name="twitter:description" property="twitter:description" content=")[^"]*(")/, `$1${esc(c.description)}$2`)
    .replace(/<\/head>/, `${headFor(item)}\n</head>`);
  // a page may have sub-pages, whose folders live inside its own
  const dir = path.join(OUT, item.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, "index.html"), html);
  written.set(item.slug, item);
  pages++;
}

// a page's old addresses (metadata.oerFormerSlugs, which
// nu-hax/scripts/tidy-addresses.mjs keeps when it moves pages) send readers
// on to where it is now: static hosts can't answer with a redirect, so each
// gets a small page that does it at once, keeping any #part of the link.
// An old address another page now uses is left to that page.
let redirects = 0;
for (const item of written.values()) {
  for (const from of item.metadata?.oerFormerSlugs || []) {
    if (!from || written.has(from) || from.split("/").includes("..")) continue;
    const href = DOMAIN !== "/" ? abs(item.slug) : `${BASE}${item.slug}`;
    const dir = path.join(OUT, from);
    if (existsSync(path.join(dir, "index.html"))) continue;
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      path.join(dir, "index.html"),
      `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${esc(item.title)} has moved | ${esc(SITE_TITLE)}</title>
  <link rel="canonical" href="${esc(href)}" />
  <meta name="robots" content="noindex" />
  <meta http-equiv="refresh" content="0; url=${esc(href)}" />
  <script>location.replace(${JSON.stringify(href).replace(/</g, "\\u003c")} + location.search + location.hash)</script>
</head>
<body>
  <p>This page has moved to <a href="${esc(href)}">${esc(item.title)}</a>.</p>
</body>
</html>
`,
    );
    redirects++;
  }
}

const size = (dir) => readdirSync(dir).reduce((s, f) => {
  const p = path.join(dir, f);
  const st = lstatSync(p);
  return s + (st.isDirectory() ? size(p) : st.size);
}, 0);
console.log(`built ${OUT}: ${items.length} items (${drafts.length} drafts left out, draft blocks out of ${cleaned.size}), ${pages} page files, ${redirects} old addresses redirected, ${(size(OUT) / 1048576).toFixed(0)} MB${DOMAIN !== "/" ? `, links for ${DOMAIN}` : " (relative links: pass --domain for absolute ones)"}`);
if (!existsSync(path.join(OUT, "404.html"))) console.log("note: no 404.html in the site");
