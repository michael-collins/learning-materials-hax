/**
 * A page's licence, as readers see it and as machines read it.
 *
 * - `shownItem` / `shownFields` / `shownLicense`: the page with the values
 *   its footer shows. A linked chapter's come from its source, and a field
 *   the page leaves empty takes its type's default (a Tutorial saved without
 *   a licence is CC BY 4.0). oer-page-footer draws from these, so the footer
 *   and the head can't disagree.
 * - The document head's `<link rel="license">`: HAXcms writes one into
 *   index.html from the site's licence setting, the same on every page, and
 *   index.html is a HAX-managed file (HAX copies its own over it on every
 *   outline save), so it's corrected here instead. On every page change,
 *   and when a page's details are saved, the link points at the deed of the
 *   licence the footer shows, or is removed when there's no deed to point at
 *   (All Rights Reserved, a licence in words only, a page with no licence
 *   line). It follows the page, not the footer element, so it also holds
 *   while editing and on course and book sites, where no footer is drawn.
 *
 * scripts/build-pages.mjs does the same in the published page files, for
 * crawlers that don't run JavaScript.
 */
import { store, autorun } from "@haxtheweb/haxcms-elements/lib/core/HAXCMSLitElementTheme.js";
import { typeById, SYSTEM_TYPE } from "./content-types.js";
import { ccLicense } from "./licenses.js";

/** The stored page for the active item; a linked chapter carries its source's fields. */
export function shownItem(active, items = []) {
  const fresh = active && items.find((i) => i.id === active.id);
  const ref = fresh?.metadata?.oerRef?.page && items.find((i) => i.id === fresh.metadata.oerRef.page);
  return ref ? { ...fresh, metadata: { ...fresh.metadata, oerFields: ref.metadata?.oerFields || {} } } : fresh || active;
}

/** The page's field values, with its type's defaults for the ones left empty. */
export function shownFields(item, items) {
  const values = { ...(item?.metadata?.oerFields || {}) };
  for (const f of typeById(item?.metadata?.pageType, items)?.fields || []) {
    if ((values[f.name] === undefined || values[f.name] === "") && f.default) values[f.name] = f.default;
  }
  return values;
}

/** The licence in the page's footer line: "" where the footer has no such line (untyped pages, the system page). */
export function shownLicense(item, items) {
  const type = item?.metadata?.pageType;
  if (!type || type === SYSTEM_TYPE) return "";
  return String(shownFields(item, items).license || "");
}

/** Point the head's licence link at this licence's deed, or take the link out when it has none. */
export function writeLicenseLink(license, doc = globalThis.document) {
  const cc = ccLicense(license);
  const links = [...doc.head.querySelectorAll('link[rel~="license"]')];
  if (!cc?.url) return links.forEach((l) => l.remove());
  const link = links.shift() || doc.head.appendChild(Object.assign(doc.createElement("link"), { rel: "license" }));
  links.forEach((l) => l.remove());
  if (link.getAttribute("href") !== cc.url) link.setAttribute("href", cc.url);
  if (link.title !== cc.name) link.title = cc.name;
}

let installed = false;

/** Called by custom-oer-docs-theme when it connects; under a stock theme HAX's link stays. */
export function installLicenseLink() {
  if (installed) return;
  installed = true;
  autorun(() => {
    const active = store.activeItem;
    const items = store.manifest?.items;
    // still loading: nothing is known about the page yet, so the link stays as served
    if (!active || !items?.length) return;
    writeLicenseLink(shownLicense(shownItem(active, items), items));
  });
}
