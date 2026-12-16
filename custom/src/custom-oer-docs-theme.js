/**
 * Copyright 2026 Michael Collins
 * @license Apache-2.0, see License.md for full text.
 *
 * `custom-oer-docs-theme`
 * A shadcn-style docs layout for HAXcms, modelled on the learning-materials
 * Nuxt site (layouts/docs.vue): sticky collapsible sidebar with the site
 * outline, sticky blurred top bar with breadcrumbs, a ⌘K search button,
 * sun/moon dark-mode toggle, and prev/next pager.
 *
 * Colours come from ./tokens/shadcn-tokens.js; ./tokens/ddd-bridge.js points
 * HAX's DDD tokens at them so stock blocks and the editor follow along.
 * @element custom-oer-docs-theme
 */
import {
  HAXCMSLitElementTheme,
  css,
  html,
  store,
  autorun,
  toJS,
} from "@haxtheweb/haxcms-elements/lib/core/HAXCMSLitElementTheme.js";
import "./outline/oer-site-nav.js";
import "./ui/oer-breadcrumb.js";
import "@haxtheweb/haxcms-elements/lib/ui-components/active-item/site-active-title.js";
import "@haxtheweb/haxcms-elements/lib/ui-components/layout/site-modal.js";
import { shadcnTokens } from "./tokens/shadcn-tokens.js";
import { themeChoice, rememberTheme } from "./theme-choice.js";
import { newPage } from "./ui/oer-new-page.js";
import { deletePage } from "./ui/oer-delete-page.js";
import { typeListedOn } from "./types/type-homes.js";
import { isMicrosite, siteData } from "./types/course-site.js";
import { siteStyleVars, loadSiteFonts } from "./types/course-site-style.js";
import "./blocks/oer-course-site.js";
import { adoptContentSheet } from "./blocks/course-site/cs-content.js";
import "./blocks/oer-book-site.js";
import { BOOK_SITE_TYPE } from "./types/book-site.js";
import { dddBridge } from "./tokens/ddd-bridge.js";
import { registerShadowStyles } from "./editor/shadow-styles.js";
import { LUCIDE_ICONS } from "./editor/lucide-icons.generated.js";
import "./editor/oer-command-search.js";
import {
  stockUI,
  editPage,
  toggleLock,
  logout,
  openSiteSettings,
  MOD,
} from "./editor/stock.js";
import "./editor/oer-edit-bar.js";
import { pendingEdit, copyTime } from "./editor/recovery.js";
import { siteStyle } from "./ui/oer-site-style.js";
import { outlineBuilder } from "./outline/oer-outline-builder.js";
import { pagesBrowser } from "./outline/oer-pages-browser.js";
import { typeEditor } from "./types/oer-type-editor.js";
import { pageDetails } from "./types/oer-page-details.js";
import { isSystemItem, contentTypes, isHeading } from "./types/content-types.js";
import { flatten } from "./outline/outline-model.js";
import "./types/oer-page-header.js";
import "./types/oer-page-footer.js";
import { installLicenseLink } from "./types/page-license.js";
import { isEmbedded, startEmbedReporting } from "./embed/embed-mode.js";
import { embedDialog } from "./embed/oer-embed-dialog.js";
import { isSnapshot, versionsOf } from "./versions/versioning.js";
import { versionsDialog } from "./versions/oer-versions-dialog.js";
import { themeSkin } from "./theme-skin.js";
import { learningSkin, installLearningBlocks } from "./learning-skin.js";
import { timestampSkin, installTimestamps } from "./blocks/oer-timestamps.js";
import { welcome, installWelcome, cmsAbout, openCmsAbout } from "./ui/oer-welcome.js";
import { installEditorChrome } from "./editor/index.js";
import { announce } from "./editor/announce.js";
import { installLayoutBreakpoints } from "./layout-breakpoints.js";
import { installFootnotes } from "./ui/footnotes.js";
import { followPermalink } from "./ui/permalinks.js";
import { openViewerFromUrl } from "./ui/oer-outline-viewer.js";
import { loadReaderSettings, saveReaderSettings, readerVars, readerPaletteCss } from "./ui/oer-reader.js";
import { unsafeCSS } from "./lit.js";
import { HAX_GUESSED_ICON } from "./types/page-icon.js";
import { syncRubricRefs } from "./rubrics/rubric-usage.js";
import { canvasImport } from "./lms/oer-canvas-import.js";
import { linkCheck } from "./links/oer-link-check.js";

// skins for shared site elements (menu, breadcrumb, collapse) apply only
// while this theme is active: the bundle also loads under stock themes
let themeSkinRegistered = false;

const MOBILE_QUERY = "(max-width: 767px)";

// the page's details HAX writes back to the page with its content, from
// the page-break it puts first (docs/editor-spikes/lifecycle.md change 6)
const PAGE_DETAILS = ["title", "description", "slug", "tags", "icon", "image", "page-type", "related-items", "accent-color", "hide-in-menu", "locked", "published", "override-pathauto", "link-url", "link-target"];

// the page's details in the page-break HAX puts first in its copy of a
// page, by attribute; or null
function detailsIn(html) {
  const tag = /<page-break\b[^>]*>/i.exec(html || "")?.[0];
  if (!tag) return null;
  const t = globalThis.document.createElement("template");
  t.innerHTML = `${tag}</page-break>`;
  const pb = t.content.firstElementChild;
  return Object.fromEntries(PAGE_DETAILS.map((name) => [name, pb.getAttribute(name)]));
}

// a page-break's opening tag with an attribute set (null takes it out), the
// rest as HAX wrote it: HAXcms reads its booleans from the text, and a bare
// `published` counts where `published=""` (an element's outerHTML) doesn't
function withAttribute(tag, name, value) {
  const rest = tag.replace(new RegExp(`\\s${name}(?:="[^"]*")?(?=[\\s/>])`, "i"), "");
  if (value === null) return rest;
  const text = String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  return rest.replace(/<page-break\b/i, `<page-break ${name}="${text}"`);
}

function lucide(name) {
  return html`<span
    class="lucide"
    aria-hidden="true"
    style="--src:url(&quot;${LUCIDE_ICONS[name]}&quot;)"
  ></span>`;
}

// Lucide icons (ISC), inlined so the theme has no icon-font dependency
// how this site looks and how to build for it (nu-hax docs/design-system.md)
const DESIGN_SYSTEM_URL = "https://github.com/michael-collins/nu-hax/blob/main/docs/design-system.md";

const icon = {
  plus: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>`,
  share: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`,
  info: html`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></svg>`,
  mapIcon: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z" /><path d="M15 5.764v15" /><path d="M9 3.236v15" /></svg>`,
  palette: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/></svg>`,
  panelLeft: html`<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/></svg>`,
  search: html`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
  sun: html`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-2.93 1.41-1.41m11.32-11.32 1.41-1.41M2 12h2m16 0h2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41"/></svg>`,
  moon: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
  bookOpen: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg>`,
  // editor/admin controls reuse the generated Lucide set
  undo: lucide("icons:undo"),
  redo: lucide("icons:redo"),
  save: lucide("icons:save"),
  chevronDown: lucide("icons:expand-more"),
  pencil: lucide("icons:create"),
  lock: lucide("icons:lock"),
  user: lucide("social:person"),
  layoutDashboard: lucide("hax:home-edit"),
  logOut: lucide("icons:exit-to-app"),
  history: lucide("icons:history"),
  eye: lucide("icons:visibility"),
  eyeOff: lucide("icons:visibility-off"),
  lockOpen: lucide("icons:lock-open"),
  trash: lucide("icons:delete"),
  book: lucide("lrn:book"),
  siteMap: lucide("hax:site-map"),
  settings: lucide("icons:settings"),
  types: lucide("hax:templates"),
  upload: lucide("oer:upload"),
  link: lucide("icons:link"),
  files: lucide("oer:files"),
  details: lucide("image:tune"),
  code: lucide("icons:code"),
  chevronLeft: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>`,
  chevronRight: html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`,
};

class CustomOerDocsTheme extends HAXCMSLitElementTheme {
  static get tag() {
    return "custom-oer-docs-theme";
  }

  static get properties() {
    return {
      ...super.properties,
      collapsed: { type: Boolean, reflect: true },
      mobileOpen: { type: Boolean, reflect: true, attribute: "mobile-open" },
      dark: { type: Boolean, reflect: true },
      siteTitle: { type: String },
      _prev: { state: true },
      _next: { state: true },
      _loggedIn: { state: true },
      _bookChapters: { state: true },
      _listing: { state: true },
      _courseSite: { state: true },
      _bookSite: { state: true }, // a book site (blocks/oer-book-site.js), full page while reading
      _stylePreview: { state: true }, // the Style panel's unsaved choice
      _chaptersOpen: { state: true },
      _userName: { state: true },
      _activeTitle: { state: true },
      _locked: { state: true },
      _published: { state: true },
      _pageMenuOpen: { state: true },
      _banner: { state: true },
      _canEmbed: { state: true },
      _sidebarTab: { state: true },
      _userMenuOpen: { state: true },
      _book: { state: true },
      _bookFilter: { state: true },
      // Reader mode (ui/oer-reader.js): a quieter layout for reading a book
      reader: { type: Boolean, reflect: true },
      readerColour: { type: String, reflect: true, attribute: "reader-colour" },
      _readerSettings: { state: true },
      _readerPos: { state: true },
      embed: { type: Boolean, reflect: true },
      hideHeader: { type: Boolean, reflect: true, attribute: "hide-header" },
      hideTitle: { type: Boolean, reflect: true, attribute: "hide-title" },
      _siteDescription: { state: true },
    };
  }

  constructor() {
    super();
    this.HAXCMSThemeSettings.autoScroll = true;
    this.collapsed = false;
    this.mobileOpen = false;
    this.dark = false;
    this.siteTitle = "";
    this.__mq = globalThis.matchMedia(MOBILE_QUERY);
    this.__keyHandler = this._onKeydown.bind(this);
    this._loggedIn = false;
    this._bookChapters = null;
    this._listing = null;
    this._courseSite = null;
    this._bookSite = null;
    this._stylePreview = null;
    this._chaptersOpen = false;
    this._pageMenuOpen = false;
    this.reader = false;
    this.readerColour = "";
    this._readerSettings = loadReaderSettings();
    this._readerPos = null;
    // reading a book in Reader mode lasts the visit: following a link out of
    // the book shows the site as usual, and coming back resumes it
    try {
      this.__readerBook = globalThis.sessionStorage.getItem("oer-reader-book") || "";
    } catch {
      this.__readerBook = "";
    }
    this.__onReader = () => this._enterReader();
    // the Style panel's unsaved choice, for the course site it's for
    this.__onStylePreview = (e) => (this._stylePreview = e.detail?.siteId ? e.detail : null);
    // unsaved edits a reload left behind, said in the top bar (editor/recovery.js)
    this.__onPendingEdit = () => this.requestUpdate();
    this.__onEditSource = (e) => this._editSource(e.detail || {}, e.composedPath()[0]);
    // HAX's page save writes the page-break's icon to the page; in the
    // editor that's HAX's guess from the page type, never a chosen icon
    // (types/page-icon.js). Runs first: a capture listener on the target
    this.__beforeSave = (e) => {
      const pb = this.querySelector("page-break");
      if (pb?.icon === HAX_GUESSED_ICON) pb.icon = null;
      // HAX writes the page's order into the saved page-break from its store,
      // where each parent's children are numbered 0, 1, 2… in the browser
      // only, so a page save moved the page among its siblings. For this
      // save, the page-break HAX serializes gets site.json's own order
      // (outline-order.js), unless the page moved to another parent
      const id0 = toJS(store.activeId);
      const stored = this.__storedOrders?.get(id0);
      const parentNow = e?.detail?.parent ?? null;
      const order = stored && (parentNow || null) === (stored.parent || null) ? stored.order : null;
      // And the page's details saved in Page details while it was edited:
      // HAX's page-break still has them as editing began, and would write
      // those back (its imports were held meanwhile: editor/import-hold.js).
      // Those that changed since come from HAX's copy of the page now.
      const began = this.__detailsAtEntry;
      const now = detailsIn(toJS(store.activeItemContent));
      const fresh = began && now ? PAGE_DETAILS.filter((name) => now[name] !== began[name]) : [];
      const body = globalThis.HaxStore?.requestAvailability?.()?.activeHaxBody;
      if (body && (order !== null || fresh.length) && !body.__pageBreakWrapped) {
        const serialize = body.haxToContent;
        const restore = () => {
          body.haxToContent = serialize;
          body.__pageBreakWrapped = false;
        };
        body.__pageBreakWrapped = true;
        body.haxToContent = async function (...args) {
          restore();
          const out = await serialize.apply(this, args);
          return String(out).replace(/<page-break\b[^>]*>/i, (tag) => {
            let made = order === null ? tag : withAttribute(tag, "order", order);
            for (const name of fresh) made = withAttribute(made, name, now[name]);
            return made;
          });
        };
        setTimeout(() => body.__pageBreakWrapped && restore(), 10000);
      }
      // the rubrics the page shows, recorded so a rubric knows where it's
      // used (rubrics/rubric-usage.js)
      const id = toJS(store.activeId);
      const refs = [
        ...new Set(
          [...this.querySelectorAll("oer-rubric")]
            .map((e) => [e.getAttribute("rubric-id"), e.getAttribute("version")])
            .filter(([ref]) => ref)
            .map(([ref, version]) => (version ? `${ref}@${version}` : ref)),
        ),
      ];
      if (id) syncRubricRefs(id, refs);
    };
    // ?embed=1: chrome-less page for LMS iframes; decided once, so following
    // links inside the frame stays embedded
    const params = new URLSearchParams(globalThis.location.search);
    this.embed = isEmbedded();
    this.hideHeader = this.embed && params.get("hideHeader") === "true";
    this.hideTitle = this.embed && params.get("hideTitle") === "true";
    try {
      this._sidebarTab = globalThis.localStorage.getItem("oer-sidebar-tab") === "site" ? "site" : "nav";
    } catch {
      this._sidebarTab = "nav";
    }
    this.__outsideMenu = (e) => {
      const path = e.composedPath();
      if (this._userMenuOpen && !path.includes(this.shadowRoot.querySelector(".user-wrap"))) {
        this._userMenuOpen = false;
      }
      if (this._pageMenuOpen && !path.includes(this.shadowRoot.querySelector(".menu-wrap"))) {
        this._pageMenuOpen = false;
      }
    };
    this.__disposer.push(
      autorun(() => {
        const loggedIn = toJS(store.isLoggedIn);
        const user = toJS(store.userData);
        const item = toJS(store.activeItem);
        const manifest = toJS(store.manifest);
        Promise.resolve().then(() => {
          this._siteDescription = manifest?.description || "";
          this._publishedUrl = manifest?.metadata?.site?.domain || "";
          this._activeSlug = item?.metadata?.published === false ? "" : item?.slug || "";
          this._loggedIn = !!loggedIn;
          this._userName = user?.userName || "";
          this._activeTitle = item?.title || "";
          this._locked = !!item?.metadata?.locked;
          this._published = item?.metadata?.published !== false;
          // a linked chapter shows its source's fields (as oer-page-header does)
          const refId = item?.metadata?.oerRef?.page;
          const source = refId ? (manifest?.items || []).find((i) => i.id === refId) : null;
          const fields = (source || item)?.metadata?.oerFields || {};
          this._banner = fields.image ? { src: fields.image, alt: fields.imageAlt || "" } : null;
          // a course site shows as a microsite; a course page links to its site
          this._courseSite = isMicrosite(item) ? (manifest?.items || []).find((i) => i.id === item.id) || item : null;
          this._bookSite = item?.metadata?.pageType === BOOK_SITE_TYPE ? (manifest?.items || []).find((i) => i.id === item.id) || item : null;
          // a page that lists a type (Lessons, Exercises…): its New button
          const listed = typeListedOn(item);
          const listedType = listed && (contentTypes(manifest?.items || []).types || []).find((t) => t.id === listed);
          this._listing = listedType && item ? { id: item.id, type: listedType.id, label: listedType.label } : null;
          // a book: its chapters' count, for the authors' Chapters panel
          if (item?.metadata?.pageType === "oer:book") {
            const kids = new Map();
            for (const i of manifest?.items || []) if (!i.metadata?.hideInMenu) kids.set(i.parent || null, [...(kids.get(i.parent || null) || []), i]);
            const under = [];
            const walk = (id) => (kids.get(id) || []).forEach((c) => (under.push(c), walk(c.id)));
            walk(item.id);
            if (this._bookChapters?.id !== item.id) this._chaptersOpen = false;
            this._bookChapters = { id: item.id, total: under.length, drafts: under.filter((c) => c.metadata?.published === false).length };
          } else this._bookChapters = null;
          this._embedItem = item;
          this._canEmbed = !!item && !isEmbedded() && fields.allowEmbed !== false && item.metadata?.published !== false;
        });
      }),
    );
    // the HAX editor bar is appended to <body> after login: a 64px in-flow
    // spacer whose visible bar is position:fixed. Track its height so the
    // sticky sidebar/top bar stick below it and the sidebar still fits
    this.__editorBarObserver = new ResizeObserver(() => this._measureEditorBar());
    this.__bodyObserver = new MutationObserver(() => this._watchEditorBar());
    // the reader's own light/dark choice wins over HAX's dark-on-dark-systems
    // (theme-choice.js); later switches, from here or HAX's menu, are kept
    const chosen = themeChoice();
    if (chosen !== null && !!store.darkMode !== chosen) store.darkMode = chosen;
    let firstDark = true;
    this.__disposer.push(
      autorun(() => {
        const dark = toJS(store.darkMode);
        if (!firstDark) rememberTheme(!!dark);
        firstDark = false;
        Promise.resolve().then(() => {
          this.dark = !!dark;
        });
      }),
    );
    this.__disposer.push(
      autorun(() => {
        const title = toJS(store.siteTitle);
        Promise.resolve().then(() => {
          this.siteTitle = title || "";
        });
      }),
    );
    // permanent links (?p=<page id>): go to wherever the page lives now
    this.__disposer.push(
      autorun(() => {
        const items = toJS(store.manifest?.items) || [];
        if (items.length && new URLSearchParams(globalThis.location.search).has("p")) Promise.resolve().then(() => followPermalink(items));
      }),
    );
    // a linked outline viewer (?view=<page>&item=<entry>): open it once
    this.__disposer.push(
      autorun(() => {
        const items = toJS(store.manifest?.items) || [];
        if (this.__viewerOpened || !items.length || !new URLSearchParams(globalThis.location.search).has("view")) return;
        this.__viewerOpened = true;
        Promise.resolve().then(() => openViewerFromUrl(items));
      }),
    );
    // HAX's site builder can miss loading an unpublished page opened
    // directly by its address (the page resolves only once sign-in is
    // known, after the builder's load check ran). If the active page's
    // content hasn't arrived shortly after the route settles, load it.
    this.__disposer.push(
      autorun(() => {
        const active = toJS(store.activeId);
        const loggedIn = !!store.isLoggedIn;
        if (!active) return;
        clearTimeout(this.__contentCheck);
        this.__contentCheck = setTimeout(() => {
          const sb = globalThis.document.querySelector("haxcms-site-builder");
          if (!sb || sb.loading || !sb.activeItemLocation || sb.__pageContentOwner === active) return;
          if (store.activeId === active) sb.loadPageData?.();
        }, loggedIn ? 1200 : 2000);
      }),
    );
    // scroll on navigation. On desktop the page scrolls inside <main>, which
    // HAX's router doesn't know about, so a new page kept the last one's
    // scroll. Following a link starts the new page at the top (or at its
    // #anchor); Back and Forward return to where you were on that page.
    this.__scrollPositions = new Map();
    // HAX's router switches pages while the popstate event is still being
    // dispatched, before this listener runs: note when it happened, and
    // decide once the event is over
    this.__onPopState = () => (this.__historyNavAt = Date.now());
    globalThis.addEventListener("popstate", this.__onPopState, true);
    this.__disposer.push(
      autorun(() => {
        const active = toJS(store.activeId);
        if (!active) return;
        const previous = this.__scrolledFor;
        this.__scrolledFor = active;
        // where the reader was on the page they're leaving
        if (previous && previous !== active) this.__scrollPositions.set(previous, this._scrollTop());
        if (!previous || previous === active) return;
        setTimeout(() => {
          if (store.activeId !== active) return;
          const back = Date.now() - (this.__historyNavAt || 0) < 1000;
          this.__historyNavAt = 0;
          if (back && this.__scrollPositions.has(active)) this._restoreScroll(this.__scrollPositions.get(active));
          else if (!globalThis.location.hash) this._scrollTo(0);
        });
      }),
    );
    // on every route change: close the mobile drawer, recompute prev/next
    this.__disposer.push(
      autorun(() => {
        const active = toJS(store.activeId);
        const all = toJS(store.manifest?.items) || [];
        const book = this._bookOf(active, all);
        // the hidden content-types page is configuration, never a stop;
        // inside a book, Previous / Next stay within the book
        // pages removed from the navigation aren't stops either
        const loggedIn = !!store.isLoggedIn;
        let items = (toJS(store.routerManifest?.items) || []).filter((i) => !isSystemItem(i) && !isSnapshot(i) && !isHeading(i) && !i.metadata?.hideInMenu && (loggedIn || i.metadata?.published !== false));
        if (book) {
          const inBook = new Set([book.id, ...flatten(all, book.id).map((x) => x.item.id)]);
          items = items.filter((i) => inBook.has(i.id));
        }
        // on the release an item is pinned to, the pager goes on from that item
        const activeItem = all.find((i) => i.id === active);
        const pinnedTo = activeItem?.metadata?.oerSnapshotOf;
        const here = pinnedTo && all.find((i) => i.id === pinnedTo)?.metadata?.oerNavVersion === activeItem.metadata.version ? pinnedTo : active;
        const idx = items.findIndex((i) => i.id === here);
        // an item pinned to a release (metadata.oerNavVersion) links to it
        const stop = (item) => {
          const v = item?.metadata?.oerNavVersion;
          const snap = v && all.find((i) => i.metadata?.oerSnapshotOf === item.id && i.metadata?.version === v);
          return item && snap ? { ...item, slug: snap.slug } : item;
        };
        Promise.resolve().then(() => {
          this.mobileOpen = false;
          if (book?.id !== this._book?.id) this._bookFilter = "";
          this._book = book;
          this._readerPos = book ? { index: Math.max(0, idx), total: items.length } : null;
          this.reader = !!book && !this.embed && !this.editMode && book.id === this.__readerBook;
          this._followVersionParam(active);
          this._prev = idx > 0 ? stop(items[idx - 1]) : null;
          this._next = idx >= 0 && idx < items.length - 1 ? stop(items[idx + 1]) : null;
        });
      }),
    );
  }

  connectedCallback() {
    super.connectedCallback();
    // what authors write looks the same read and edited (before HAX's editor exists)
    adoptContentSheet();
    installEditorChrome();
    installLayoutBreakpoints();
    installFootnotes();
    installLicenseLink();
    if (!themeSkinRegistered) {
      themeSkinRegistered = true;
      registerShadowStyles(themeSkin);
      registerShadowStyles(learningSkin);
      registerShadowStyles(timestampSkin);
      installLearningBlocks();
      installTimestamps();
      installWelcome();
    }
    globalThis.addEventListener("keydown", this.__keyHandler);
    globalThis.addEventListener("pointerdown", this.__outsideMenu);
    globalThis.addEventListener("oer-reader", this.__onReader);
    globalThis.addEventListener("oer-site-style-preview", this.__onStylePreview);
    globalThis.addEventListener("oer-pending-edit", this.__onPendingEdit);
    globalThis.addEventListener("cs-edit-source", this.__onEditSource);
    globalThis.addEventListener("haxcms-save-node", this.__beforeSave, true);
    this.__bodyObserver.observe(globalThis.document.body, { childList: true });
    this._watchEditorBar();
    // fonts can't be @import-ed from constructable stylesheets
    if (!globalThis.document.getElementById("oer-docs-fonts")) {
      const link = globalThis.document.createElement("link");
      link.id = "oer-docs-fonts";
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap";
      globalThis.document.head.appendChild(link);
    }
  }

  _watchEditorBar() {
    const bar = globalThis.document.querySelector("haxcms-site-editor-ui");
    if (bar === this.__editorBar) return;
    this.__editorBar = bar;
    this.__editorBarObserver.disconnect();
    if (bar) this.__editorBarObserver.observe(bar);
    this._measureEditorBar();
  }

  _measureEditorBar() {
    const bar = globalThis.document.querySelector("haxcms-site-editor-ui");
    const h = bar ? bar.getBoundingClientRect().height : 0;
    this.style.setProperty("--editor-bar-height", `${Math.round(h)}px`);
  }

  // the page's scroll: <main> on desktop, the window on narrow screens
  _scroller() {
    const main = this.shadowRoot?.querySelector("main");
    return main && main.scrollHeight > main.clientHeight && getComputedStyle(main).overflowY !== "visible" ? main : null;
  }

  _scrollTop() {
    return this._scroller()?.scrollTop ?? globalThis.scrollY;
  }

  _scrollTo(top) {
    const main = this.shadowRoot?.querySelector("main");
    if (main) main.scrollTop = top;
    if (globalThis.scrollY) globalThis.scrollTo(0, top);
  }

  // back to a position once the page is long enough to have it again
  // (its content and collections arrive after the route changes)
  _restoreScroll(top) {
    const started = Date.now();
    const attempt = () => {
      const el = this._scroller();
      const room = el ? el.scrollHeight - el.clientHeight : globalThis.document.documentElement.scrollHeight - globalThis.innerHeight;
      if (room >= top || Date.now() - started > 2000) return this._scrollTo(Math.min(top, Math.max(0, room)));
      setTimeout(attempt, 100);
    };
    requestAnimationFrame(attempt);
  }

  disconnectedCallback() {
    globalThis.removeEventListener("popstate", this.__onPopState, true);
    this.__editorBarObserver.disconnect();
    this.__bodyObserver.disconnect();
    globalThis.removeEventListener("keydown", this.__keyHandler);
    globalThis.removeEventListener("pointerdown", this.__outsideMenu);
    globalThis.removeEventListener("oer-reader", this.__onReader);
    globalThis.removeEventListener("oer-site-style-preview", this.__onStylePreview);
    globalThis.removeEventListener("oer-pending-edit", this.__onPendingEdit);
    globalThis.removeEventListener("cs-edit-source", this.__onEditSource);
    globalThis.removeEventListener("haxcms-save-node", this.__beforeSave, true);
    super.disconnectedCallback();
  }

  /**
   * Where a course site's generated section gets what it shows, opened from
   * its callout (blocks/course-site/cs-shared.js SiteSection.editSource),
   * read or edited: kind "course" opens the course page's Page details at
   * field, "site" the course site's own; "plan" opens the course plan in a
   * new tab, or with a field (the site's Course plan, when it has none) the
   * site's Page details at it. A site without its course opens its own at
   * the Course field. Kind "page" opens a page by its id (page) in a new
   * tab: the OER Courses catalog's course page, or Courses. Page details
   * gives focus back to the button as it closes (_backTo).
   */
  _editSource({ kind, field = "", page = "" }, section = null) {
    const items = toJS(store.manifest?.items) || [];
    if (kind === "page") {
      const item = items.find((i) => i.id === page);
      if (item) this._openInTab(item);
      return;
    }
    const site = this._courseSite && (items.find((i) => i.id === this._courseSite.id) || this._courseSite);
    if (!site) return;
    const d = siteData(site, items);
    if (kind === "plan" && !field && d.sequence) {
      this._openInTab(d.sequence);
      return;
    }
    const opener = this._backTo(section);
    if (kind === "course" && d.course) pageDetails().show(d.course.id, { section: "details", field, opener });
    else pageDetails().show(site.id, { section: "details", field: kind === "course" ? "course" : field, opener });
  }

  _openInTab(item) {
    globalThis.open(new URL(item.slug, globalThis.document.baseURI).href, "_blank", "noopener");
    announce(`${item.title} opened in a new tab`);
  }

  /**
   * Focus back on the section's button that has it (its callout's) as Page
   * details closes (spec §7.2), or, once a save has drawn the section
   * without it (the callout filled in), the section: selected while
   * editing; while reading, once HAX has drawn the page again, the same
   * button there or else the section.
   */
  _backTo(section) {
    let button = globalThis.document.activeElement;
    while (button?.shadowRoot?.activeElement) button = button.shadowRoot.activeElement;
    if (!section || button?.getRootNode?.().host !== section) return null;
    const words = button.textContent.trim();
    const frame = () => new Promise((r) => requestAnimationFrame(r));
    return async ({ saved }) => {
      if (!saved && button.isConnected) return button.focus({ preventScroll: true });
      if (this.editMode) {
        await section.updateComplete;
        await frame();
        if (button.isConnected) button.focus({ preventScroll: true });
        else if (section.isConnected) section.dispatchEvent(new CustomEvent("oer-edit-request", { bubbles: true, composed: true, detail: { action: "select" } }));
        return;
      }
      await this._redrawn();
      const now = this.querySelector(section.localName);
      const again = [...(now?.shadowRoot?.querySelectorAll("button") || [])].find((b) => b.textContent.trim() === words);
      if (again) return again.focus({ preventScroll: true });
      if (!now) return;
      // (the section, for a moment: it isn't a control)
      now.tabIndex = -1;
      now.addEventListener("blur", () => now.removeAttribute("tabindex"), { once: true });
      now.focus({ preventScroll: true });
    };
  }

  // resolves once HAX has stopped drawing the page again (it does a few
  // times after a save): nothing new for 800 ms, or after 6 s
  _redrawn() {
    return new Promise((resolve) => {
      let quiet;
      const done = () => {
        observer.disconnect();
        clearTimeout(quiet);
        clearTimeout(most);
        resolve();
      };
      const observer = new MutationObserver(() => {
        clearTimeout(quiet);
        quiet = setTimeout(done, 800);
      });
      observer.observe(this, { childList: true });
      quiet = setTimeout(done, 800);
      const most = setTimeout(done, 6000);
    });
  }

  /**
   * Light-DOM styles: tokens + DDD bridge must live outside the shadow root so
   * every HAX element (and the editor chrome) inherits them. The page
   * content's own rules, read and edited, are blocks/course-site/cs-content.js;
   * Reader mode's sizes for it are here.
   */
  HAXCMSGlobalStyleSheetContent() {
    return [
      ...super.HAXCMSGlobalStyleSheetContent(),
      shadcnTokens,
      dddBridge,
      css`
        /* desktop uses the inset layout, which scrolls inside its card;
           the document itself must not scroll. (HAX appends a row of inline
           "manager" elements after the site, adding a ~20px line box.)
           overflow: hidden still lets scrollIntoView / focus scroll the body,
           which slid the layout up and showed that line as a gap at the
           bottom; clip allows no scrolling at all */
        @media (min-width: 768px) {
          html,
          body {
            height: 100%;
            overflow: hidden;
            overflow: clip;
          }
        }
        /* DDD scrolls the document smoothly, whatever the reader's setting
           (phones scroll the document); :root:root outranks its :root,
           which loads after ours */
        @media (prefers-reduced-motion: reduce) {
          :root:root {
            scroll-behavior: auto;
          }
        }
        /* the outline viewer's reading pane (pages take DDD's 150%) */
        .oer-reading {
          line-height: 1.7;
        }
        /* Reader mode: the page's text in the reader's type (DDD sizes p, li
           and headings itself); headings, tables and code scale with it */
        custom-oer-docs-theme[reader] :is(p, li, dd, dt, blockquote) {
          font-family: inherit;
          font-size: inherit;
          line-height: inherit;
        }
        custom-oer-docs-theme[reader] :is(h2, h3, h4, h5, h6) {
          font-family: inherit;
          line-height: 1.3;
        }
        custom-oer-docs-theme[reader] h2 {
          font-size: 1.5em;
        }
        custom-oer-docs-theme[reader] h3 {
          font-size: 1.25em;
        }
        custom-oer-docs-theme[reader] :is(h4, h5, h6) {
          font-size: 1.05em;
        }
        custom-oer-docs-theme[reader] .lead {
          font-size: 1.1em;
        }
        custom-oer-docs-theme[reader] table {
          font-size: 0.85em;
        }
        custom-oer-docs-theme[reader] pre {
          font-size: 0.8em;
        }
        custom-oer-docs-theme[reader] :is(figcaption, .footnotes) {
          font-size: 0.8em;
        }
        /* on a phone the window scrolls under the sticky editing bar:
           what takes focus stops below it */
        @media (max-width: 767px) {
          html:has(custom-oer-docs-theme[edit-mode]) {
            scroll-padding-top: calc(3.5rem + 1px);
          }
        }
        /* Preview shows the page as readers see it: none of the editor's
           overlays (editor/oer-edit-bar.js setPreview) */
        html[data-oer-preview] :is(oer-block-frame, oer-block-rail, oer-block-inserter) {
          display: none !important;
        }
        /* HAX's editor bar would sit above the reader; editing leaves Reader mode */
        body:has(custom-oer-docs-theme[reader]) haxcms-site-editor-ui {
          display: none;
        }
        /* a footnote's text, shown by its citation (ui/footnotes.js) */
        .oer-fn-tip {
          position: fixed;
          z-index: 10002;
          max-width: min(26rem, calc(100vw - 1rem));
          padding: 0.625rem 0.75rem;
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          background: var(--popover, var(--background));
          color: var(--popover-foreground, var(--foreground));
          box-shadow: 0 8px 24px rgb(0 0 0 / 0.16);
          font-family: var(--font-sans);
          font-size: 0.8125rem;
          line-height: 1.5;
          text-align: start;
        }
        .oer-fn-tip[hidden] {
          display: none;
        }
        .oer-fn-tip a {
          color: var(--link);
        }
        .oer-fn-num {
          font-weight: 600;
          color: var(--muted-foreground);
        }
      `,
    ];
  }

  static get styles() {
    return [
      super.styles,
      css`
        :host {
          display: block;
          min-height: 100vh;
          background: var(--background);
          color: var(--foreground);
          font-family: var(--font-sans);
        }
        svg {
          width: 1rem;
          height: 1rem;
          fill: none;
          stroke: currentColor;
          stroke-width: 2;
          stroke-linecap: round;
          stroke-linejoin: round;
        }

        /* grid shell; the sidebar is sticky rather than fixed so the HAX
           editor bar (in normal flow above the theme when logged in) pushes
           it down instead of covering it */
        .shell {
          display: grid;
          grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
          transition: grid-template-columns 200ms ease;
        }
        :host([collapsed]) .shell {
          grid-template-columns: 0 minmax(0, 1fr);
        }
        .sidebar {
          position: sticky;
          top: var(--editor-bar-height, 0px);
          z-index: 30;
          height: calc(100vh - var(--editor-bar-height, 0px));
          height: calc(100dvh - var(--editor-bar-height, 0px));
          width: var(--sidebar-width);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          background: var(--card);
          border-right: 1px solid var(--border);
          transition: transform 200ms ease;
        }
        :host([collapsed]) .sidebar {
          transform: translateX(-100%);
        }
        /* shadcn SidebarHeader: brand row at the page header's height */
        .sidebar-header {
          height: var(--topbar-height);
          display: flex;
          align-items: center;
          padding: 0 0.5rem;
          border-bottom: 1px solid var(--border);
        }
        .brand {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          width: 100%;
          padding: 0.375rem 0.5rem;
          border-radius: var(--radius-md);
          color: var(--foreground);
          text-decoration: none;
        }
        .brand:hover {
          background: var(--accent);
        }
        .brand-mark {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex: none;
          width: 2rem;
          height: 2rem;
          border-radius: var(--radius-lg);
          background: var(--primary);
          color: var(--primary-foreground);
        }
        .brand-text {
          display: flex;
          flex-direction: column;
          min-width: 0;
          line-height: 1.25;
        }
        .brand-title {
          font-size: 0.875rem;
          font-weight: 600;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .brand-sub {
          font-size: 0.75rem;
          color: var(--muted-foreground);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        /* Nav / Site tabs (shadcn TabsList), signed-in authors only */
        .sidebar-tabs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.125rem;
          margin: 0.75rem 0.75rem 0.25rem;
          padding: 0.1875rem;
          border-radius: var(--radius-md);
          background: var(--muted);
        }
        .sidebar-tabs button {
          all: unset;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 1.75rem;
          border-radius: calc(var(--radius-md) - 2px);
          font-size: 0.8125rem;
          font-weight: 500;
          color: var(--muted-foreground);
          cursor: pointer;
        }
        .sidebar-tabs button[aria-selected="true"] {
          background: var(--background);
          color: var(--foreground);
          box-shadow: 0 1px 2px rgb(0 0 0 / 0.08);
        }
        .sidebar-tabs button:focus-visible {
          outline: 2px solid var(--ring);
          outline-offset: 1px;
        }
        .site-panel {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 0.125rem;
          padding: 0.5rem;
        }
        nav[hidden] {
          display: none;
        }
        .sidebar nav {
          flex: 1;
          overflow-y: auto;
          padding: 0.5rem;
          scrollbar-width: thin;
          scrollbar-color: var(--border) transparent;
        }
        .sidebar-footer {
          padding: 0.75rem;
          border-top: 1px solid var(--border);
        }
        kbd {
          font-family: var(--font-mono);
          font-size: 0.6875rem;
          padding: 0.125rem 0.375rem;
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          background: var(--muted);
          color: var(--muted-foreground);
        }
        /* site-modal renders its own icon button; we trigger it from ours */
        site-modal {
          position: absolute;
          width: 1px;
          height: 1px;
          overflow: hidden;
          clip-path: inset(50%);
        }

        /* main column */
        .main-col {
          min-width: 0;
        }
        .topbar {
          position: sticky;
          top: var(--editor-bar-height, 0px);
          z-index: 20;
          height: var(--topbar-height);
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0 1rem;
          border-bottom: 1px solid var(--border);
          background: color-mix(in oklch, var(--background) 80%, transparent);
          backdrop-filter: blur(8px);
        }
        .icon-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 2rem;
          height: 2rem;
          padding: 0;
          color: var(--foreground);
          background: transparent;
          border: 0;
          border-radius: var(--radius-md);
          cursor: pointer;
        }
        .icon-btn:hover {
          background: var(--accent);
          color: var(--accent-foreground);
        }
        .icon-btn:focus-visible {
          outline: 2px solid var(--ring);
          outline-offset: 2px;
        }
        oer-breadcrumb {
          flex: 1;
          min-width: 0;
        }
        .separator {
          width: 1px;
          height: 1rem;
          background: var(--border);
        }

        main {
          padding: 2.5rem 1.5rem 4rem;
        }
        /* gutter for oer-block-rail, which sits left of the selected block;
           and room for the selection dock, where the rail is at the bottom
           (its height: --oer-dock-height, which the rail sets) */
        :host([edit-mode]) main {
          padding-left: 5.5rem;
          scroll-padding-bottom: var(--oer-dock-height, 0px);
        }
        :host([edit-mode]) article {
          margin-bottom: var(--oer-dock-height, 0px);
        }
        article {
          max-width: 48rem;
          margin: 0 auto;
        }
        .page-banner {
          display: block;
          width: 100%;
          max-height: 22rem;
          margin: 0 0 1.5rem;
          object-fit: cover;
          border-radius: var(--radius-lg);
        }
        site-active-title {
          display: block;
          margin: 0 0 1.5rem;
        }
        site-active-title h1 {
          font-family: var(--font-sans);
          font-size: 2.25rem;
          font-weight: 700;
          letter-spacing: -0.025em;
          line-height: 1.2;
        }
        site-active-title h1 .site-active-title-icon {
          --simple-icon-height: 1.5rem;
          --simple-icon-width: 1.5rem;
          color: var(--muted-foreground);
        }
        /* HAX's guess from the page type is not the page's icon
           (types/page-icon.js): pages have none unless one is chosen */
        site-active-title .site-active-title-icon[icon="courseicons:learning-objectives"] {
          display: none;
        }
        :host([edit-mode]) #slot {
          display: none;
        }
        .pager {
          display: flex;
          justify-content: space-between;
          gap: 1rem;
          margin-top: 3rem;
          padding-top: 1.5rem;
          border-top: 1px solid var(--border);
        }
        /* shadcn-style prev/next cards */
        .pager[hidden] {
          display: none;
        }
        .pager-link {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          min-width: 0;
          max-width: 50%;
          padding: 0.75rem 1rem;
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          color: var(--foreground);
          text-decoration: none;
        }
        .pager-link.next {
          margin-left: auto;
          align-items: flex-end;
          text-align: end;
        }
        .pager-link:hover {
          background: var(--accent);
        }
        .pager-link:focus-visible {
          outline: 2px solid var(--ring);
          outline-offset: 2px;
        }
        .pager-label {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.8125rem;
          color: var(--muted-foreground);
        }
        .pager-title {
          font-size: 0.875rem;
          font-weight: 500;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          max-width: 100%;
        }

        .lucide {
          display: inline-block;
          flex: none;
          width: 1rem;
          height: 1rem;
          background: currentColor;
          -webkit-mask: var(--src) center / contain no-repeat;
          mask: var(--src) center / contain no-repeat;
        }

        /* shadcn Button (sm) */
        .btn {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          height: 2rem;
          padding: 0 0.75rem;
          font: inherit;
          font-size: 0.875rem;
          font-weight: 500;
          border-radius: var(--radius-md);
          border: 1px solid transparent;
          cursor: pointer;
          white-space: nowrap;
        }
        .btn:focus-visible {
          outline: 2px solid var(--ring);
          outline-offset: 2px;
        }
        .btn-primary {
          background: var(--primary);
          color: var(--primary-foreground);
        }
        .btn-primary:hover {
          background: color-mix(in oklab, var(--primary) 90%, black);
        }
        .btn-outline {
          background: var(--background);
          color: var(--foreground);
          border-color: var(--input-border);
        }
        .btn-outline:hover {
          background: var(--accent);
        }
        .icon-btn.sm {
          width: 1.75rem;
          height: 1.75rem;
          color: var(--muted-foreground);
        }
        .icon-btn.danger:hover {
          color: var(--destructive);
          background: color-mix(in oklch, var(--destructive) 10%, transparent);
        }

        /* sidebar: site admin group + user row (learning-materials CMS) */
        .sidebar-footer {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        /* shadcn SidebarGroupLabel: h-8, text-xs, medium, muted */
        .nav-group-label {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          height: 2rem;
          padding: 0 0.5rem;
          font-size: 0.6875rem;
          font-weight: 500;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: var(--muted-foreground);
        }
        /* breathing room between the sidebar tabs (or brand) and the outline */
        #panel-nav > oer-site-nav {
          margin-top: 1rem;
        }
        .nav-actions {
          display: flex;
          flex-direction: column;
          gap: 0.375rem;
          padding: 0.75rem 0.5rem 0;
        }
        #panel-nav > .nav-actions + oer-site-nav {
          margin-top: 0.5rem;
        }
        /* shadcn Button, variant "outline": the way into the outline editor */
        .nav-edit {
          all: unset;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.375rem;
          width: 100%;
          height: 2rem;
          padding: 0 0.75rem;
          border: 1px solid var(--input-border, var(--border));
          border-radius: var(--radius-md);
          font-size: 0.8125rem;
          font-weight: 500;
          color: var(--foreground);
          cursor: pointer;
        }
        .nav-edit:hover {
          background: var(--accent);
        }
        .nav-edit.primary {
          border-color: var(--primary);
          background: var(--primary);
          color: var(--primary-foreground);
        }
        .nav-edit.primary:hover {
          background: color-mix(in oklab, var(--primary) 88%, var(--foreground));
        }
        /* a listing page's New [type]: shadcn Button, outline, beside the page menu */
        .new-btn {
          all: unset;
          box-sizing: border-box;
          flex: none;
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          height: 2rem;
          margin-top: 0.375rem;
          padding: 0 0.75rem;
          border: 1px solid var(--input-border, var(--border));
          border-radius: var(--radius-md);
          font-family: var(--font-sans);
          font-size: 0.8125rem;
          font-weight: 500;
          color: var(--foreground);
          white-space: nowrap;
          cursor: pointer;
        }
        .new-btn:hover {
          background: var(--accent);
        }
        a.new-btn {
          text-decoration: none;
        }
        .new-btn:focus-visible {
          outline: 2px solid var(--ring);
          outline-offset: 1px;
        }
        .new-btn svg {
          width: 0.875rem;
          height: 0.875rem;
        }
        .nav-edit:focus-visible {
          outline: 2px solid var(--ring);
          outline-offset: 1px;
        }
        .nav-edit svg {
          width: 0.875rem;
          height: 0.875rem;
        }
        /* account menu (shadcn NavUser) */
        .user-wrap {
          position: relative;
        }
        .user-row {
          all: unset;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          width: 100%;
          height: 2.5rem;
          padding: 0 0.5rem;
          border-radius: var(--radius-md);
          cursor: pointer;
        }
        .user-row:hover,
        .user-row[aria-expanded="true"] {
          background: var(--sidebar-accent, var(--accent));
        }
        .user-row:focus-visible {
          outline: 2px solid var(--ring);
          outline-offset: -2px;
        }
        .user-row > .lucide:last-child {
          width: 1rem;
          height: 1rem;
          color: var(--muted-foreground);
          transform: rotate(180deg);
        }
        .menu.user-menu {
          top: auto;
          bottom: calc(100% + 0.25rem);
          left: 0;
          right: 0;
          min-width: 0;
        }
        .menu-label {
          padding: 0.375rem 0.5rem;
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--muted-foreground);
        }
        .avatar {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex: none;
          width: 1.5rem;
          height: 1.5rem;
          border-radius: 999px;
          background: var(--muted);
          color: var(--foreground);
          font-size: 0.6875rem;
          font-weight: 600;
          text-transform: uppercase;
        }
        .avatar .lucide {
          width: 0.875rem;
          height: 0.875rem;
        }
        .user-name {
          flex: 1;
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: 0.75rem;
          font-weight: 500;
        }
        /* page header: title + page options menu */
        .page-header {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
        }
        .page-header site-active-title {
          flex: 1;
          min-width: 0;
        }
        .menu-wrap {
          position: relative;
          flex: none;
          margin-top: 0.375rem;
        }
        /* in a course site's bar (oer-course-site's page-menu slot) */
        .menu-wrap[slot="page-menu"] {
          margin-top: 0;
        }
        .menu [role="menuitem"].phone-only {
          display: none;
        }
        @media (max-width: 600px) {
          .menu [role="menuitem"].phone-only {
            display: flex;
          }
        }
        .menu {
          position: absolute;
          right: 0;
          top: calc(100% + 0.25rem);
          z-index: 40;
          min-width: 14rem;
          padding: 0.25rem;
          background: var(--popover);
          color: var(--popover-foreground);
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          box-shadow: 0 8px 24px rgb(0 0 0 / 0.12);
        }
        .menu [role="menuitem"] {
          all: unset;
          color: var(--popover-foreground);
          box-sizing: border-box;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          width: 100%;
          padding: 0.5rem;
          border-radius: var(--radius-sm);
          font-size: 0.875rem;
          cursor: pointer;
        }
        .menu [role="menuitem"]:hover,
        .menu [role="menuitem"]:focus-visible {
          background: var(--accent);
          color: var(--accent-foreground);
        }
        .menu kbd {
          margin-left: auto;
        }
        .menu [role="menuitem"] .lucide {
          color: var(--muted-foreground);
        }
        .menu [role="menuitem"][disabled] {
          opacity: 0.5;
          pointer-events: none;
        }
        .menu [role="menuitem"].danger,
        .menu [role="menuitem"].danger .lucide {
          color: var(--destructive);
        }
        .menu [role="menuitem"].danger:hover {
          background: color-mix(in oklch, var(--destructive) 10%, transparent);
          color: var(--destructive);
        }
        .menu-sep {
          height: 1px;
          margin: 0.25rem -0.25rem;
          background: var(--border);
        }

        /* edit mode: the editing bar (editor/oer-edit-bar.js) takes the top
           bar's place, at its height */
        oer-edit-bar {
          position: sticky;
          top: var(--editor-bar-height, 0px);
          z-index: 20;
          flex: none;
        }
        @media (min-width: 768px) {
          oer-edit-bar {
            position: relative;
            top: 0;
          }
        }
        /* unsaved edits a reload left behind (editor/recovery.js) */
        .pending-edit {
          flex: none;
          max-width: 22rem;
          font-size: 0.8125rem;
        }
        .pending-edit span {
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        @media (max-width: 900px) {
          .pending-edit {
            display: none;
          }
        }

        /* edit mode: the sidebar stays, but navigating away would drop
           unsaved edits, so it is inert (see render) and dimmed */
        :host([edit-mode]) .sidebar nav {
          opacity: 0.6;
        }

        /* reader layout: the book's own header above its chapters */
        .book-head {
          display: flex;
          flex-direction: column;
          gap: 0.375rem;
          padding: 0.75rem 0.75rem 0.25rem;
        }
        .book-back {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.75rem;
          color: var(--muted-foreground);
          text-decoration: none;
        }
        .book-back:hover {
          color: var(--foreground);
        }
        .book-back svg {
          width: 0.875rem;
          height: 0.875rem;
          fill: none;
          stroke: currentColor;
          stroke-width: 2;
        }
        .book-title {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.375rem 0.5rem;
          border-radius: var(--radius-md);
          font-weight: 600;
          font-size: 0.9375rem;
          line-height: 1.35;
          text-align: start;
          color: var(--foreground);
          text-decoration: none;
        }
        .book-title:hover,
        .book-title[aria-current="page"] {
          background: var(--accent);
        }
        .book-title .lucide {
          width: 1rem;
          height: 1rem;
          color: var(--primary);
        }
        .book-filter {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          height: 2rem;
          padding: 0 0.625rem;
          border: 1px solid var(--input-border, var(--border));
          border-radius: var(--radius-md);
          background: var(--background);
          color: var(--muted-foreground);
        }
        .book-filter:focus-within {
          outline: 2px solid var(--ring);
          outline-offset: 1px;
        }
        .book-filter svg {
          width: 0.875rem;
          height: 0.875rem;
          fill: none;
          stroke: currentColor;
          stroke-width: 2;
        }
        .book-filter input {
          flex: 1;
          min-width: 0;
          border: 0;
          outline: none;
          background: transparent;
          color: var(--foreground);
          font: inherit;
          font-size: 0.8125rem;
        }

        /* Site tab rows: shadcn SidebarMenuButton */
        .site-action {
          all: unset;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          height: 2rem;
          padding: 0 0.5rem;
          border-radius: var(--radius-md);
          font-size: 0.875rem;
          color: var(--sidebar-foreground, var(--foreground));
          cursor: pointer;
        }
        .site-action:hover {
          background: var(--sidebar-accent, var(--accent));
          color: var(--sidebar-accent-foreground, var(--accent-foreground));
        }
        .site-action:focus-visible {
          outline: 2px solid var(--ring);
          outline-offset: -2px;
        }
        .site-action .lucide {
          width: 1rem;
          height: 1rem;
          color: var(--muted-foreground);
        }

        /* shadcn sidebar-08 "inset" variant: the page takes the sidebar's
           colour and the content sits in a rounded card that scrolls on its
           own, so the sticky header keeps its rounded top */
        @media (min-width: 768px) {
          :host {
            background: var(--card);
          }
          .shell {
            height: 100vh;
            height: 100dvh;
          }
          .sidebar {
            border-right: 0;
            background: transparent;
          }
          .sidebar-header {
            border-bottom: 0;
          }
          /* the card is a column: fixed header, scrolling body below it,
             so the scrollbar never runs up beside the header */
          .main-col {
            display: flex;
            flex-direction: column;
            /* gap on all sides so the card's outline never sits under the
               sidebar or the docked editor panel */
            margin: 0.5rem;
            height: calc(100vh - 1rem);
            height: calc(100dvh - 1rem);
            overflow: hidden;
            border-radius: 0.75rem;
            background: var(--background);
            /* shadow-sm plus a faint outline, so the card edge stays
               perceivable on the near-white page background */
            box-shadow:
              0 1px 2px rgb(0 0 0 / 0.06),
              0 0 0 1px color-mix(in oklch, var(--foreground) 9%, transparent);
          }
          .topbar {
            position: relative;
            top: 0;
            flex: none;
          }
          main {
            flex: 1;
            min-height: 0;
            overflow-y: auto;
            scrollbar-width: thin;
            scrollbar-color: var(--border) transparent;
          }
          :host([reader]) .main-col,
          :host([course-site]) .main-col {
            height: 100vh;
            height: 100dvh;
          }
          /* the page scrolls inside <main>: its paper moves with the text */
          :host([reader]) main {
            background-image: var(--reader-texture, none);
            background-attachment: local;
          }
          oer-reader-bar {
            position: relative;
            top: 0;
          }
        }

        /* mobile: sidebar becomes an overlay drawer */
        .scrim {
          display: none;
        }
        @media (max-width: 767px) {
          .shell,
          :host([collapsed]) .shell {
            grid-template-columns: minmax(0, 1fr);
          }
          .sidebar {
            position: fixed;
            inset: 0 auto 0 0;
            height: auto;
            transform: translateX(-100%);
            box-shadow: 0 10px 30px rgb(0 0 0 / 0.2);
          }
          :host([mobile-open]) .sidebar {
            transform: none;
          }
          :host([mobile-open]) .scrim {
            display: block;
            position: fixed;
            inset: 0;
            z-index: 25;
            background: rgb(0 0 0 / 0.4);
          }
          main {
            padding: 1.5rem 1rem 3rem;
          }
          /* phones edit without the rail's gutter: the selection's tools
             are in the dock at the bottom */
          :host([edit-mode]) main {
            padding-left: 1rem;
          }
          site-active-title h1 {
            font-size: 1.75rem;
          }
        }

        /* sidebar footer: the account menu, then the light/dark switch */
        .footer-row {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 0.25rem;
        }
        .footer-row .user-wrap {
          flex: 1;
          min-width: 0;
        }
        .theme-toggle {
          flex: none;
        }
        .reader-btn {
          flex: none;
        }
        @media (max-width: 479px) {
          .reader-btn {
            padding: 0 0.5rem;
          }
          .reader-label {
            position: absolute;
            width: 1px;
            height: 1px;
            overflow: hidden;
            clip-path: inset(50%);
          }
        }

        /* Reader mode (ui/oer-reader.js): no sidebar or site chrome, the
           page in one column set in the reader's type, at their size, line
           width and spacing (--reader-*, set on the host), on their page
           colour. Light and dark resolve the site's tokens in that scheme;
           paper, sepia and dark have their own palettes. Texture lays a fine
           grain (--reader-texture, ui/oer-reader.js) on the page and the bar;
           contrast below is measured on the grain's worst pixel at the
           strongest the reader can set it */
        :host([reader]) {
          background-color: var(--background);
          background-image: var(--reader-texture, none);
          /* for blocks with their own type styles (oer-include) */
          --reader-h2: 1.5em;
          --reader-h3: 1.25em;
          --reader-h4: 1.05em;
          --reader-gap: 1em;
          --reader-table: 0.85em;
          --oer-include-source: none;
        }
        :host([reader]) .shell,
        :host([reader][collapsed]) .shell {
          grid-template-columns: minmax(0, 1fr);
        }
        :host([reader]) .sidebar,
        :host([reader]) .scrim,
        :host([reader]) oer-page-header {
          display: none;
        }
        :host([reader]) .main-col {
          margin: 0;
          border-radius: 0;
          box-shadow: none;
          background: transparent;
        }
        :host([reader]) main {
          padding-top: 3rem;
          padding-bottom: 5rem;
        }
        :host([reader]) article {
          max-width: var(--reader-measure, 68ch);
          font-family: var(--reader-font, var(--font-sans));
          font-size: var(--reader-size, 19px);
          line-height: var(--reader-leading, 1.7);
        }
        /* Text dimming (ui/oer-reader.js): the chapter's text, headings,
           muted text and links mixed toward the page colour, each by its
           own amount so none goes below AA */
        :host([reader]) {
          --reader-ink: var(--foreground);
          --reader-card-ink: var(--card-foreground);
          --reader-muted-ink: var(--muted-foreground);
          --reader-link-ink: var(--link);
        }
        :host([reader]) article {
          --foreground: color-mix(in oklab, var(--reader-ink) calc(100% - var(--reader-dim, 0%)), var(--background));
          --card-foreground: color-mix(in oklab, var(--reader-card-ink) calc(100% - var(--reader-dim, 0%)), var(--card));
          --muted-foreground: color-mix(in oklab, var(--reader-muted-ink) calc(100% - var(--reader-dim-muted, 0%)), var(--background));
          --link: color-mix(in oklab, var(--reader-link-ink) calc(100% - var(--reader-dim-link, 0%)), var(--background));
          color: var(--foreground);
        }
        :host([reader]) :is(.pager, oer-page-footer) {
          font-family: var(--font-sans);
          line-height: 1.5;
        }
        :host([reader]) site-active-title h1 {
          font-family: var(--reader-font, var(--font-sans));
          font-size: 1.85em;
          letter-spacing: -0.01em;
        }
        oer-reader-bar {
          position: sticky;
          top: var(--editor-bar-height, 0px);
        }
        @media (max-width: 767px) {
          :host([reader]) main {
            padding-top: 2rem;
          }
          :host([reader]) site-active-title h1 {
            font-size: 1.5em;
          }
        }
        /* desktop: the grain is on the scrolling <main> (see the inset
           layout); the host's would show through beneath it, doubling it */
        @media (min-width: 768px) {
          :host([reader]) {
            background-image: none;
          }
        }
        /* the page colours: light resolves the site's tokens in light (with
           a deeper link blue, 5.2:1 on the grain); dark, paper and sepia
           have their own palettes, AA with texture at its strongest
           (ui/oer-reader.js READER_PALETTES, shared with the book sites) */
        ${unsafeCSS(readerPaletteCss((c) => `:host([reader-colour="${c}"])`))}

        /* a book's chapters, for authors (_renderBookChapters) */
        .book-chapters {
          margin: 2.5rem 0 0;
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          background: var(--card);
        }
        .book-chapters summary {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1rem;
          font-family: var(--font-sans);
          font-size: 0.9375rem;
          cursor: pointer;
          list-style: none;
        }
        .book-chapters summary::-webkit-details-marker {
          display: none;
        }
        .book-chapters summary::after {
          content: "";
          width: 0.5rem;
          height: 0.5rem;
          margin-left: auto;
          border-right: 1.5px solid currentColor;
          border-bottom: 1.5px solid currentColor;
          transform: rotate(45deg) translateY(-2px);
          color: var(--muted-foreground);
        }
        .book-chapters[open] summary::after {
          transform: rotate(-135deg) translateY(-2px);
        }
        .book-chapters summary:focus-visible {
          outline: 2px solid var(--ring);
          outline-offset: 2px;
          border-radius: var(--radius-lg);
        }
        .bc-title {
          font-weight: 600;
        }
        .bc-status {
          padding: 0.0625rem 0.5rem;
          border-radius: 999px;
          font-size: 0.8125rem;
          color: var(--muted-foreground);
          background: var(--muted);
        }
        .bc-status.has-drafts {
          font-weight: 500;
          color: light-dark(oklch(0.45 0.12 70), oklch(0.82 0.12 78));
          background: color-mix(in srgb, oklch(0.62 0.15 70) 16%, transparent);
        }
        .bc-note {
          margin: 0 1rem 0.75rem;
          font-family: var(--font-sans);
          font-size: 0.8125rem;
          color: var(--muted-foreground);
        }
        .book-chapters oer-collection {
          display: block;
          padding: 0 1rem 1rem;
        }

        /* embed mode (?embed=1): only the page itself */
        :host([embed]) {
          background: var(--background);
        }
        :host([embed]) .shell {
          display: block;
        }
        :host([embed]) .sidebar,
        :host([embed]) .scrim,
        :host([embed]) .topbar,
        :host([embed]) .pager,
        :host([embed]) .page-header .menu-wrap,
        :host([embed]) .skip-link,
        :host([hide-header]) oer-page-header,
        :host([hide-header]) .page-banner,
        :host([hide-title]) site-active-title {
          display: none !important;
        }
        :host([embed]) .main-col {
          margin: 0 !important;
          height: auto !important;
          overflow: visible !important;
          border: 0 !important;
          border-radius: 0 !important;
          box-shadow: none !important;
        }
        :host([embed]) main {
          overflow: visible !important;
          padding: 1rem 1.25rem 1.5rem !important;
        }
        /* a course site: the microsite alone, full width, the same while
           editing (no gutter in wide windows: the editor's rail sits in the
           margin beside the sections' text). Its sections span it; other
           blocks keep a readable width (blocks/course-site/cs-content.js) */
        :host([course-site]) .shell {
          display: block;
        }
        :host([course-site]) .sidebar,
        :host([course-site]) .scrim {
          display: none !important;
        }
        :host([course-site]) .main-col {
          margin: 0 !important;
          border-radius: 0 !important;
          box-shadow: none !important;
        }
        :host([course-site]) main {
          padding: 0 !important;
        }
        /* while editing, room below the last section for Add block,
           above the footer */
        :host([course-site][edit-mode]) #contentcontainer {
          padding-bottom: 4rem;
        }
        /* (where the margin beside the sections' text can't hold the rail
           and the selection's handle, they go into the selection dock at
           the bottom: editor/oer-block-rail.js) */
        :host([course-site]) article {
          max-width: none;
        }
        .skip-link:focus {
          z-index: 50;
        }
        @media (prefers-reduced-motion: reduce) {
          .sidebar,
          .shell {
            transition: none;
          }
        }
      `,
    ];
  }

  // a course site shows as its microsite, full width, in its own style,
  // while reading and while editing
  get _showsCourseSite() {
    // a book site has nothing of its own to edit: editing shows the usual layout
    return (!!this._courseSite || (!!this._bookSite && !this.editMode)) && !this.embed;
  }

  willUpdate(changed) {
    super.willUpdate?.(changed);
    this.toggleAttribute("course-site", this._showsCourseSite);
    // where the page is as editing begins (it's still the reading view)
    if (changed.has("editMode") && this.editMode) this.__entryAnchor = this._readingAnchor();
    if (this._showsCourseSite && this._courseSite) {
      const preview = this._stylePreview?.siteId === this._courseSite.id ? this._stylePreview.style : null;
      const style = preview || this._courseSite.metadata?.oerSiteStyle;
      this._siteVars = siteStyleVars(style);
      loadSiteFonts(style);
    } else this._siteVars = "";
  }

  render() {
    // A course site keeps this layout, its frame hidden (:host([course-site])),
    // and draws the microsite inside #contentcontainer: HAXcms puts its
    // editor in that element, and saves stop working if it goes.
    const site = this._showsCourseSite;
    const drawerOpen = this.__mq.matches ? this.mobileOpen : !this.collapsed;
    return html`
      <a class="skip-link" href="#main">Skip to content</a>
      <div class="shell">
      <aside
        id="sidebar"
        class="sidebar"
        aria-label="Site navigation"
        part="sidebar"
        ?inert="${!drawerOpen || this.editMode || this.reader || site}"
      >
        <div class="sidebar-header">
          <a class="brand" href="${store.homeLink || "./"}">
            <span class="brand-mark" aria-hidden="true">${icon.book}</span>
            <span class="brand-text">
              <span class="brand-title">${this.siteTitle}</span>
              <span class="brand-sub">${this._siteDescription || "Learning materials"}</span>
            </span>
          </a>
        </div>
        ${this._loggedIn ? this.renderSidebarTabs() : ""}
        ${this._book && !this.editMode && this._sidebarTab !== "site" ? this.renderBookHeader() : ""}
        <nav
          aria-label="${this._book ? "Book contents" : "Course outline"}"
          id="panel-nav"
          role="${this._loggedIn ? "tabpanel" : "navigation"}"
          aria-labelledby="${this._loggedIn ? "tab-nav" : ""}"
          ?hidden="${this._loggedIn && this._sidebarTab === "site"}"
        >
          ${this._loggedIn && !this.editMode
            ? html`<div class="nav-actions">
                ${this._book
                  ? html`<button class="nav-edit" @click="${() => outlineBuilder().show(this._book.id)}">${icon.pencil}Edit book outline</button>`
                  : html`<button class="nav-edit primary" @click="${() => newPage().show()}">${icon.plus}New page</button>
                      <button class="nav-edit" @click="${() => outlineBuilder().show(null, { nav: true })}">${icon.pencil}Edit navigation</button>`}
              </div>`
            : ""}
          <oer-site-nav
            part="site-menu"
            ?editable="${this._loggedIn && !this.editMode}"
            .root="${this._book?.id || null}"
            .filter="${this._book ? this._bookFilter || "" : ""}"
          ></oer-site-nav>
        </nav>
        ${this._loggedIn && this._sidebarTab === "site"
          ? html`<div class="site-panel" id="panel-site" role="tabpanel" aria-labelledby="tab-site">
              <div class="nav-group-label">Site</div>
              <button class="site-action" @click="${() => pagesBrowser().show()}">${icon.files}Browse pages</button>
              <button class="site-action" @click="${() => outlineBuilder().show()}">${icon.siteMap}Page tree</button>
              <button class="site-action" @click="${() => typeEditor().show()}">${icon.types}Content types</button>
              <button class="site-action" @click="${() => canvasImport().show()}">${icon.upload}Import from Canvas</button>
              <button class="site-action" @click="${() => linkCheck().show()}">${icon.link}Check links</button>
              <button class="site-action" @click="${openSiteSettings}">${icon.settings}Settings</button>
            </div>`
          : ""}
        <div class="sidebar-footer">
          <div class="footer-row">
            ${this._loggedIn ? this.renderUser() : ""}
            <button
              class="icon-btn theme-toggle"
              @click="${this.toggleDark}"
              aria-label="Dark mode"
              title="${this.dark ? "Switch to light mode" : "Switch to dark mode"}"
              aria-pressed="${this.dark}"
            >
              ${this.dark ? icon.sun : icon.moon}
            </button>
          </div>
        </div>
      </aside>
      <div class="scrim" role="presentation" @click="${this._closeMobile}"></div>

      <div class="main-col">
        ${site && !this.editMode
          ? ""
          : this.editMode
          ? html`<oer-edit-bar .site="${site ? this._courseSite : null}" page-title="${this._activeTitle}" .anchor="${this.__entryAnchor || null}"></oer-edit-bar>`
          : this.reader
            ? html`<oer-reader-bar
                .book="${this._book}"
                .position="${this._readerPos}"
                .prev="${this._prev}"
                .next="${this._next}"
                .settings="${this._effectiveReaderSettings()}"
                @reader-exit="${() => this._exitReader()}"
                @reader-settings="${(e) => this._setReaderSettings(e.detail)}"
              ></oer-reader-bar>`
            : this.renderTopbar(drawerOpen)}

        <main id="main" style="${this._siteVars || ""}" .ariaLabel="${this.editMode ? "Page content, editing" : null}">
          <article id="contentcontainer">
            ${site && this.editMode
              ? html`<oer-course-site .site="${this._courseSite}" view="notice"></oer-course-site>`
              : site && this._bookSite
              ? html`<oer-book-site .site="${this._bookSite}"></oer-book-site>`
              : site
              ? html`<oer-course-site .site="${this._courseSite}"
                  ><slot id="cs-slot"></slot>${this._loggedIn ? this.renderPageMenu({ slot: "page-menu", microsite: true }) : ""}</oer-course-site
                >`
              : html`${this._banner ? html`<img class="page-banner" src="${this._banner.src}" alt="${this._banner.alt}" />` : ""}
                <div class="page-header">
                  <site-active-title part="page-title"></site-active-title>
                  ${this._listing && this._loggedIn && !this.editMode && !this.reader && !this.embed
                    ? html`<button class="new-btn" @click="${() => newPage().show({ type: this._listing.type, parent: this._listing.id })}">
                        ${icon.plus}New ${this._listing.label.toLowerCase()}
                      </button>`
                    : ""}
                      ${!this.editMode && !this.reader && (this._loggedIn || this._canEmbed) ? this.renderPageMenu() : ""}
                </div>
                <oer-page-header></oer-page-header>
                <section id="slot"><slot></slot></section>
                ${this._renderBookChapters()}
                ${this.editMode ? "" : html`<oer-page-footer ?compact="${this.reader}"></oer-page-footer>`}
                <nav class="pager" aria-label="Previous and next page" ?hidden="${this.editMode}">
                  ${this._prev
                    ? html`<a class="pager-link prev" href="${this._prev.slug}">
                        <span class="pager-label">${icon.chevronLeft} Previous</span>
                        <span class="pager-title">${this._prev.title}</span>
                      </a>`
                    : html`<span></span>`}
                  ${this._next
                    ? html`<a class="pager-link next" href="${this._next.slug}">
                        <span class="pager-label">Next ${icon.chevronRight}</span>
                        <span class="pager-title">${this._next.title}</span>
                      </a>`
                    : ""}
                </nav>`}
          </article>
          ${site && this.editMode ? html`<oer-course-site .site="${this._courseSite}" view="footer"></oer-course-site>` : ""}
        </main>
      </div>
      </div>
    `;
  }

  renderTopbar(drawerOpen) {
    return html`
      <header class="topbar" part="topbar">
        <button
          class="icon-btn"
          @click="${this.toggleSidebar}"
          aria-controls="sidebar"
          aria-expanded="${drawerOpen}"
          title="Toggle sidebar"
        >
          ${icon.panelLeft}
        </button>
        <div class="separator" aria-hidden="true"></div>
        <oer-breadcrumb part="breadcrumb"></oer-breadcrumb>
        <button class="icon-btn" @click="${this.openSearch}" title="Search the site (⌘K)" aria-label="Search the site">
          ${icon.search}
        </button>
        <site-modal icon="icons:search" title="Search site" button-label="Search" @site-modal-click="${this._loadSearch}">
          <site-search></site-search>
        </site-modal>
        ${this._loggedIn ? html`<oer-command-search></oer-command-search>` : ""}
        ${this._renderPendingEdit()}
        ${this._book
          ? html`<button class="btn btn-outline reader-btn" @click="${() => this._enterReader()}" title="Read this book in Reader mode">
              ${icon.bookOpen}<span class="reader-label">Reader</span>
            </button>`
          : ""}
      </header>
    `;
  }

  // unsaved edits a reload left behind for this page (editor/recovery.js):
  // Edit content offers them back
  _renderPendingEdit() {
    const pending = this._loggedIn && !this.editMode ? pendingEdit(store.activeId) : null;
    return pending
      ? html`<button class="btn btn-outline pending-edit" title="Edit content to restore them" @click="${editPage}">
          <span>Unsaved edits from ${copyTime(pending)} · Edit content to restore</span>
        </button>`
      : "";
  }

  /**
   * The block at the top of the reading view and where it is on screen, as
   * editing begins, for the editing bar to keep it there and select it
   * (spec §7.2): { index, top }, its place among the page's blocks (past the
   * page-break) and its top; null on other pages.
   */
  _readingAnchor() {
    if (!this._showsCourseSite || !this._courseSite) return null;
    const bar = this.shadowRoot?.querySelector("oer-course-site")?.shadowRoot?.querySelector("header.bar");
    const below = bar ? bar.getBoundingClientRect().bottom : 0;
    const blocks = [...this.children].filter((el) => el.localName !== "page-break");
    const index = blocks.findIndex((el) => {
      const r = el.getBoundingClientRect();
      return r.height > 0 && r.bottom > below + 1;
    });
    return index < 0 ? null : { index, top: blocks[index].getBoundingClientRect().top };
  }

  // after editing (saved, or left): focus on Edit content, when it was
  // lost with the editor (spec §7.2)
  async _backToEditContent() {
    await this.updateComplete;
    for (let i = 0; i < 60 && !this.editMode; i++) {
      const frame = this.shadowRoot.querySelector("oer-course-site");
      const target = frame
        ? frame.shadowRoot?.querySelector("[data-edit-content]")
        : this.shadowRoot.querySelector('.page-header .menu-wrap [aria-haspopup="menu"]');
      if (target?.checkVisibility()) {
        let active = globalThis.document.activeElement;
        while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
        const lost = !active || active === globalThis.document.body || !active.isConnected || !active.checkVisibility() || active.localName === "hax-body";
        if (lost) target.focus({ preventScroll: true });
        return;
      }
      await new Promise((r) => requestAnimationFrame(r));
    }
  }

  // page-level actions, as in learning-materials' "more" menu. Everything
  // but "Edit page" proxies the active page-break's own action handlers
  // (its stock pencil menu is hidden by the editor skin).
  // (on a course site or OER Courses, in its bar: slot "page-menu", with
  // Style there at phone width, where the bar has no room for its button)
  renderPageMenu({ slot = null, microsite = false } = {}) {
    const pb = (method) => this._menuAction(() => this.querySelector("page-break")?.[method]?.());
    const item = (fn, iconTpl, label, extra = "") =>
      html`<button role="menuitem" class="${extra}" @click="${fn}">${iconTpl}${label}</button>`;
    return html`
      <div class="menu-wrap" slot="${slot || ""}">
        <button
          class="icon-btn"
          aria-haspopup="menu"
          aria-expanded="${this._pageMenuOpen}"
          aria-label="Page options"
          title="Page options"
          @click="${this._togglePageMenu}"
        >
          ${icon.chevronDown}
        </button>
        ${this._pageMenuOpen && !this._loggedIn
          ? html`<div class="menu" role="menu" @keydown="${this._menuKeys}">
              ${item(this._menuAction(() => embedDialog().show(this._embedItem)), icon.share, "Embed…")}
            </div>`
          : ""}
        ${this._pageMenuOpen && this._loggedIn
          ? html`<div class="menu" role="menu" @keydown="${this._menuKeys}">
              <button role="menuitem" ?disabled="${this._locked}" @click="${this._menuAction(editPage)}">
                ${icon.pencil}Edit content<kbd>${MOD}⇧E</kbd>
              </button>
              ${item(this._menuAction((opener) => pageDetails().show(store.activeId, { opener })), icon.details, "Page details")}
              ${microsite && this._courseSite
                ? item(this._menuAction((opener) => siteStyle().show(this._courseSite, { opener })), icon.palette, "Style", "phone-only")
                : ""}
              ${this._canEmbed ? item(this._menuAction(() => embedDialog().show(this._embedItem)), icon.share, "Embed…") : ""}
              ${item(this._menuAction(() => versionsDialog().show(store.activeId, { publish: true })), icon.history, "Versions…")}
              <div class="menu-sep" role="separator"></div>
              ${item(pb("_togglePublished"), this._published ? icon.eyeOff : icon.eye, this._published ? "Unpublish" : "Publish")}
              ${item(pb("_toggleLocked"), this._locked ? icon.lockOpen : icon.lock, this._locked ? "Unlock page" : "Lock page")}
              <div class="menu-sep" role="separator"></div>
              ${item(this._menuAction(() => deletePage().show(store.activeId)), icon.trash, "Delete page…", "danger")}
            </div>`
          : ""}
      </div>
    `;
  }

  // ?version=1.2.0 (links from the Decap site) opens that release's snapshot
  _followVersionParam(activeId) {
    const wanted = new URLSearchParams(globalThis.location.search).get("version");
    if (!wanted || !activeId) return;
    const release = versionsOf(activeId).find((v) => v.version === wanted);
    if (release?.snapshot) {
      globalThis.history.replaceState({}, "", release.snapshot.slug);
      globalThis.dispatchEvent(new PopStateEvent("popstate"));
    }
  }

  // the nearest page (the active one or an ancestor) whose type reads as a book
  _bookOf(activeId, items) {
    const types = contentTypes(items).types;
    const byId = new Map(items.map((i) => [i.id, i]));
    for (let cur = byId.get(activeId); cur; cur = byId.get(cur.parent)) {
      if (types.find((t) => t.id === cur.metadata?.pageType)?.reader) return cur;
    }
    return null;
  }

  renderBookHeader() {
    const b = this._book;
    return html`<div class="book-head">
      <a class="book-back" href="${store.homeLink || "./"}">${icon.chevronLeft}All pages</a>
      <a class="book-title" href="${b.slug}" aria-current="${store.activeId === b.id ? "page" : "false"}">${icon.book}<span>${b.title}</span></a>
      <label class="book-filter">
        ${icon.search}
        <input
          type="search"
          placeholder="Filter chapters…"
          aria-label="Filter chapters"
          .value="${this._bookFilter || ""}"
          @input="${(e) => (this._bookFilter = e.target.value)}"
        />
      </label>
    </div>`;
  }

  firstUpdated(changed) {
    super.firstUpdated?.(changed);
    // the host itself: it persists across re-renders and, embedded, is
    // exactly as tall as the page content
    if (this.embed) startEmbedReporting(this);
  }

  // Nav (page list) / Site (site-wide tools) tabs at the top of the sidebar
  renderSidebarTabs() {
    const tab = (id, label) => html`<button
      role="tab"
      id="tab-${id}"
      aria-selected="${this._sidebarTab === id}"
      aria-controls="panel-${id}"
      tabindex="${this._sidebarTab === id ? 0 : -1}"
      @click="${() => this._setSidebarTab(id)}"
    >
      ${label}
    </button>`;
    return html`<div
      class="sidebar-tabs"
      role="tablist"
      aria-label="Sidebar"
      @keydown="${(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        const next = this._sidebarTab === "nav" ? "site" : "nav";
        this._setSidebarTab(next);
        this.updateComplete.then(() => this.shadowRoot.getElementById(`tab-${next}`)?.focus());
      }}"
    >
      ${tab("nav", "Navigation")}${tab("site", "Site")}
    </div>`;
  }

  _setSidebarTab(id) {
    this._sidebarTab = id;
    try {
      globalThis.localStorage.setItem("oer-sidebar-tab", id);
    } catch {
      // not remembered without storage
    }
  }

  // this page on the published copy (its home when the page is a draft, so
  // not there yet); the copy updates when Publish to GitHub Pages runs
  _publishedHref() {
    try {
      return new URL(this._activeSlug ? `${this._activeSlug.replace(/\/$/, "")}/` : "", this._publishedUrl).href;
    } catch {
      return this._publishedUrl;
    }
  }

  // the account is a menu (shadcn NavUser): the published site, dashboard,
  // the welcome, About this CMS, the design system and log out
  renderUser() {
    const name = this._userName || "Signed in";
    return html`
      <div class="user-wrap">
        <button
          class="user-row"
          aria-haspopup="menu"
          aria-expanded="${!!this._userMenuOpen}"
          @click="${() => (this._userMenuOpen = !this._userMenuOpen)}"
        >
          <span class="avatar" aria-hidden="true">${this._userName ? name.slice(0, 2) : icon.user}</span>
          <span class="user-name">${name}</span>
          ${icon.chevronDown}
        </button>
        ${this._userMenuOpen
          ? html`<div class="menu user-menu" role="menu" aria-label="Account" @keydown="${this._userMenuKeys}">
              <div class="menu-label">${name}</div>
              ${this._publishedUrl
                ? html`<a role="menuitem" href="${this._publishedHref()}" target="_blank" rel="noopener">${icon.share}View published site</a>`
                : ""}
              <a role="menuitem" href="${stockUI()?.backLink ?? "/"}">${icon.layoutDashboard}Site dashboard</a>
              <button role="menuitem" @click="${() => ((this._userMenuOpen = false), welcome().show())}">${icon.mapIcon}Welcome and tour</button>
              ${cmsAbout()
                ? html`<button role="menuitem" @click="${() => ((this._userMenuOpen = false), openCmsAbout())}">${icon.info}About this CMS</button>`
                : ""}
              <a role="menuitem" href="${DESIGN_SYSTEM_URL}" target="_blank" rel="noopener">${icon.palette}Design system</a>
              <div class="menu-sep" role="separator"></div>
              <button role="menuitem" class="danger" @click="${() => ((this._userMenuOpen = false), logout())}">${icon.logOut}Log out</button>
            </div>`
          : ""}
      </div>
    `;
  }

  _userMenuKeys(e) {
    const items = [...this.shadowRoot.querySelectorAll('.user-menu [role="menuitem"]')];
    const i = items.indexOf(this.shadowRoot.activeElement);
    if (e.key === "Escape") {
      this._userMenuOpen = false;
      this.shadowRoot.querySelector(".user-row")?.focus();
    } else if (e.key === "ArrowDown") items[(i + 1) % items.length]?.focus();
    else if (e.key === "ArrowUp") items[(i - 1 + items.length) % items.length]?.focus();
    else return;
    e.preventDefault();
  }

  _togglePageMenu() {
    this._pageMenuOpen = !this._pageMenuOpen;
    if (this._pageMenuOpen) this.updateComplete.then(() => this.shadowRoot.querySelector('.menu [role="menuitem"]:not([disabled])')?.focus());
  }

  // the menu's button, which focus goes back to (Page details, Style)
  _pageMenuButton() {
    return this.shadowRoot.querySelector('.menu-wrap [aria-haspopup="menu"]');
  }

  _menuAction(fn) {
    return () => {
      this._pageMenuOpen = false;
      fn(this._pageMenuButton());
    };
  }

  _menuKeys(e) {
    const items = [...this.shadowRoot.querySelectorAll('.menu [role="menuitem"]')].filter((el) => el.checkVisibility());
    const i = items.indexOf(this.shadowRoot.activeElement);
    if (e.key === "Escape") {
      this._pageMenuOpen = false;
      this._pageMenuButton()?.focus();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
    }
  }

  toggleSidebar() {
    if (this.__mq.matches) {
      this.mobileOpen = !this.mobileOpen;
    } else {
      this.collapsed = !this.collapsed;
    }
  }

  _closeMobile() {
    this.mobileOpen = false;
  }

  // a book, for signed-in authors: its chapters in a table, to publish or
  // unpublish together (the table's own checkboxes and Publish bar)
  _renderBookChapters() {
    const b = this._bookChapters;
    if (!b || !b.total || !this._loggedIn || this.editMode || this.reader || this.embed) return "";
    const status = b.drafts ? `${b.drafts} of ${b.total} ${b.drafts === 1 ? "is a draft" : "are drafts"}` : `All ${b.total} published`;
    return html`<details class="book-chapters" ?open="${this._chaptersOpen}" @toggle="${(e) => (this._chaptersOpen = e.target.open)}">
      <summary>
        ${lucide("oer:list")}<span class="bc-title">Chapters</span><span class="bc-status ${b.drafts ? "has-drafts" : ""}">${status}</span>
      </summary>
      <p class="bc-note">Only signed-in authors see this. Tick chapters, then Publish or Unpublish them together.</p>
      ${this._chaptersOpen ? html`<oer-collection scope="descendants" view="table" controls="full" sort="order" per-page="100"></oer-collection>` : ""}
    </details>`;
  }

  toggleDark() {
    store.darkMode = !store.darkMode;
  }

  // Reader mode: for the book being read, until Exit
  _enterReader() {
    if (!this._book || this.editMode || this.embed) return;
    this.__readerBook = this._book.id;
    try {
      globalThis.sessionStorage.setItem("oer-reader-book", this._book.id);
    } catch {
      // without storage it lasts until the page reloads
    }
    this.reader = true;
    // the button pressed is gone with the top bar: Exit takes its place
    this.updateComplete.then(() => this.shadowRoot.querySelector("oer-reader-bar")?.updateComplete).then(() => {
      this.shadowRoot.querySelector("oer-reader-bar")?.shadowRoot?.querySelector(".exit")?.focus();
    });
  }

  _exitReader() {
    this.__readerBook = "";
    try {
      globalThis.sessionStorage.removeItem("oer-reader-book");
    } catch {
      // nothing stored
    }
    const wasReading = this.reader;
    this.reader = false;
    if (wasReading) this.updateComplete.then(() => this.shadowRoot.querySelector(".reader-btn")?.focus());
  }

  // a page colour not chosen yet follows the site's light or dark mode
  _effectiveReaderSettings() {
    const s = this._readerSettings;
    return { ...s, colour: s.colour || (this.dark ? "dark" : "light") };
  }

  _setReaderSettings(settings) {
    this._readerSettings = settings;
    saveReaderSettings(settings);
  }

  updated(changed) {
    super.updated?.(changed);
    // editing a page leaves Reader mode (it comes back on the next visit to the book)
    if (changed.has("editMode") && this.editMode && this.reader) this.reader = false;
    // HAX's editor draws a course site's page at the widths readers see
    // (blocks/course-site/cs-content.js): a mark on hax-body, never saved,
    // in place before editing starts
    const body = globalThis.HaxStore?.requestAvailability?.()?.activeHaxBody;
    body?.toggleAttribute("data-oer-microsite", !!this._courseSite && this._showsCourseSite);
    // While editing, the page is drawn in HAX's editor and the theme's own
    // copy of it (its light DOM) isn't shown, so blocks there can rest. The
    // mark is on the theme, where only that copy finds it with closest()
    // (the editor's is in h-a-x's shadow root); the event says it changed.
    if (changed.has("editMode") && !this.editMode && changed.get("editMode")) this._backToEditContent();
    if (changed.has("editMode")) {
      this.toggleAttribute("reader-copy-idle", !!this.editMode);
      globalThis.dispatchEvent(new CustomEvent("oer-reader-copy-idle", { detail: { idle: !!this.editMode } }));
    }
    // site.json's own page orders, and the page's details as editing
    // begins, for the save (see __beforeSave)
    if (changed.has("editMode") && this.editMode) {
      this.__detailsAtEntry = detailsIn(toJS(store.activeItemContent));
      fetch(new URL(`site.json?t=${Date.now()}`, globalThis.document.baseURI), { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((site) => (this.__storedOrders = new Map((site?.items || []).map((i) => [i.id, { order: i.order, parent: i.parent || null }]))))
        .catch(() => (this.__storedOrders = null));
    }
    if (changed.has("reader") || changed.has("_readerSettings") || changed.has("dark")) {
      const vars = this.reader ? readerVars(this._effectiveReaderSettings()) : {};
      for (const name of ["--reader-size", "--reader-measure", "--reader-leading", "--reader-font", "--reader-texture", "--reader-dim", "--reader-dim-muted", "--reader-dim-link"]) {
        if (vars[name]) this.style.setProperty(name, vars[name]);
        else this.style.removeProperty(name);
      }
      this.readerColour = this.reader ? this._effectiveReaderSettings().colour : "";
    }
  }

  async _loadSearch() {
    await import("@haxtheweb/haxcms-elements/lib/ui-components/site/site-search.js");
    setTimeout(() => {
      const field = globalThis.SimpleModal?.requestAvailability()
        ?.querySelector("site-search")
        ?.shadowRoot?.querySelector("simple-fields-field");
      field?.focus();
    }, 50);
  }

  openSearch() {
    this.shadowRoot.querySelector("site-modal")?.shadowRoot?.querySelector("#btn")?.click();
  }

  _onKeydown(e) {
    if (this.editMode) return;
    if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === "k") {
      e.preventDefault();
      this.openSearch();
    } else if (e.key === "Escape" && this.mobileOpen) {
      this.mobileOpen = false;
    } else if (this.reader && (e.key === "ArrowLeft" || e.key === "ArrowRight") && !e.altKey && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.defaultPrevented) {
      // ← and → turn the page, unless the keys belong to something focused
      // (a field, a control, a scrolling table or code block)
      const owns = 'input, textarea, select, dialog, audio, video, pre, table, [role="slider"], [role="tablist"], [role="radiogroup"], [role="menu"], [role="listbox"], [role="dialog"]';
      if (e.composedPath().some((el) => el.isContentEditable || el.matches?.(owns))) return;
      const link = this.shadowRoot.querySelector(e.key === "ArrowLeft" ? ".pager-link.prev" : ".pager-link.next");
      if (!link) return;
      e.preventDefault();
      link.click();
    }
  }
}
customElements.define(CustomOerDocsTheme.tag, CustomOerDocsTheme);
export { CustomOerDocsTheme };
