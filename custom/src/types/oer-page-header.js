/**
 * `oer-page-header` — the typed header under a page's title: the page's
 * type, its description, and every field its type marks "In header"
 * (difficulty, duration, learning objectives, prerequisites…), like the
 * item headers of learning-materials-decapcms. Signed-in authors also get
 * "Edit details", which opens oer-page-details.
 * @element oer-page-header
 */
import { html, css, LitElement } from "../lit.js";
import { store, autorun, toJS } from "@haxtheweb/haxcms-elements/lib/core/HAXCMSLitElementTheme.js";
import { LUCIDE_ICONS } from "../editor/lucide-icons.generated.js";
import { contentTypes, SYSTEM_TYPE, peopleOf, joinNames } from "./content-types.js";
import { isSnapshot, latestOf } from "../versions/versioning.js";
import { bookPrint } from "../books/oer-book-print.js";
import { exportHtmlZip, exportCommonCartridge } from "../books/book-export.js";
import { resolveLinks, isImage, fileLabel } from "./relations.js";
import { filePreview, previewKind } from "../ui/oer-file-preview.js";
import { inDevelopmentBadge, wipBadge, isWip, pathwayChipStyles } from "../pathways/pathway-model.js";
import { projectParts, activityContext, PROJECT_TYPE } from "../projects/project-model.js";
import { seriesParts, partContext, partVideo, duration, TUTORIAL_TYPE } from "../tutorials/series-model.js";
import { outlineViewer, canView } from "../ui/oer-outline-viewer.js";
import { SEQUENCE_TYPE, sequenceOf, indentOf, moduleWeekLabel } from "../lms/sequence-model.js";
import { cleanRichText } from "../ui/oer-text-editor.js";

// stored rich text (a sequence's own pages, its overviews) as nodes to render
const richText = (htmlText) => globalThis.document.createRange().createContextualFragment(cleanRichText(htmlText || ""));
import { sequenceExport } from "../lms/oer-sequence-export.js";
import { sequenceBuilder } from "../lms/oer-sequence-builder.js";
import { RUBRIC_TYPE, itemRubric, findRubric, rubricAt, isGradedItem } from "../rubrics/rubric-model.js";
import { rubricEditor } from "../rubrics/oer-rubric-editor.js";
import { siteForCourse, siteIsOn, siteSlug, setCourseSite } from "./course-site.js";
import { siteForBook, bookSiteIsOn, bookSiteSlug, setBookSite } from "./book-site.js";

const lucide = (name) =>
  html`<span class="lucide" aria-hidden="true" style="--src:url(&quot;${LUCIDE_ICONS[name] || ""}&quot;)"></span>`;

// a link's address as words: no protocol or "www.", %20 as spaces
const readableUrl = (v) => {
  try {
    return decodeURI(String(v)).replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
  } catch {
    return String(v);
  }
};
const hasValue = (v) => v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && !v.length);

class OerPageHeader extends LitElement {
  static get tag() {
    return "oer-page-header";
  }

  static get properties() {
    return {
      _item: { state: true },
      _types: { state: true },
      _exportOpen: { state: true },
      _exporting: { state: true },
      _rubricsOpen: { state: true }, // schedule items whose rubric is shown
      _siteSwitching: { state: true }, // "on" or "off" while the course site saves
    };
  }

  constructor() {
    super();
    this._item = null;
    this._types = [];
    this._rubricsOpen = new Set();
    this._siteSwitching = "";
  }

  connectedCallback() {
    super.connectedCallback();
    this.__dispose = autorun(() => {
      const item = toJS(store.activeItem);
      const items = toJS(store.manifest?.items) || [];
      Promise.resolve().then(() => {
        this._allItems = items;
        // the active item can lag a manifest reload; prefer the fresh copy
        this._item = (item && items.find((i) => i.id === item.id)) || item;
        this._types = contentTypes(items).types;
      });
    });
  }

  disconnectedCallback() {
    this.__dispose?.();
    super.disconnectedCallback();
  }

  static get styles() {
    return [pathwayChipStyles, css`
      :host {
        display: block;
        /* the page body may be justified; lists and tables read ragged-right */
        text-align: start;
      }
      :host([hidden]) {
        display: none;
      }
      .meta {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem;
        margin: 0 0 1rem;
      }
      .type {
        display: inline-flex;
        align-items: center;
        gap: 0.375rem;
        height: 1.5rem;
        padding: 0 0.625rem;
        border-radius: 999px;
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--primary);
        background: color-mix(in oklch, var(--primary) 10%, transparent);
        --simple-icon-height: 0.875rem;
        --simple-icon-width: 0.875rem;
      }
      .pill {
        display: inline-flex;
        align-items: center;
        gap: 0.375rem;
        height: 1.5rem;
        padding: 0 0.625rem;
        border: 1px solid var(--border);
        border-radius: 999px;
        font-size: 0.75rem;
        color: var(--muted-foreground);
      }
      .archived {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem;
        margin: 0 0 1rem;
        padding: 0.75rem 1rem;
        border: 1px solid color-mix(in srgb, oklch(0.62 0.15 70) 45%, transparent);
        border-radius: var(--radius-md);
        background: color-mix(in srgb, oklch(0.62 0.15 70) 10%, var(--background));
        font-size: 0.875rem;
      }
      .archived a {
        margin-left: auto;
        font-weight: 500;
        color: var(--link, var(--primary));
      }
      .pill b {
        font-weight: 500;
        color: var(--foreground);
      }
      .edit.start {
        background: var(--primary);
        color: var(--primary-foreground);
        font-weight: 500;
        text-decoration: none;
      }
      .edit.start:hover {
        background: color-mix(in srgb, var(--primary) 88%, black);
        color: var(--primary-foreground);
      }
      .rel,
      .att {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }
      .rel li,
      .att li {
        display: flex;
        align-items: center;
        gap: 0.625rem;
        --simple-icon-height: 1rem;
        --simple-icon-width: 1rem;
      }
      .rel simple-icon-lite,
      .noicon {
        flex: none;
        width: 1rem;
        color: var(--muted-foreground);
      }
      .rel-text {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        font-size: 0.9375rem;
        line-height: 1.4;
      }
      .rel-text small {
        font-size: 0.75rem;
        color: var(--muted-foreground);
      }
      .att img,
      .att .kind {
        flex: none;
        width: 4rem;
        height: 2.75rem;
        object-fit: cover;
        border-radius: var(--radius-sm);
        border: 1px solid var(--border);
        background: var(--muted);
      }
      .thumb {
        all: unset;
        flex: none;
        display: inline-flex;
        border-radius: var(--radius-sm);
        cursor: zoom-in;
      }
      .thumb:focus-visible,
      .name:focus-visible {
        outline: 2px solid var(--ring);
        outline-offset: 2px;
      }
      .thumb:hover img,
      .thumb:hover .kind {
        border-color: var(--ring);
      }
      .name {
        all: unset;
        cursor: pointer;
        text-align: start;
      }
      .name:hover b {
        text-decoration: underline;
        text-underline-offset: 2px;
      }
      .att .kind {
        display: grid;
        place-items: center;
        font-size: 0.6875rem;
        font-weight: 600;
        color: var(--muted-foreground);
      }
      .dl {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 2rem;
        height: 2rem;
        border-radius: var(--radius-md);
        color: var(--foreground);
      }
      .dl:hover {
        background: var(--accent);
      }
      .menu-wrap {
        position: relative;
      }
      .menu {
        position: absolute;
        right: 0;
        top: calc(100% + 0.25rem);
        z-index: 5;
        min-width: 14rem;
        padding: 0.25rem;
        border: 1px solid var(--border);
        border-radius: var(--radius-md);
        background: var(--popover, var(--background));
        box-shadow: 0 4px 12px rgb(0 0 0 / 0.1);
      }
      .menu button {
        all: unset;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        width: 100%;
        height: 2rem;
        padding: 0 0.5rem;
        border-radius: var(--radius-sm);
        font-size: 0.875rem;
        cursor: pointer;
      }
      .menu button:hover,
      .menu button:focus-visible {
        background: var(--accent);
      }
      .actions {
        margin-left: auto;
        display: inline-flex;
        gap: 0.25rem;
      }
      .edit {
        all: unset;
        display: inline-flex;
        align-items: center;
        gap: 0.375rem;
        height: 1.75rem;
        padding: 0 0.625rem;
        border-radius: var(--radius-md);
        font-size: 0.8125rem;
        color: var(--muted-foreground);
        cursor: pointer;
      }
      .edit:hover {
        background: var(--accent);
        color: var(--foreground);
      }
      .edit:focus-visible {
        outline: 2px solid var(--ring);
        outline-offset: 1px;
      }
      .lucide {
        flex: none;
        width: 0.875rem;
        height: 0.875rem;
        background: currentColor;
        -webkit-mask: var(--src) center / contain no-repeat;
        mask: var(--src) center / contain no-repeat;
      }
      .desc {
        margin: 0 0 1.25rem;
        text-align: start;
        font-size: 1.125rem;
        line-height: 1.6;
        color: var(--muted-foreground);
      }
      .blocks {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
        gap: 1rem;
        margin: 0 0 1.5rem;
      }
      .block {
        padding: 1rem 1.25rem;
        border: 1px solid var(--border);
        border-radius: var(--radius-lg);
        background: var(--card, var(--background));
        /* the page body may be justified; card lists read ragged-right */
        text-align: start;
      }
      .block h2 {
        margin: 0 0 0.5rem;
        font-size: 0.875rem;
        font-weight: 600;
        letter-spacing: normal;
      }
      /* the course site card: shadcn Switch beside its title */
      .site-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
      }
      .site-row h2 {
        margin: 0;
      }
      .site-note {
        margin: 0.5rem 0 0;
        font-size: 0.8125rem;
        line-height: 1.5;
        color: var(--muted-foreground);
      }
      .site-open {
        display: inline-flex;
        align-items: center;
        gap: 0.375rem;
        margin-top: 0.625rem;
        font-size: 0.875rem;
        font-weight: 500;
        color: var(--link, var(--primary));
      }
      .switch {
        position: relative;
        flex: none;
        box-sizing: border-box;
        width: 2.25rem;
        height: 1.25rem;
        padding: 0;
        border: 1px solid var(--input-border, var(--border));
        border-radius: 999px;
        background: var(--muted);
        cursor: pointer;
      }
      .switch[aria-checked="true"] {
        border-color: var(--primary);
        background: var(--primary);
      }
      .switch[aria-disabled="true"] {
        opacity: 0.6;
        cursor: progress;
      }
      .switch .knob {
        position: absolute;
        top: 0.0625rem;
        left: 0.0625rem;
        width: 1rem;
        height: 1rem;
        border-radius: 999px;
        background: var(--background);
        box-shadow: 0 1px 2px rgb(0 0 0 / 0.2);
        transition: transform 0.15s ease;
      }
      .switch[aria-checked="true"] .knob {
        transform: translateX(1rem);
      }
      .switch:focus-visible {
        outline: 2px solid var(--ring);
        outline-offset: 2px;
      }
      @media (prefers-reduced-motion: reduce) {
        .switch .knob {
          transition: none;
        }
      }
      .steps h3 {
        margin: 0.75rem 0 0.25rem;
        font-size: 0.75rem;
        font-weight: 600;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--muted-foreground);
      }
      .steps h2 + h3 {
        margin-top: 0;
      }
      .steps ul {
        list-style: none;
        padding: 0;
      }
      .steps li {
        display: flex;
        align-items: baseline;
        gap: 0.5rem;
        padding: 0.125rem 0;
      }
      .steps .num {
        flex: none;
        display: inline-grid;
        place-items: center;
        min-width: 1.375rem;
        height: 1.375rem;
        border: 1px solid var(--border);
        border-radius: 999px;
        font-size: 0.75rem;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
      }
      .steps simple-icon-lite,
      .steps .noicon {
        flex: none;
        width: 1.375rem;
        --simple-icon-width: 0.875rem;
        --simple-icon-height: 0.875rem;
        color: var(--muted-foreground);
        align-self: center;
      }
      .steps small {
        color: var(--muted-foreground);
        font-size: 0.75rem;
      }
      .schedule h3 .when {
        margin-left: 0.5rem;
        font-size: 0.75rem;
        font-weight: 500;
        color: var(--muted-foreground);
      }
      /* a module's overview, and the sequence's own pages: open in place */
      .seq-text {
        margin: 0.25rem 0 0.5rem;
        border: 1px solid var(--border);
        border-radius: var(--radius-md);
        font-size: 0.875rem;
      }
      .seq-text > summary {
        list-style: none;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        min-height: 2rem;
        padding: 0.25rem 0.625rem;
        border-radius: calc(var(--radius-md) - 1px);
        font-weight: 500;
        cursor: pointer;
      }
      .seq-text > summary::-webkit-details-marker {
        display: none;
      }
      .seq-text > summary:hover {
        background: var(--accent);
      }
      .seq-text > summary:focus-visible {
        outline: 2px solid var(--ring);
        outline-offset: 2px;
      }
      .seq-text > summary .lucide {
        color: var(--muted-foreground);
      }
      .seq-text[open] > summary .lucide {
        transform: rotate(90deg);
      }
      .seq-text > summary small {
        font-weight: 400;
      }
      .seq-text:not(.inline)[open] > summary {
        border-bottom: 1px solid var(--border);
        border-radius: calc(var(--radius-md) - 1px) calc(var(--radius-md) - 1px) 0 0;
      }
      .seq-text:not(.inline) > .seq-body {
        padding: 0.625rem 0.75rem 0.25rem 2rem;
      }
      /* a sequence page in the list: its chevron in the icon column */
      .steps li.text-item {
        display: block;
      }
      .seq-text.inline {
        margin: 0;
        border: 0;
      }
      .seq-text.inline > summary {
        min-height: 1.75rem;
        padding: 0 0.375rem 0 0;
      }
      .seq-text.inline > summary .lucide {
        margin: 0 0.25rem;
      }
      .seq-text.inline > .seq-body {
        margin: 0.25rem 0 0.5rem 1.875rem;
        padding: 0.5rem 0 0.25rem 0.875rem;
        border-left: 2px solid var(--border);
      }
      /* the text inside: the schedule's list and heading styles don't apply */
      .steps .seq-body :is(p, ul, ol, blockquote) {
        margin: 0 0 0.5rem;
      }
      .steps .seq-body :is(ul, ol) {
        list-style: revert;
        padding-left: 1.25rem;
      }
      .steps .seq-body :is(ul, ol) :is(ul, ol) {
        margin: 0.25rem 0 0;
      }
      .steps .seq-body li {
        display: list-item;
        padding: 0;
      }
      .steps .seq-body li + li {
        margin-top: 0.125rem;
      }
      .steps .seq-body :is(h3, h4) {
        margin: 0.75rem 0 0.25rem;
        font-size: 0.875rem;
        font-weight: 600;
        letter-spacing: normal;
        text-transform: none;
        color: var(--foreground);
      }
      .steps .seq-body blockquote {
        padding-left: 0.75rem;
        border-left: 2px solid var(--border);
        color: var(--muted-foreground);
      }
      .seq-text .note {
        color: var(--muted-foreground);
        font-size: 0.8125rem;
      }
      .schedule h3 {
        margin: 0.875rem 0 0.25rem;
        font-size: 0.8125rem;
        letter-spacing: normal;
        text-transform: none;
        color: var(--foreground);
      }
      .schedule .grading {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.375rem;
        margin: 0 0 0.25rem;
        font-size: 0.8125rem;
        color: var(--muted-foreground);
      }
      /* an item's rubric: named after its note, opened below it */
      .schedule li.with-rubric {
        flex-wrap: wrap;
      }
      .rubric-toggle {
        all: unset;
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        padding: 0 0.375rem;
        border-radius: var(--radius-sm);
        font-size: 0.75rem;
        color: var(--muted-foreground);
        cursor: pointer;
      }
      .rubric-toggle:hover {
        color: var(--foreground);
        background: var(--accent);
      }
      .rubric-toggle:focus-visible {
        outline: 2px solid var(--ring);
        outline-offset: 1px;
      }
      .rubric-toggle[aria-expanded="true"] .lucide {
        transform: rotate(90deg);
      }
      .schedule .no-rubric {
        color: var(--destructive);
      }
      .item-rubric {
        flex-basis: 100%;
        padding-left: 1.875rem;
      }
      .item-rubric oer-rubric {
        margin: 0.375rem 0 0.75rem;
      }
      .schedule li.sub {
        padding-top: 0.25rem;
        padding-left: 1.875rem;
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--muted-foreground);
      }
      .schedule .empty {
        margin: 0;
        font-size: 0.875rem;
        color: var(--muted-foreground);
      }
      .sr {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      .pill a {
        font-weight: 600;
        color: inherit;
      }
      .block ul {
        margin: 0;
        padding-left: 1.125rem;
        font-size: 0.9375rem;
        line-height: 1.6;
      }
      .block p {
        margin: 0;
        font-size: 0.9375rem;
        line-height: 1.6;
      }
      img {
        display: block;
        max-width: 100%;
        border-radius: var(--radius-md);
      }
      a {
        color: var(--link, var(--primary));
      }
    `];
  }

  // linked pages (prerequisites, resources…): type icon, title, type, version
  _renderLinks(value) {
    // unpublished pages (e.g. a quiz under review) are listed for authors only
    const links = resolveLinks(value, this._allItems || []).filter((l) => store.isLoggedIn || l.item?.metadata?.published !== false);
    return html`<ul class="rel">
      ${links.map((l) => {
        const type = this._types.find((t) => t.id === l.item?.metadata?.pageType);
        return html`<li>
          ${type?.icon ? html`<simple-icon-lite icon="${type.icon}"></simple-icon-lite>` : html`<span class="noicon"></span>`}
          <span class="rel-text">
            ${l.item ? html`<a href="${l.href}">${l.title}</a>` : html`<em>Missing page</em>`}
            <small>${[type?.label, l.version ? `v${l.version}` : ""].filter(Boolean).join(" · ")}</small>
          </span>
        </li>`;
      })}
    </ul>`;
  }

  // a project's steps, grouped by stage, with its supporting pages in place
  _renderSteps(projectId) {
    const parts = projectParts(projectId, this._allItems || []).filter((p) => store.isLoggedIn || p.item.metadata?.published !== false);
    if (!parts.some((p) => p.activity)) return "";
    const groups = [];
    for (const p of parts) {
      if (!groups.length || groups.at(-1).stage !== p.stage) groups.push({ stage: p.stage, parts: [] });
      groups.at(-1).parts.push(p);
    }
    return html`<section class="block steps" aria-labelledby="steps-h">
      <h2 id="steps-h">Project steps</h2>
      ${groups.map(
        (g) => html`${g.stage ? html`<h3>${g.stage}</h3>` : ""}
          <ul role="list">
            ${g.parts.map((p) => {
              const type = this._types.find((t) => t.id === p.item.metadata?.pageType);
              return html`<li class="${p.activity ? "" : "support"}">
                ${p.activity
                  ? html`<span class="num" aria-hidden="true">${p.step}</span><span class="sr">Step ${p.step}: </span>`
                  : type?.icon
                    ? html`<simple-icon-lite icon="${type.icon}"></simple-icon-lite>`
                    : html`<span class="noicon"></span>`}
                <a href="${p.item.slug}">${p.item.title}</a>
                ${p.activity ? "" : html`<small>${type?.label || "Page"}</small>`}
              </li>`;
            })}
          </ul>`,
      )}
    </section>`;
  }

  // a tutorial series: its parts, numbered, with each video's length
  _renderParts(seriesId) {
    const parts = seriesParts(seriesId, this._allItems || []).filter((p) => store.isLoggedIn || p.item.metadata?.published !== false);
    if (!parts.length) return "";
    return html`<section class="block steps" aria-labelledby="parts-h">
      <h2 id="parts-h">Parts</h2>
      <ul role="list">
        ${parts.map((p) => {
          const v = partVideo(p.item);
          return html`<li>
            <span class="num" aria-hidden="true">${p.part}</span><span class="sr">Part ${p.part}: </span>
            <a href="${p.item.slug}">${p.item.title}</a>
            ${p.item.metadata?.oerVideoSource?.by ? html`<small>by ${p.item.metadata.oerVideoSource.by}</small>` : ""}
            ${v?.duration ? html`<small>${duration(v.duration)}</small>` : ""}
          </li>`;
        })}
      </ul>
    </section>`;
  }

  // a course sequence: its grade groups, then each module and what's in it
  _renderSchedule(page) {
    const seq = sequenceOf(page);
    const byId = new Map((this._allItems || []).map((i) => [i.id, i]));
    if (!seq.modules.length) {
      return store.isLoggedIn ? html`<section class="block steps schedule"><h2>Schedule</h2><p class="empty">No modules yet. Use Edit sequence to build it.</p></section>` : "";
    }
    const note = (it, p) => {
      const graded = it.graded !== false && it.points;
      if (it.as === "assignment") return ["Assignment", graded ? `${it.points} pts` : "", it.due?.week ? `due week ${it.due.week}` : "", it.peerReviews ? "peer review" : "", it.groupSet ? "group" : ""].filter(Boolean).join(" · ");
      if (it.as === "discussion") return [graded ? "Graded discussion" : "Discussion", graded ? `${it.points} pts` : "", it.due?.week ? `week ${it.due.week}` : ""].filter(Boolean).join(" · ");
      if (it.as === "quiz") return it.quizType === "graded" ? "Graded quiz" : "Practice quiz";
      if (it.as === "link") return "Link";
      if (it.as === "file") return "File";
      return this._types.find((t) => t.id === p.metadata?.pageType)?.label || "Page";
    };
    return html`<section class="block steps schedule" aria-labelledby="sched-h">
      <h2 id="sched-h">Schedule</h2>
      ${seq.groups.length
        ? html`<p class="grading"><span>Grading</span>${seq.groups.map((g) => html`<span class="pill">${g.name} <b>${g.weight}%</b></span>`)}</p>`
        : ""}
      ${seq.modules.map(
        (m) => html`<h3>${m.title}${/\bweeks?\s*\d/i.test(m.title) ? "" : html`<small class="when">${moduleWeekLabel(m)}</small>`}</h3>
          ${m.overview
            ? html`<details class="seq-text">
                <summary>${lucide("oer:chevron-right")}<span>${m.overview.title || `${m.title}: To do`}</span></summary>
                <div class="seq-body">
                  ${m.overview.mode === "written" ? richText(m.overview.html) : html`${m.overview.note ? richText(m.overview.note) : ""}<p class="note">The week's items and due dates are listed here when the sequence is exported for a term.</p>`}
                </div>
              </details>`
            : ""}
          <ul role="list">
            ${(m.items || []).map((it) => {
              const pad = `padding-left: ${indentOf(it) * 1.25}rem`;
              if (it.header) return html`<li class="sub" style="${`padding-left: ${1.875 + indentOf(it) * 1.25}rem`}">${it.header}</li>`;
              // a page the sequence holds: open it here
              if (it.as === "text") {
                return html`<li class="text-item" style="${pad}">
                  <details class="seq-text inline">
                    <summary>${lucide("oer:chevron-right")}<span>${it.title || "Page"}</span><small>Page</small></summary>
                    <div class="seq-body">${richText(it.html)}</div>
                  </details>
                </li>`;
              }
              if (it.as === "url") {
                return /^https?:\/\//.test(it.url || "")
                  ? html`<li style="${pad}"><span class="noicon"></span><a href="${it.url}" target="_blank" rel="noopener noreferrer">${it.title || it.url}</a><small>Link</small></li>`
                  : "";
              }
              const p = byId.get(it.page);
              if (!p) return "";
              const type = this._types.find((t) => t.id === p.metadata?.pageType);
              // pages not yet published are listed, not linked, for visitors
              const open = store.isLoggedIn || p.metadata?.published !== false;
              // the rubric it's graded with (its own, or its page's), shown
              // on request with this item's points
              const graded = isGradedItem(it) && Number(it.points) > 0;
              const r = graded ? itemRubric(it, p) : null;
              const rubric = r?.ref ? findRubric(this._allItems || [], r.ref) || rubricAt(this._allItems || [], r.ref, r.version).page : null;
              const key = `${m.id}:${(m.items || []).indexOf(it)}`;
              const shown = rubric && this._rubricsOpen.has(key);
              const toggle = () => {
                const next = new Set(this._rubricsOpen);
                if (next.has(key)) next.delete(key);
                else next.add(key);
                this._rubricsOpen = next;
              };
              return html`<li class="${rubric ? "with-rubric" : ""}" style="${pad}">
                ${type?.icon ? html`<simple-icon-lite icon="${type.icon}"></simple-icon-lite>` : html`<span class="noicon"></span>`}
                ${open ? html`<a href="${p.slug}">${it.title || p.title}</a>` : html`<span>${it.title || p.title}</span>`}
                <small>${note(it, p)}</small>
                ${rubric
                  ? html`<button class="rubric-toggle" aria-expanded="${shown ? "true" : "false"}" @click="${toggle}">${lucide("oer:chevron-right")}${rubric.metadata?.oerSnapshotTitle || rubric.title}</button>`
                  : graded && store.isLoggedIn
                    ? html`<small class="no-rubric">No rubric</small>`
                    : ""}
                ${shown ? html`<div class="item-rubric"><oer-rubric rubric-id="${r.ref}" version="${r.version || ""}" points="${it.points}"></oer-rubric></div>` : ""}
              </li>`;
            })}
          </ul>`,
      )}
    </section>`;
  }

  // attachments: thumbnail or file kind, title, description, download / open
  // the thumbnail and title open a preview (lightbox for images; PDF,
  // video, audio, text, 3D and Word viewers) when the file type has one
  _renderFiles(value) {
    const rows = (Array.isArray(value) ? value : []).filter((r) => r?.url);
    const previewable = rows.filter((r) => previewKind(r.url));
    return html`<ul class="att">
      ${rows.map((r) => {
        const external = /^https?:\/\//i.test(r.url) && !r.url.startsWith(globalThis.location.origin);
        const name = r.title || r.url.split("/").pop();
        const thumb = isImage(r.url) ? html`<img src="${r.url}" alt="" loading="lazy" />` : html`<span class="kind">${fileLabel(r.url)}</span>`;
        const preview = previewKind(r.url) ? () => filePreview().show(previewable, previewable.indexOf(r)) : null;
        return html`<li>
          ${preview
            ? html`<button class="thumb" aria-label="Preview ${name}" title="Preview" @click="${preview}">${thumb}</button>`
            : thumb}
          <span class="rel-text"
            >${preview ? html`<button class="name" @click="${preview}"><b>${name}</b></button>` : html`<b>${name}</b>`}${r.description
              ? html`<small>${r.description}</small>`
              : ""}</span
          >
          <a class="dl" href="${r.url}" ?download="${!external}" target="${external ? "_blank" : ""}" rel="${external ? "noopener noreferrer" : ""}" aria-label="${external ? "Open" : "Download"} ${r.title || "file"}">
            ${lucide(external ? "icons:open-in-new" : "icons:file-download")}
          </a>
        </li>`;
      })}
    </ul>`;
  }

  async _export(kind, item) {
    this._exportOpen = false;
    if (kind === "print") return bookPrint().show(item.id);
    this._exporting = true;
    try {
      if (kind === "html") await exportHtmlZip(item.id);
      else await exportCommonCartridge(item.id);
    } finally {
      this._exporting = false;
    }
  }

  _short(f, v) {
    if (f.kind === "people") return joinNames(peopleOf(v).map((p) => p.name));
    if (Array.isArray(v)) return v.map((x) => this._short(f, x)).join(", ");
    if (f.kind === "boolean") return v ? "Yes" : "No";
    if (f.kind === "select") return (f.options || []).find((o) => o.value === v)?.label || v;
    if (f.kind === "date") {
      const d = new Date(v);
      return Number.isNaN(d.getTime()) ? v : d.toLocaleDateString();
    }
    return v;
  }

  // the switch card for a page's own site: a course's (types/course-site.js)
  // or a book's (types/book-site.js). Readers get a link while it's on;
  // authors the switch that turns it on and off, and a preview while it's off
  _siteCard({ key, label, site, on, where, made, visit, toggle }) {
    if (!store.isLoggedIn && !on) return "";
    const link = on
      ? html`<a class="site-open" href="${site.slug}">${visit}${lucide("oer:arrow-right", "sm")}</a>`
      : site && store.isLoggedIn
        ? html`<a class="site-open" href="${site.slug}">Preview the ${label.toLowerCase()}${lucide("oer:arrow-right", "sm")}</a>`
        : "";
    if (!store.isLoggedIn) return html`<section class="block site-card"><h2>${label}</h2>${link}</section>`;
    const switching = this._siteSwitching;
    const shown = switching ? switching === "on" : on;
    const note = switching
      ? `Turning ${switching}…`
      : on
        ? `On: readers can see it at ${where}. Turning it off hides it and keeps it.`
        : site
          ? `Off: only signed-in authors can see it. Turning it on shows it again at ${where}.`
          : `Off. Turning it on makes ${made} at ${where}.`;
    return html`<section class="block site-card">
      <div class="site-row">
        <h2 id="${key}-label">${label}</h2>
        <button
          class="switch"
          role="switch"
          aria-checked="${shown ? "true" : "false"}"
          aria-labelledby="${key}-label"
          aria-describedby="${key}-note"
          aria-disabled="${switching ? "true" : "false"}"
          @click="${async () => {
            if (this._siteSwitching) return;
            this._siteSwitching = on ? "off" : "on";
            try {
              await toggle(!on);
            } finally {
              this._siteSwitching = "";
            }
          }}"
        >
          <span class="knob"></span>
        </button>
      </div>
      <p class="site-note" id="${key}-note" aria-live="polite">${note}</p>
      ${switching ? "" : link}
    </section>`;
  }

  _renderCourseSite(course) {
    const site = siteForCourse(course, this._allItems);
    return this._siteCard({
      key: "course-site",
      label: "Course site",
      site,
      on: siteIsOn(site),
      where: `/${site?.slug || siteSlug(course)}`,
      made: "a page that introduces this course to students",
      visit: "Visit the course site",
      toggle: (on) => setCourseSite(course, on, this._allItems),
    });
  }

  _renderBookSite(book) {
    const site = siteForBook(book, this._allItems);
    return this._siteCard({
      key: "book-site",
      label: "Book site",
      site,
      on: bookSiteIsOn(site),
      where: `/${site?.slug || bookSiteSlug(book)}`,
      made: "the book on its own, to send to readers, with PDF and EPUB downloads,",
      visit: "Read the book site",
      toggle: (on) => setBookSite(book, on, this._allItems),
    });
  }

  render() {
    // a linked chapter (oer-include page in a book) shows its source's
    // description and fields
    const own = this._item;
    const refId = own?.metadata?.oerRef?.page;
    const source = refId ? (this._allItems || []).find((i) => i.id === refId) : null;
    const item = source ? { ...own, description: own.description || source.description, metadata: { ...own.metadata, oerFields: source.metadata?.oerFields || {} } } : own;
    const typeId = item?.metadata?.pageType;
    if (!item || typeId === SYSTEM_TYPE) return html``;
    const type = this._types.find((t) => t.id === typeId);
    const values = item.metadata?.oerFields || {};
    const shown = (type?.fields || []).filter((f) => f.header && hasValue(values[f.name]));
    // short values become pills beside the type; lists, long text and
    // images get their own card
    const pills = shown.filter((f) => ["text", "number", "select", "boolean", "date", "people"].includes(f.kind));
    const blocks = shown.filter((f) => !pills.includes(f));
    const snapshot = isSnapshot(item);
    const latest = snapshot ? latestOf(item, this._allItems) : null;
    const version = item.metadata?.version;
    // Embed and Page details live in the theme's page menu
    // the version is shown in the page footer; an archived copy still says
    // so up here
    if (!type && !snapshot) return html``;
    // an activity: its place in its project; a project: its steps
    const subject = source || own;
    const step = activityContext(subject, this._allItems);
    // a tutorial series' part: its place in the series
    const part = partContext(subject, this._allItems);
    // a rubric page: its rubric (the same block pages show it with)
    const siteCard = snapshot ? "" : typeId === "oer:course" ? this._renderCourseSite(subject) : typeId === "oer:book" ? this._renderBookSite(subject) : "";
    const steps =
      typeId === PROJECT_TYPE
        ? this._renderSteps(subject.id)
        : typeId === TUTORIAL_TYPE
          ? this._renderParts(subject.id)
        : typeId === SEQUENCE_TYPE
          ? this._renderSchedule(subject)
          : typeId === RUBRIC_TYPE
            ? html`<oer-rubric rubric-id="${own.id}"></oer-rubric>`
            : "";
    return html`
      ${snapshot && latest
        ? html`<div class="archived" role="status">
            ${lucide("icons:history")}
            <span>You're viewing version ${version} of <b>${latest.title}</b>, as released.</span>
            <a href="${latest.slug}">See the latest version</a>
          </div>`
        : ""}
      <div class="meta">
        ${type ? html`<span class="type">${type.icon ? html`<simple-icon-lite icon="${type.icon}"></simple-icon-lite>` : ""}${type.label}</span>` : ""}
        ${values.placeholder ? inDevelopmentBadge("md") : ""}
        ${isWip(own) ? wipBadge("md") : ""}
        ${step
          ? html`<span class="pill">Step <b>${step.step} of ${step.total}</b></span>
              ${step.stage ? html`<span class="pill">Stage <b>${step.stage}</b></span>` : ""}
              <span class="pill">Part of <a href="${step.project.slug}">${step.project.title}</a></span>`
          : ""}
        ${part
          ? html`<span class="pill">Part <b>${part.part} of ${part.total}</b></span>
              <span class="pill">Part of <a href="${part.series.slug}">${part.series.title}</a></span>`
          : ""}
        ${pills.map((f) => html`<span class="pill">${f.kind === "people" && f.name === "authors" ? "By" : f.label} <b>${this._short(f, values[f.name])}</b></span>`)}
        <span class="actions">
          ${typeId === SEQUENCE_TYPE
            ? html`<button class="edit start" @click="${() => sequenceExport().show(subject)}">${lucide("hax:module")}Export to Canvas</button>
                ${store.isLoggedIn ? html`<button class="edit" @click="${() => sequenceBuilder().show(subject.id)}">${lucide("icons:create")}Edit sequence</button>` : ""}`
            : ""}
          ${typeId === RUBRIC_TYPE && store.isLoggedIn && !snapshot
            ? html`<button class="edit start" @click="${() => rubricEditor().show(subject.id)}">${lucide("icons:create")}Edit rubric</button>`
            : ""}
          ${canView(own, this._allItems)
            ? html`<button class="edit" aria-label="Open ${item.title} in the viewer" @click="${() => outlineViewer().show(own.id)}">${lucide("oer:eye")}Viewer</button>`
            : ""}
          ${type?.reader
            ? html`<button class="edit start" @click="${() => globalThis.dispatchEvent(new CustomEvent("oer-reader"))}">${lucide("hax:lesson")}Reader mode</button>
                <span class="menu-wrap">
                  <button class="edit" aria-haspopup="menu" aria-expanded="${!!this._exportOpen}" @click="${() => (this._exportOpen = !this._exportOpen)}">
                    ${lucide("icons:file-download")}${this._exporting ? "Exporting…" : "Export"}
                  </button>
                  ${this._exportOpen
                    ? html`<div class="menu" role="menu" @keydown="${(e) => e.key === "Escape" && (this._exportOpen = false)}">
                        <button role="menuitem" @click="${() => this._export("print", item)}">${lucide("icons:print")}Print / PDF</button>
                        <button role="menuitem" @click="${() => this._export("html", item)}">${lucide("hax:file-html")}HTML (.zip)</button>
                        <button role="menuitem" @click="${() => this._export("cc", item)}">${lucide("hax:module")}Common Cartridge (.imscc)</button>
                      </div>`
                    : ""}
                </span>`
            : ""}
        </span>
      </div>
      ${type && item.description ? html`<p class="desc">${item.description}</p>` : ""}
      ${steps ? html`<div class="blocks">${steps}</div>` : ""}
      ${blocks.length || siteCard
        ? html`<div class="blocks">
            ${siteCard}
            ${blocks.map((f) => {
              const v = values[f.name];
              return html`<section class="block">
                <h2>${f.label}</h2>
                ${f.kind === "relation"
                  ? this._renderLinks(v)
                  : f.kind === "files"
                    ? this._renderFiles(v)
                    : f.kind === "list"
                  ? html`<ul>${(Array.isArray(v) ? v : [v]).map((x) => html`<li>${x}</li>`)}</ul>`
                  : f.kind === "image"
                    ? html`<img src="${v}" alt="${values[`${f.name}Alt`] || ""}" />`
                    : f.kind === "url"
                      ? html`<p><a href="${v}">${readableUrl(v)}</a></p>`
                      : html`<p>${v}</p>`}
              </section>`;
            })}
          </div>`
        : ""}
    `;
  }
}
customElements.define(OerPageHeader.tag, OerPageHeader);
