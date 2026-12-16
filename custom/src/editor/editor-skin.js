/**
 * Per-tag shadow-root styles that re-skin HAX's editor chrome as shadcn/ui.
 * Registered through shadow-styles.js. Keys are comma-separated tag names.
 *
 * Every editor surface also gets `noMotion`: the user asked for no
 * decorative animation, and several of these elements ignore
 * prefers-reduced-motion.
 */
import { css, unsafeCSS } from "../lit.js";
import { LUCIDE_ICONS } from "./lucide-icons.generated.js";

const noMotion = css`
  *,
  *::before,
  *::after {
    animation: none !important;
    transition: none !important;
    scroll-behavior: auto !important;
  }
`;

// every HAXcms admin dialog / dashboard rendered inside simple-modal
const DIALOG_TAGS = [
  "haxcms-appearance-admin-dialog",
  "haxcms-content-admin-dialog",
  "haxcms-files-admin-dialog",
  "haxcms-outline-editor-dialog",
  "haxcms-page-revisions-dialog",
  "haxcms-seo-admin-dialog",
  "haxcms-site-dashboard",
  "haxcms-site-details-dialog",
  "haxcms-site-import-export-dashboard",
  "haxcms-site-settings-dashboard",
  "haxcms-views-admin-dialog",
  "hax-confirm-dialog",
  "haxcms-about-dialog-ui",
  "haxcms-allowed-blocks-ui",
  "haxcms-editor-settings-dialog-ui",
  "haxcms-site-platform-ui",
  "haxcms-theme-preview-panel",
  "haxcms-page-get-started",
].join(",");

// tags that make up the logged-in editing UI
const EDITOR_TAGS = [
  "haxcms-site-editor-ui",
  "app-hax-top-bar",
  "app-hax-user-menu",
  "app-hax-user-menu-button",
  "simple-toolbar-button",
  "simple-toolbar-menu",
  "simple-toolbar-menu-item",
  "simple-modal",
  "simple-modal-template",
  "simple-popover",
  "simple-tooltip",
  "hax-tray",
  "hax-tray-button",
  "hax-gizmo-browser",
  "hax-stax-browser",
  "hax-map",
  "hax-view-source",
  "hax-gizmo-browser",
  "hax-picker",
  "hax-app-picker",
  "hax-cancel-dialog",
  "hax-plate-context",
  "hax-toolbar",
  "hax-toolbar-item",
  "hax-toolbar-menu",
  "hax-context-item",
  "hax-context-item-menu",
  "hax-text-editor-toolbar",
  "hax-text-editor-button",
  "rich-text-editor-toolbar",
  "rich-text-editor-button",
  "super-daemon",
  "super-daemon-ui",
  "super-daemon-row",
  "super-daemon-search",
  "simple-fields",
  "simple-fields-field",
  "simple-fields-tabs",
  "simple-fields-fieldset",
  "haxcms-outline-editor-dialog",
  "outline-designer",
  "haxcms-site-dashboard",
  "haxcms-page-revisions-dialog",
  "hax-body",
  "simple-toast-el",
  "rpg-character-toast",
  "haxcms-toast",
  "a11y-collapse",
  "simple-fields-container",
  "simple-fields-url-combo",
  "simple-fields-tag-list",
  "page-break",
  "simple-context-menu",
  "simple-tooltip",
  "d-d-d-sample",
  "hax-plate-context",
  "simple-picker",
  "hax-map",
  "hax-view-source",
  "hax-gizmo-browser",
  "hax-stax-browser",
  "simple-popover",
  "simple-popover-manager",
  "hax-element-demo",
  "hax-tray-upload",
  "hax-upload-field",
  "simple-file-upload",
  "simple-button-grid",
  "simple-popover-selection",
  "outline-designer",
].join(",") + "," + DIALOG_TAGS;

// shadcn Button variants, shared by dialog sheets and the light-DOM rule
export const buttonVariants = `
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  height: 2.25rem;
  padding: 0 1rem;
  font-family: var(--font-sans);
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1;
  text-transform: none;
  letter-spacing: normal;
  border: 0;
  border-radius: var(--radius-md);
  box-shadow: none;
  cursor: pointer;
`;

// shared shadcn primitives
const focusRing = css`
  outline: 2px solid var(--ring);
  outline-offset: 2px;
`;

// HAX's admin colours (--hax-ui-*), which each part of the command dialog
// sets again for itself, pointed at our tokens. Each part also takes its
// colour scheme from --hax-ui-color-scheme, which HAX writes as "dark" into
// the dialog's style attribute: they follow the site's light or dark mode
// instead (important here outranks the attribute)
const DAEMON_COLOURS = css`
  :host {
    color-scheme: inherit !important;
      --hax-ui-surface: var(--popover);
      --hax-ui-sunken: var(--popover);
      --hax-ui-text: var(--popover-foreground);
      --hax-ui-text-muted: var(--muted-foreground);
      --hax-ui-line: var(--border);
      --hax-ui-line-strong: var(--input-border);
      --hax-ui-line-float: var(--border);
      --hax-ui-hover: var(--accent);
      --hax-ui-control-hover: var(--accent);
      --hax-ui-selected: var(--accent);
      --hax-ui-pressed: var(--accent);
      --hax-ui-primary: var(--primary);
      --hax-ui-primary-hover: color-mix(in oklab, var(--primary) 90%, var(--foreground));
      --hax-ui-on-primary: var(--primary-foreground);
      --hax-ui-accent: var(--primary);
      --hax-ui-accent-strong: var(--primary);
      --hax-ui-accent-soft: var(--muted);
      --hax-ui-accent-text: var(--foreground);
      --hax-ui-on-accent: var(--primary-foreground);
      --hax-ui-focus: var(--ring);
      --hax-ui-titlebar: var(--popover);
      --hax-ui-on-titlebar: var(--popover-foreground);
      --hax-ui-font-family: var(--font-sans);
      --hax-ui-admin-font-family: var(--font-sans);
      --hax-ui-admin-font-size: 0.875rem;
      --hax-ui-admin-font-size-xs: 0.75rem;
      --hax-ui-radius: var(--radius-sm);
      --hax-ui-radius-lg: var(--radius-lg);
      --hax-ui-shadow-popover: 0 0 0 1px var(--border), 0 16px 40px rgb(0 0 0 / 0.18);
    color: var(--popover-foreground);
  }
`;

export const editorSkin = {
  [EDITOR_TAGS]: noMotion,

  /* ---------- form fields: shadcn Input / Textarea / Select ---------- */
  // simple-fields-field extends the container and shares its shadow root
  "simple-fields-container, simple-fields-field, simple-fields-url-combo, simple-fields-tag-list": css`
    :host {
      --simple-fields-font-family: var(--font-sans);
      --simple-fields-font-size: 0.875rem;
      --simple-fields-detail-font-family: var(--font-sans);
      --simple-fields-detail-font-size: 0.8125rem;
      --simple-fields-color: var(--foreground);
      --simple-fields-accent-color: var(--ring);
      --simple-fields-border-color: var(--input-border);
      --simple-fields-border-color-light: var(--border);
      --simple-fields-error-color: var(--destructive);
      --simple-fields-background-color: var(--background);
      margin: 0 0 1rem !important;
      font-family: var(--font-sans);
      /* only the input box is filled; the field row sits on the panel */
      background: transparent !important;
    }
    /* material underline -> none; the field itself gets the box */
    .border-bottom {
      display: none !important;
    }
    [part="label"],
    .label-main {
      background: transparent !important;
      font-family: var(--font-sans) !important;
      font-size: 0.875rem !important;
      font-weight: 500 !important;
      color: var(--foreground) !important;
      margin-bottom: 0.375rem !important;
      text-transform: none !important;
      letter-spacing: normal !important;
    }
    [part="field-desc"],
    #description {
      font-size: 0.8125rem !important;
      color: var(--muted-foreground) !important;
      margin-top: 0.375rem !important;
      /* stock dims it to 0.7 as well, which fails AA */
      opacity: 1 !important;
    }
    [part="error-msg"] {
      font-size: 0.8125rem !important;
      color: var(--destructive) !important;
    }
  `,
  "simple-fields-field, simple-fields-url-combo, simple-fields-tag-list": css`
    :host {
      --simple-fields-font-family: var(--font-sans);
      --simple-fields-font-size: 0.875rem;
      --simple-fields-color: var(--foreground);
      --simple-fields-accent-color: var(--ring);
      --simple-fields-border-color: var(--input-border);
      --simple-fields-border-color-light: var(--border);
      --simple-fields-background-color: var(--background);
      --simple-fields-placeholder-color: var(--muted-foreground);
      --simple-fields-placeholder-opacity: 1;
      --simple-fields-placeholder-font-style: normal;
      --simple-fields-select-background-color: var(--background);
      --simple-fields-select-option-background-color: var(--popover);
      --simple-fields-select-option-selected-background-color: var(--accent);
    }
    input.field:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="color"]),
    textarea.field,
    select.field,
    [part="select"],
    [part="textarea"] {
      box-sizing: border-box !important;
      width: 100% !important;
      min-height: 2.25rem !important;
      padding: 0.375rem 0.75rem !important;
      font-family: var(--font-sans) !important;
      font-size: 0.875rem !important;
      line-height: 1.5 !important;
      color: var(--foreground) !important;
      background: var(--background) !important;
      border: 1px solid var(--input-border) !important;
      border-radius: var(--radius-md) !important;
      box-shadow: 0 1px 2px rgb(0 0 0 / 0.04) !important;
    }
    textarea.field,
    [part="textarea"] {
      min-height: 5rem !important;
    }
    /* stock gives selects "light dark", which follows the system, not the
       site's dark mode, so the tokens drew a white select on a dark form */
    select.field,
    [part="select"] {
      color-scheme: inherit !important;
    }
    input.field:focus-visible,
    textarea.field:focus-visible,
    select.field:focus-visible {
      outline: 2px solid var(--ring) !important;
      outline-offset: 1px !important;
    }
    input::placeholder,
    textarea::placeholder {
      color: var(--muted-foreground) !important;
      font-style: normal !important;
    }
    /* Merlin's filter field sits bare in the Command header (26.12's has
       no role on it: #inputfilter) */
    :host([part="filter"][role="combobox"]),
    :host(#inputfilter) {
      background: transparent !important;
      padding: 0 !important;
      margin: 0 !important;
    }
    :host(#inputfilter) input.field:not([type="checkbox"]),
    :host([part="filter"][role="combobox"])
      input.field.box-input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not(
        [type="color"]
      ) {
      border: 0 !important;
      box-shadow: none !important;
      background: transparent !important;
      padding-left: 0 !important;
      height: 2.75rem !important;
    }
    :host([part="filter"][role="combobox"]) input.field:focus-visible,
    :host(#inputfilter) input.field:focus-visible {
      outline: none !important;
    }
    simple-icon-lite,
    [part="option-icon"] {
      --simple-icon-height: 1rem !important;
      --simple-icon-width: 1rem !important;
      color: var(--muted-foreground);
    }
    input[type="checkbox"],
    input[type="radio"] {
      accent-color: var(--primary);
      width: 1rem;
      height: 1rem;
    }
    /* a checkbox before its words, as shadcn's Checkbox with its label */
    :host([type="checkbox"]) [part="field-main"] {
      flex-direction: row-reverse !important;
      justify-content: flex-end !important;
      align-items: center !important;
      gap: 0.5rem !important;
    }
    [part="fieldset-legend"] {
      font-size: 0.875rem !important;
      font-weight: 500 !important;
      color: var(--foreground) !important;
    }
    [part="option-label"] {
      font-size: 0.875rem !important;
    }
    /* radio groups (incl. colour pickers): shadcn RadioGroup rows in a
       responsive grid, control on the left, selected row ringed */
    :host([type="radio"]) [part="fieldset-options"] {
      display: grid !important;
      grid-template-columns: repeat(auto-fill, minmax(7.5rem, 1fr)) !important;
      gap: 0.25rem !important;
      margin-top: 0.25rem !important;
    }
    :host([type="radio"]) [part="option"] {
      display: flex !important;
      flex-direction: row-reverse !important;
      justify-content: flex-end !important;
      align-items: center !important;
      gap: 0.5rem !important;
      min-height: 2rem !important;
      margin: 0 !important;
      padding: 0.25rem 0.5rem !important;
      border-radius: var(--radius-md) !important;
      cursor: pointer;
    }
    :host([type="radio"]) [part="option"]:hover {
      background: var(--accent) !important;
    }
    :host([type="radio"]) [part="option"]:has(input:checked) {
      background: var(--accent) !important;
      box-shadow: inset 0 0 0 1px var(--primary) !important;
    }
    :host([type="radio"]) [part="option-label"] {
      flex: 1;
      min-width: 0;
      margin: 0 !important;
      font-size: 0.8125rem !important;
      line-height: 1.25 !important;
      cursor: pointer;
    }
    :host([type="radio"]) [part="option-inner"] {
      flex: none;
      display: inline-flex !important;
      margin: 0 !important;
    }

    /* colour pickers (options rendered as d-d-d-sample swatches): a grid
       of swatches instead of a checklist. The radio stays, invisible but
       stretched over the swatch, so clicks, keyboard and screen readers
       work unchanged; names show as tooltips (set in ux-tweaks.js). */
    :host([type="radio"]) [part="fieldset-options"]:has(d-d-d-sample[type="accent"], d-d-d-sample[type="primary"]) {
      grid-template-columns: repeat(auto-fill, 1.75rem) !important;
      gap: 0.5rem !important;
      padding: 0.25rem 0.125rem !important;
    }
    :host([type="radio"]) [part="option"]:has(d-d-d-sample[type="accent"], d-d-d-sample[type="primary"]) {
      position: relative !important;
      width: 1.75rem !important;
      height: 1.75rem !important;
      min-height: 0 !important;
      padding: 0 !important;
      border-radius: var(--radius-md) !important;
      background: transparent !important;
      box-shadow: none !important;
    }
    :host([type="radio"]) [part="option"]:has(d-d-d-sample[type="accent"], d-d-d-sample[type="primary"]) [part="option-label"] {
      position: absolute !important;
      inset: 0 !important;
      margin: 0 !important;
    }
    :host([type="radio"]) [part="option"]:has(d-d-d-sample[type="accent"], d-d-d-sample[type="primary"]) [part="option-inner"] {
      position: absolute !important;
      inset: 0 !important;
      z-index: 1;
    }
    /* HAX draws its radio circle as an icon; the swatch ring replaces it */
    :host([type="radio"]) [part="option"]:has(d-d-d-sample[type="accent"], d-d-d-sample[type="primary"]) simple-icon-lite,
    :host([type="radio"]) [part="option"]:has(d-d-d-sample[type="accent"], d-d-d-sample[type="primary"]) [part="option-icon"] {
      display: none !important;
    }
    :host([type="radio"]) [part="option"]:has(d-d-d-sample[type="accent"], d-d-d-sample[type="primary"]) input {
      width: 100% !important;
      height: 100% !important;
      margin: 0 !important;
      opacity: 0 !important;
      cursor: pointer !important;
    }
    :host([type="radio"]) [part="option"]:has(d-d-d-sample[type="accent"], d-d-d-sample[type="primary"]):has(input:checked) {
      box-shadow: 0 0 0 2px var(--card), 0 0 0 4px var(--primary) !important;
    }
    :host([type="radio"]) [part="option"]:has(d-d-d-sample[type="accent"], d-d-d-sample[type="primary"]):has(input:focus-visible) {
      box-shadow: 0 0 0 2px var(--card), 0 0 0 4px var(--ring) !important;
    }
    :host([type="radio"]) [part="option"]:has(d-d-d-sample[type="accent"], d-d-d-sample[type="primary"]):hover {
      transform: none;
      box-shadow: 0 0 0 2px var(--card), 0 0 0 3px var(--muted-foreground) !important;
    }
  `,

  /* ---------- toolbar buttons: shadcn ghost Button (icon, h-8) ---------- */
  "simple-toolbar-button, hax-toolbar-item, rich-text-editor-button, hax-text-editor-button": css`
    :host {
      --simple-toolbar-button-height: 2rem;
      --simple-toolbar-button-min-width: 2rem;
      --simple-toolbar-button-padding: 0 0.5rem;
      --simple-toolbar-button-border-radius: var(--radius-md);
      --simple-toolbar-button-border-width: 0;
      --simple-toolbar-button-bg: transparent;
      --simple-toolbar-button-color: var(--foreground);
      --simple-toolbar-button-hover-bg: var(--accent);
      --simple-toolbar-button-hover-color: var(--accent-foreground);
      --simple-toolbar-button-hover-border-color: transparent;
      --simple-toolbar-button-toggled-bg: var(--accent);
      --simple-toolbar-button-toggled-color: var(--accent-foreground);
      --simple-toolbar-button-toggled-border-color: transparent;
      --simple-toolbar-button-disabled-opacity: 0.5;
      --simple-icon-height: 1rem;
      --simple-icon-width: 1rem;
      font-family: var(--font-sans);
      font-size: 0.875rem;
    }
    button {
      font-family: var(--font-sans) !important;
      font-size: 0.875rem !important;
      font-weight: 500 !important;
      border-radius: var(--radius-md) !important;
      box-shadow: none !important;
      text-transform: none !important;
    }
    button:focus-visible {
      ${focusRing}
    }
  `,

  /* ---------- tags: shadcn Badge (secondary) ---------- */
  "simple-tag": css`
    :host {
      --simple-tag-font-size: 0.75rem;
    }
    :host,
    .tag,
    span {
      font-family: var(--font-sans) !important;
      font-size: 0.75rem !important;
      font-weight: 500 !important;
      line-height: 1.25rem !important;
      background: var(--secondary-muted, var(--muted)) !important;
      color: var(--foreground) !important;
      border: 1px solid var(--border) !important;
      border-radius: 999px !important;
      padding: 0 0.5rem !important;
      margin: 0 !important;
    }
  `,

  /* ---------- block tray: shadcn Sheet side panel ---------- */
  /* editor side panel, docked into the site sidebar's slot while editing */
  "hax-tray": css`
    /* HAX's editor panel only appears inside oer-settings-dialog, laid
       over the dialog's form area (which sets the --oer-tray-* values) */
    :host {
      position: fixed !important;
      top: var(--oer-tray-top, 0) !important;
      left: var(--oer-tray-left, 0) !important;
      right: auto !important;
      bottom: auto !important;
      width: var(--oer-tray-width, var(--editor-panel-width)) !important;
      height: var(--oer-tray-height, 100dvh) !important;
      z-index: 10001 !important;
      font-family: var(--font-sans) !important;
      color: var(--foreground);
      --simple-icon-height: 1rem;
      --simple-icon-width: 1rem;
      /* labels as they're written (sentence case), not capitalised */
      --simple-fields-legend-text-transform: none !important;
      --simple-fields-button-text-transform: none !important;
    }
    :host([collapsed]),
    :host(:not([data-oer-dialog])) {
      display: none !important;
    }
    /* the dialog has its own title bar */
    /* stock reserves 64px above the panel for its own top bar */
    .wrapper {
      margin: 0 !important;
      padding: 0 !important;
    }
    .wrapper,
    .detail {
      position: static !important;
      width: 100% !important;
      height: 100% !important;
      max-width: none !important;
      max-height: none !important;
      transform: none !important;
      /* stock makes the panel drag-resizable, drawing a corner grip */
      resize: none !important;
    }
    /* inset variant: the panel sits on the page background like the
       sidebar it replaces, beside the rounded content card */
    .detail {
      display: flex !important;
      flex-direction: column !important;
      overflow: hidden !important;
      background: var(--card) !important;
      color: var(--foreground) !important;
      border-right: 0 !important;
      box-shadow: none !important;
    }
    #tray-detail {
      flex: 1;
      min-height: 0;
      /* stock keeps it to 70vw below 800px, two thirds of a phone's form */
      max-width: none !important;
      overflow-y: auto;
      padding-top: 0.75rem;
      scrollbar-width: thin;
      scrollbar-color: var(--border) transparent;
    }
    .resize,
    #haxMenuAlign,
    .tray-detail-titlebar-actions {
      display: none !important;
    }

    /* the dialog's own title names the block */
    .tray-detail-titlebar {
      display: none !important;
    }

    /* Insert panel: finding a block comes first, uploading media last */
    .block-add-wrapper {
      display: flex !important;
      flex-direction: column !important;
      gap: 0.75rem !important;
      padding: 0.25rem 1rem 1rem !important;
    }
    #gizmobrowser {
      order: 1;
    }
    #staxbrowser {
      order: 2;
    }
    #pagesbrowser {
      order: 3;
    }
    hax-tray-upload {
      order: 4;
    }
    #settingsform,
    simple-fields {
      padding: 0.25rem 1rem 1rem !important;
      background: transparent !important;
      font-size: 0.875rem !important;
    }
  `,
  "a11y-collapse": css`
    :host {
      font-family: var(--font-sans);
      border: 0 !important;
      border-bottom: 1px solid var(--border) !important;
      margin: 0 !important;
    }
    /* a block's settings are one short list (block-settings.js), always
       open: no Configure heading to open it by */
    :host([id="settings.configure"]) {
      border-bottom: 0 !important;
    }
    :host([id="settings.configure"]) > button,
    :host([id="settings.configure"]) > #heading,
    :host([id="settings.configure"]) > simple-tooltip {
      display: none !important;
    }
    #heading,
    button {
      font-family: var(--font-sans) !important;
      font-size: 0.875rem !important;
      font-weight: 500 !important;
      color: var(--foreground) !important;
      background: transparent !important;
    }
    button:hover #heading {
      text-decoration: underline;
      text-underline-offset: 4px;
    }
    /* nested style groups inside Configure read lighter than sections */
    :host([id*="ddd-styles"]) #heading,
    :host([id*="ddd-styles"]) button {
      font-weight: 400 !important;
      color: var(--muted-foreground) !important;
    }
    button:focus-visible {
      ${focusRing}
    }
    #content {
      font-size: 0.875rem;
    }
  `,

  "hax-gizmo-browser, hax-stax-browser": css`
    /* block list, not a grid of big squares */
    simple-button-grid {
      --simple-button-grid-cols: 100%;
      --simple-button-grid-margin: 0;
    }
    .toolbar-inner {
      padding: 0 0 0.5rem !important;
      margin: 0 !important;
      background: transparent !important;
    }
    #inputfilter {
      margin: 0 !important;
    }
  `,

  /* block tiles in the Add-block browser */
  "hax-tray-button": css`
    :host {
      --simple-icon-height: 1rem;
      --simple-icon-width: 1rem;
      font-family: var(--font-sans);
    }
    button {
      font-family: var(--font-sans) !important;
      background: var(--background) !important;
      color: var(--foreground) !important;
      border: 1px solid var(--border) !important;
      border-radius: var(--radius-md) !important;
      box-shadow: none !important;
      gap: 0.375rem !important;
      padding: 0.5rem 0.25rem !important;
    }
    button:hover,
    :host([toggled]) button,
    :host([active]) button {
      background: var(--accent) !important;
      color: var(--accent-foreground) !important;
      border-color: var(--accent) !important;
    }
    button:focus-visible {
      ${focusRing}
    }
    #icon {
      width: 1rem !important;
      height: 1rem !important;
      color: var(--muted-foreground) !important;
    }
    #label {
      font-size: 0.75rem !important;
      font-weight: 500 !important;
      line-height: 1rem !important;
    }
    /* Insert panel entries: list rows (icon + label), like a command menu */
    :host([part="grid-button"]) {
      display: block;
      width: 100%;
    }
    :host([part="grid-button"]) button {
      flex-direction: row !important;
      justify-content: flex-start !important;
      align-items: center !important;
      width: 100% !important;
      height: 2.25rem !important;
      min-height: 0 !important;
      gap: 0.625rem !important;
      padding: 0 0.625rem !important;
      background: transparent !important;
      border: 0 !important;
      border-radius: var(--radius-md) !important;
      text-align: start !important;
    }
    :host([part="grid-button"]) button:hover,
    :host([part="grid-button"]) button:focus-visible {
      background: var(--accent) !important;
      color: var(--accent-foreground) !important;
    }
    :host([part="grid-button"]) #label {
      font-size: 0.875rem !important;
      font-weight: 400 !important;
      line-height: 1.25rem !important;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    /* labelled action buttons (Source panel) read as shadcn Buttons */
    :host([data-oer-labelled]) button {
      width: 100% !important;
      justify-content: center !important;
      flex-direction: row !important;
      height: 2rem !important;
      padding: 0 0.75rem !important;
      gap: 0.375rem !important;
      background: var(--simple-toolbar-button-bg, var(--background)) !important;
      color: var(--simple-toolbar-button-color, var(--foreground)) !important;
      border-color: var(--input-border) !important;
    }
    :host([data-oer-labelled]) #label {
      font-size: 0.8125rem !important;
    }
  `,

  /* media field inside block settings: label, URL input, compact upload
     row, muted help; no dashed box around the whole field */
  "hax-upload-field": css`
    :host {
      background: transparent !important;
    }
    #upload-options,
    simple-file-upload {
      padding: 0 !important;
      margin: 0 !important;
    }
    fieldset {
      border: 0 !important;
      padding: 0 !important;
      margin: 0 0 1rem !important;
      min-width: 0;
    }
    legend {
      padding: 0 !important;
      margin: 0 0 0.375rem !important;
      font-family: var(--font-sans) !important;
      font-size: 0.875rem !important;
      font-weight: 500 !important;
      color: var(--foreground) !important;
    }
    #upload {
      display: flex !important;
      flex-wrap: wrap !important;
      align-items: center !important;
      justify-content: flex-start !important;
      gap: 0.375rem !important;
      margin-top: 0.5rem !important;
      padding: 0 !important;
      text-align: start !important;
    }
    [part="drop-area-text"] {
      font-family: var(--font-sans) !important;
      font-size: 0.8125rem !important;
      font-weight: 400 !important;
      color: var(--muted-foreground) !important;
      margin: 0 0.25rem 0 0 !important;
    }
    [part="sources"] {
      display: flex !important;
      flex-wrap: wrap !important;
      gap: 0.25rem !important;
    }
    [part="sources"] simple-toolbar-button {
      width: 2rem !important;
      height: 2rem !important;
      min-width: 0 !important;
      margin: 0 !important;
      --simple-toolbar-button-height: 2rem;
      --simple-toolbar-button-min-width: 2rem;
      --simple-toolbar-button-border-width: 1px;
      --simple-toolbar-button-border-color: var(--input-border);
      --simple-icon-height: 1rem;
      --simple-icon-width: 1rem;
    }
    /* buttons that show their label (e.g. in Site Settings) size to it,
       instead of squeezing the text into an icon-sized square */
    [part="sources"] simple-toolbar-button[show-text-label] {
      width: auto !important;
      padding: 0 0.625rem !important;
    }
    [part="description"],
    #description {
      margin-top: 0.375rem !important;
      font-family: var(--font-sans) !important;
      font-size: 0.8125rem !important;
      line-height: 1.4 !important;
      color: var(--muted-foreground) !important;
    }
  `,

  /* media upload in the Insert panel: shadcn dropzone */
  "hax-tray-upload": css`
    fieldset {
      border: 1px dashed var(--input-border) !important;
      border-radius: var(--radius-lg) !important;
      padding: 0.75rem !important;
      margin: 0 0 1rem !important;
      background: transparent !important;
    }
    legend {
      font-family: var(--font-sans) !important;
      font-size: 0.75rem !important;
      font-weight: 500 !important;
      color: var(--muted-foreground) !important;
      padding: 0 0.25rem !important;
    }
    [part="drop-area-text"] {
      display: block;
      font-family: var(--font-sans) !important;
      font-size: 0.875rem !important;
      font-weight: 400 !important;
      color: var(--muted-foreground) !important;
      margin-bottom: 0.5rem !important;
    }
    [part="sources"] {
      display: flex !important;
      flex-wrap: wrap !important;
      justify-content: center !important;
      gap: 0.375rem !important;
    }
    [part="sources"] simple-toolbar-button {
      width: 2.25rem !important;
      height: 2.25rem !important;
      min-width: 0 !important;
      margin: 0 !important;
      --simple-toolbar-button-height: 2.25rem;
      --simple-toolbar-button-min-width: 2.25rem;
      --simple-toolbar-button-border-width: 1px;
      --simple-toolbar-button-border-color: var(--input-border);
      --simple-icon-height: 1rem;
      --simple-icon-width: 1rem;
    }
  `,
  "simple-file-upload": css`
    :host {
      display: block;
      background: transparent !important;
      font-family: var(--font-sans) !important;
      --simple-icon-height: 1rem;
      --simple-icon-width: 1rem;
    }
    [part="browse-area"] {
      padding: 0 !important;
      margin: 0 !important;
      background: transparent !important;
    }
    #upload {
      display: flex !important;
      flex-wrap: wrap !important;
      align-items: center !important;
      justify-content: flex-start !important;
      gap: 0.375rem !important;
      margin-top: 0.5rem !important;
      padding: 0 !important;
      text-align: start !important;
      background: transparent !important;
      border: 0 !important;
    }
    [part="drop-area-text"] {
      font-size: 0.8125rem !important;
      color: var(--muted-foreground) !important;
      font-weight: 400 !important;
      margin: 0 0.25rem 0 0 !important;
    }
    [part="sources"] {
      display: flex !important;
      flex-wrap: wrap !important;
      gap: 0.25rem !important;
    }
    [part="sources"] simple-toolbar-button {
      width: 2rem !important;
      height: 2rem !important;
      min-width: 0 !important;
      margin: 0 !important;
      --simple-toolbar-button-height: 2rem;
      --simple-toolbar-button-min-width: 2rem;
      --simple-toolbar-button-border-width: 1px;
      --simple-toolbar-button-border-color: var(--input-border);
    }
    [part="description"] {
      margin-top: 0.375rem !important;
      font-size: 0.8125rem !important;
      line-height: 1.4 !important;
      color: var(--muted-foreground) !important;
    }
    /* the URL sub-field repeats the field's own label */
    simple-fields-url-combo {
      margin: 0 !important;
    }
  `,

  /* ---------- floating block + text toolbars (shadcn Toolbar) ----------
     Shared spec: 28px ghost buttons, 16px foreground icons, 2px gaps, 1px
     dividers between groups. */
  "hax-plate-context": css`
    /* replaced by oer-block-rail, which presses these controls; kept
       mounted (not display:none) so their handlers and state stay live,
       but taking no room: at 375px wide (stock's min-width) beside the
       active block, it made a phone's page scroll sideways */
    :host {
      visibility: hidden !important;
      pointer-events: none !important;
      width: 0 !important;
      min-width: 0 !important;
      overflow: hidden !important;
    }
    /* the groups are slotted into hax-toolbar from here; stock gives each
       its own #ddd box inside the toolbar's border */
    .group {
      display: flex !important;
      align-items: center !important;
      gap: 0.125rem !important;
      padding: 0 0.125rem !important;
      background: transparent !important;
      border: 0 !important;
      border-radius: 0 !important;
      box-shadow: none !important;
    }
    .group + .group {
      border-left: 1px solid var(--border) !important;
      margin-left: 0.125rem !important;
      padding-left: 0.25rem !important;
    }
  `,
  "rich-text-editor-toolbar, hax-text-editor-toolbar": css`
    /* selecting text adds selection-only buttons; let them wrap onto a
       second row inside the toolbar box instead of spilling over the text */
    :host {
      height: auto !important;
      max-height: none !important;
    }
    #buttons {
      flex-wrap: wrap !important;
      height: auto !important;
      max-height: none !important;
      max-width: 100% !important;
      overflow: visible !important;
      row-gap: 0.125rem !important;
    }
    .group {
      display: flex !important;
      align-items: center !important;
      gap: 0.125rem !important;
    }
    #buttons > * + .group,
    #buttons > .group + * {
      border-left: 1px solid var(--border);
      padding-left: 0.25rem;
      margin-left: 0.125rem;
    }
  `,
  "hax-context-item, hax-toolbar-menu, hax-toolbar-item, rich-text-editor-button, hax-text-editor-button, rich-text-editor-link, rich-text-editor-unlink, rich-text-editor-underline, rich-text-editor-symbol-picker, rich-text-editor-emoji-picker, rich-text-editor-icon-picker": css`
    :host {
      --simple-icon-height: 1rem !important;
      --simple-icon-width: 1rem !important;
      --simple-icon-color: var(--foreground);
      color: var(--foreground);
    }
    button {
      box-sizing: border-box !important;
      height: 1.75rem !important;
      min-width: 1.75rem !important;
      padding: 0 0.375rem !important;
      gap: 0.125rem !important;
      border: 0 !important;
      border-radius: var(--radius-sm) !important;
      background: transparent !important;
      color: var(--foreground) !important;
      box-shadow: none !important;
    }
    button:hover,
    :host([toggled]) button,
    button[aria-pressed="true"] {
      background: var(--accent) !important;
      color: var(--accent-foreground) !important;
    }
    button:focus-visible {
      outline: 2px solid var(--ring) !important;
      outline-offset: 1px !important;
    }
    #icon {
      width: 1rem !important;
      height: 1rem !important;
    }
    /* dropdown menus keep a small muted caret after the icon */
    #dropdownicon {
      width: 0.75rem !important;
      height: 0.75rem !important;
      --simple-icon-width: 0.75rem !important;
      --simple-icon-height: 0.75rem !important;
      --simple-icon-color: var(--muted-foreground);
      color: var(--muted-foreground) !important;
    }
  `,
  "simple-picker": css`
    [part="sample"] {
      box-sizing: border-box !important;
      display: flex !important;
      align-items: center !important;
      gap: 0.125rem !important;
      height: 1.75rem !important;
      padding: 0 0.375rem !important;
      border: 0 !important;
      border-radius: var(--radius-sm) !important;
      background: transparent !important;
      font-family: var(--font-sans) !important;
      font-size: 0.8125rem !important;
      font-weight: 500 !important;
      color: var(--foreground) !important;
      --simple-icon-height: 0.875rem;
      --simple-icon-width: 0.875rem;
      --simple-icon-color: var(--muted-foreground);
    }
    [part="sample"]:hover {
      background: var(--accent) !important;
    }
    [part="label"]:empty {
      display: none !important;
    }
  `,

  /* block toolbar: one continuous toolbar with dividers between groups,
     instead of three separate floating boxes */
  "hax-toolbar": css`
    :host {
      display: inline-flex !important;
      align-items: center !important;
      gap: 0 !important;
      padding: 0.1875rem !important;
      background: var(--popover) !important;
      border: 1px solid var(--border) !important;
      border-radius: var(--radius-md) !important;
      box-shadow: 0 2px 8px rgb(0 0 0 / 0.1) !important;
      --simple-icon-height: 1rem;
      --simple-icon-width: 1rem;
      --simple-icon-color: var(--foreground);
    }
    .group {
      display: flex !important;
      align-items: center !important;
      gap: 0.125rem !important;
      padding: 0 0.125rem !important;
      background: transparent !important;
      border: 0 !important;
      border-radius: 0 !important;
      box-shadow: none !important;
    }
    /* Source panel toolbar (marked by ux-tweaks.js): Update HTML full
       width, then the three secondary actions in one row */
    :host([data-oer-source]) {
      display: block !important;
      padding: 0 !important;
      background: transparent !important;
      border: 0 !important;
      box-shadow: none !important;
    }
    :host([data-oer-source]) #buttons {
      display: grid !important;
      grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
      gap: 0.375rem !important;
    }
    :host([data-oer-source]) ::slotted(.updatecontent) {
      grid-column: 1 / -1;
    }
    .group + .group,
    .group + #buttons {
      border-left: 1px solid var(--border) !important;
      margin-left: 0.125rem !important;
      padding-left: 0.25rem !important;
    }
  `,
  "hax-text-editor-toolbar, rich-text-editor-toolbar": css`
    /* hax-text-editor-toolbar is replaced by oer-block-rail (see above) */
    :host(hax-text-editor-toolbar) {
      visibility: hidden !important;
      pointer-events: none !important;
    }
    :host {
      --simple-icon-height: 1rem;
      --simple-icon-width: 1rem;
      font-family: var(--font-sans) !important;
      /* #buttons draws the container; avoid a second border */
      border: 0 !important;
      background: transparent !important;
      box-shadow: none !important;
    }
    #buttons {
      gap: 0.125rem !important;
      padding: 0.125rem !important;
      background: var(--popover) !important;
      border: 1px solid var(--border) !important;
      border-radius: var(--radius-md) !important;
      box-shadow: 0 1px 3px rgb(0 0 0 / 0.08) !important;
    }
  `,
  "hax-toolbar-menu, hax-context-item-menu, simple-toolbar-menu": css`
    :host {
      --simple-icon-height: 1rem;
      --simple-icon-width: 1rem;
      font-family: var(--font-sans);
      font-size: 0.875rem;
    }
    /* dropdown list -> shadcn DropdownMenu content */
    [role="menu"],
    #menu,
    .menu,
    simple-popover,
    absolute-position-behavior {
      background: var(--popover) !important;
      color: var(--popover-foreground) !important;
      border: 1px solid var(--border) !important;
      border-radius: var(--radius-md) !important;
      box-shadow: 0 4px 12px rgb(0 0 0 / 0.08) !important;
      padding: 0.25rem !important;
    }
  `,
  "simple-toolbar-menu-item, hax-toolbar-menu-item": css`
    :host {
      font-family: var(--font-sans);
      font-size: 0.875rem;
    }
    ::slotted(*),
    button {
      border-radius: var(--radius-sm) !important;
      font-size: 0.875rem !important;
    }
  `,

  /* page-break's edit-mode strip ("Select to edit Page details") */
  "page-break": css`
    /* view-mode pencil menu, and the page-operations button newer HAX adds
       when a theme registers none (haxcms-page-operations.outline-actions):
       their actions live in the theme's page menu */
    #pageactionsbtn,
    #menu,
    haxcms-page-operations.outline-actions {
      display: none !important;
    }
    /* edit mode: no full-width bar, just a compact "Page details" button;
       its save / cancel buttons duplicate the editor header's */
    :host([data-hax-ray]),
    :host([edit-mode]),
    :host {
      border: 0 !important;
      background: transparent !important;
      box-shadow: none !important;
      outline: 0 !important;
    }
    /* stock edit-mode spacing is 16px padding + an 80px bottom margin
       (auto at the sides: on a course site it has the reading width,
       centred, as blocks there do) */
    :host([data-hax-ray]) {
      display: block !important;
      min-height: 2.25rem !important;
      margin: 0 auto 1rem !important;
      padding: 0 !important;
    }
    .save-button,
    .cancel-button {
      display: none !important;
    }
    /* "Select to edit Page details" is a button: make it look like one.
       Only while HAX shows it (data-hax-ray); otherwise it stays hidden */
    :host([data-hax-ray]) .text {
      display: inline-flex !important;
    }
    .text {
      align-items: center !important;
      gap: 0.5rem !important;
      height: 2rem !important;
      font-family: var(--font-sans) !important;
      font-size: 0.8125rem !important;
      font-weight: 500 !important;
      color: var(--foreground) !important;
      background: var(--background) !important;
      border: 1px solid var(--input-border) !important;
      border-radius: var(--radius-md) !important;
      box-shadow: 0 1px 2px rgb(0 0 0 / 0.05) !important;
      padding: 0 0.625rem !important;
      margin: 0 !important;
      cursor: pointer !important;
      color: var(--muted-foreground) !important;
      --simple-icon-height: 1rem;
      --simple-icon-width: 1rem;
      --simple-icon-color: var(--muted-foreground);
    }
    :host([data-hax-active]) .text {
      border-color: var(--primary) !important;
      color: var(--foreground) !important;
    }
    .text:hover {
      background: var(--accent) !important;
    }
    .menu-button,
    .save-button,
    .cancel-button {
      --simple-toolbar-button-height: 1.75rem;
      --simple-toolbar-button-min-width: 1.75rem;
      border-radius: var(--radius-sm) !important;
      box-shadow: none !important;
    }
    .menu-button {
      background: transparent !important;
      color: var(--foreground) !important;
      --simple-icon-color: var(--muted-foreground);
    }
    .save-button {
      background: var(--primary) !important;
      color: var(--primary-foreground) !important;
      --simple-icon-color: var(--primary-foreground);
    }
    .cancel-button {
      background: transparent !important;
      color: var(--foreground) !important;
      border: 1px solid var(--input-border) !important;
      --simple-icon-color: var(--foreground);
    }
    .link-info {
      font-family: var(--font-sans) !important;
      background: var(--muted) !important;
      border-color: var(--border) !important;
      color: var(--muted-foreground) !important;
      border-radius: var(--radius-md) !important;
    }
    .link-url {
      font-family: var(--font-mono) !important;
      background: var(--background) !important;
      border-color: var(--border) !important;
      color: var(--foreground) !important;
    }

    /* HAX 26.12 draws the strip as a band (page-break/lib/page-break-band.js):
       a dashed "PAGE DETAILS · click to edit" frame, the page's title again,
       chips for status, lock, tags and address, and a first-time tip
       (.pd-callout) over the content. Ours is the same compact button as
       before, "Page details"; the page's details are in the dialog it opens
       (page-break-details.js), and the tip isn't shown (also marked seen,
       editor/index.js) */
    .pd-frame,
    .pd-legend,
    .pd-callout,
    .pb-rule,
    .pb-title,
    .pb-meta,
    .pb-key {
      display: none !important;
    }
    :host([data-hax-ray]) .pb-row {
      display: flex !important;
    }
    .pb {
      flex: 0 0 auto !important;
      display: inline-flex !important;
      align-items: center !important;
      gap: 0.5rem !important;
      height: 2rem !important;
      min-height: 0 !important;
      font-family: var(--font-sans) !important;
      font-size: 0.8125rem !important;
      font-weight: 500 !important;
      color: var(--muted-foreground) !important;
      background: var(--background) !important;
      border: 1px solid var(--input-border) !important;
      border-radius: var(--radius-md) !important;
      box-shadow: 0 1px 2px rgb(0 0 0 / 0.05) !important;
      padding: 0 0.625rem !important;
    }
    .pb::before {
      content: "";
      width: 1rem;
      height: 1rem;
      flex: none;
      background: currentColor;
      /* lucide "sliders-horizontal", as the page menu's Page details */
      mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cline x1='21' x2='14' y1='4' y2='4'/%3E%3Cline x1='10' x2='3' y1='4' y2='4'/%3E%3Cline x1='21' x2='12' y1='12' y2='12'/%3E%3Cline x1='8' x2='3' y1='12' y2='12'/%3E%3Cline x1='21' x2='16' y1='20' y2='20'/%3E%3Cline x1='12' x2='3' y1='20' y2='20'/%3E%3Cline x1='14' x2='14' y1='2' y2='6'/%3E%3Cline x1='8' x2='8' y1='10' y2='14'/%3E%3Cline x1='16' x2='16' y1='18' y2='22'/%3E%3C/svg%3E") center / contain no-repeat;
    }
    .pb::after {
      content: "Page details";
    }
    .pb:hover {
      background: var(--accent) !important;
    }
    .pb:focus-visible {
      outline: 2px solid var(--ring) !important;
      outline-offset: 2px !important;
    }
    :host([data-hax-active]) .pb {
      border-color: var(--primary) !important;
      color: var(--foreground) !important;
    }
  `,

  /* page outline panel: a layers list, full-width rows, clear current row */
  "hax-map": css`
    :host {
      font-family: var(--font-sans) !important;
      --simple-icon-height: 1rem;
      --simple-icon-width: 1rem;
      --simple-icon-color: var(--muted-foreground);
    }
    ul {
      list-style: none !important;
      margin: 0 !important;
      padding: 0.5rem !important;
    }
    li {
      position: relative;
      display: flex !important;
      align-items: center !important;
      gap: 0.125rem !important;
      min-height: 2rem !important;
      margin: 0 0 1px !important;
      padding: 0 !important;
      border-radius: var(--radius-md) !important;
    }
    li:hover {
      background: var(--accent);
    }
    li:has(hax-toolbar-item[data-active-item]) {
      background: var(--accent);
      box-shadow: inset 2px 0 0 var(--primary);
    }
    hax-toolbar-item {
      flex: 1;
      min-width: 0;
      --simple-toolbar-button-border-width: 0 !important;
      --simple-toolbar-button-bg: transparent !important;
      --simple-toolbar-button-hover-bg: transparent !important;
      --simple-toolbar-button-height: 2rem !important;
    }
    hax-toolbar-item::part(button) {
      width: 100%;
      justify-content: flex-start;
      padding: 0 0.5rem;
      font-size: 0.875rem;
      font-weight: 400;
      background: transparent !important;
      color: var(--foreground) !important;
      border: 0 !important;
      box-shadow: none !important;
    }
    hax-toolbar-item[data-active-item]::part(button) {
      font-weight: 600;
    }
    hax-toolbar-item::part(label) {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      text-align: start;
    }
    /* nested blocks (list items etc.) indent with a guide line */
    li.is-child {
      margin-left: 0.875rem !important;
      padding-left: 0.375rem !important;
      border-radius: 0 var(--radius-md) var(--radius-md) 0 !important;
      box-shadow: inset 1px 0 0 var(--border);
    }
    li.is-child:has(hax-toolbar-item[data-active-item]) {
      box-shadow: inset 2px 0 0 var(--primary);
    }
    /* row actions: shown on the current row and on the hovered/focused
       row, hidden elsewhere so labels keep their width */
    simple-icon-button-lite {
      flex: none;
      display: none !important;
      width: 1.75rem !important;
      height: 1.75rem !important;
      margin: 0 !important;
      border: 0 !important;
      background: transparent !important;
      box-shadow: none !important;
      border-radius: var(--radius-sm);
      --simple-icon-height: 1rem !important;
      --simple-icon-width: 1rem !important;
      --simple-icon-color: var(--muted-foreground) !important;
      color: var(--muted-foreground) !important;
    }
    li:hover simple-icon-button-lite,
    li:focus-within simple-icon-button-lite,
    li:has(hax-toolbar-item[data-active-item]) simple-icon-button-lite {
      display: inline-flex !important;
      opacity: 1 !important;
      visibility: visible !important;
    }
    simple-icon-button-lite:hover {
      background: var(--background) !important;
      color: var(--foreground);
    }
    simple-icon-button-lite.del:hover {
      color: var(--destructive);
    }
  `,

  /* Source panel: labelled actions, Update HTML as the primary one */
  "hax-view-source": css`
    :host {
      font-family: var(--font-sans) !important;
    }
    /* Update HTML across the top, then Clean / Prettify / Copy in a row */
    hax-toolbar {
      display: grid !important;
      grid-template-columns: repeat(3, 1fr) !important;
      margin: 0 1rem 0.75rem !important;
      padding: 0 !important;
      background: transparent !important;
      border: 0 !important;
      box-shadow: none !important;
      gap: 0.375rem !important;
    }
    hax-toolbar hax-tray-button {
      width: 100%;
    }
    hax-toolbar hax-tray-button.updatecontent {
      grid-column: 1 / -1;
    }
    hax-tray-button.updatecontent {
      --simple-toolbar-button-bg: var(--primary);
      --simple-toolbar-button-color: var(--primary-foreground);
      --simple-icon-color: var(--primary-foreground);
    }
    textarea,
    code-editor,
    #textarea {
      font-family: var(--font-mono) !important;
      font-size: 0.8125rem !important;
      line-height: 1.6 !important;
      border: 1px solid var(--input-border) !important;
      border-radius: var(--radius-md) !important;
      background: var(--background) !important;
      color: var(--foreground) !important;
    }
  `,

  /* block preview on hover (Insert panel): a card beside the panel */
  "simple-popover-manager": css`
    /* stock anchors it to the right of the hovered tile, covering the
       neighbouring tiles; pin block previews just outside the panel.
       data-oer-preview is set by ux-tweaks.js (:host(:has()) is invalid) */
    :host([data-oer-preview]) simple-popover {
      left: calc(var(--editor-panel-width) + 0.5rem) !important;
    }
    /* wrappers around the heading/body/nav slots carry stock padding */
    :host([data-oer-preview]) simple-popover > div {
      padding: 0 !important;
      margin: 0 !important;
    }
  `,
  "simple-popover": css`
    #content {
      padding: 0 !important;
      max-height: none !important;
      height: auto !important;
      width: 18rem !important;
      max-width: calc(100vw - var(--editor-panel-width) - 1.5rem) !important;
      background: var(--popover) !important;
      color: var(--popover-foreground) !important;
      border: 1px solid var(--border) !important;
      border-radius: var(--radius-lg) !important;
      box-shadow: 0 8px 24px rgb(0 0 0 / 0.14) !important;
      overflow: hidden !important;
    }
    #pointer-outer,
    #pointer {
      display: none !important;
    }
    ::slotted(div:empty) {
      display: none !important;
    }
  `,
  "hax-element-demo": css`
    :host {
      display: block;
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box;
      font-family: var(--font-sans) !important;
    }
    .preview-wrap {
      display: grid !important;
      place-items: center !important;
      min-height: 4.5rem !important;
      max-height: 9rem !important;
      padding: 1rem !important;
      overflow: hidden !important;
      background: var(--muted) !important;
      border-bottom: 1px solid var(--border) !important;
    }
    /* stock shrinks previews to 50% with a transform, which makes text
       blocks unreadable; render at the card's width instead */
    ::slotted(*) {
      transform: none !important;
      width: 100% !important;
      max-width: 100% !important;
      margin: 0 !important;
      font-size: 0.875rem !important;
      pointer-events: none;
    }
    .info {
      padding: 0.75rem 1rem !important;
    }
    .title {
      display: flex !important;
      align-items: center !important;
      gap: 0.5rem !important;
      font-size: 0.875rem !important;
      font-weight: 600 !important;
      color: var(--foreground) !important;
      --simple-icon-height: 1rem;
      --simple-icon-width: 1rem;
      --simple-icon-color: var(--muted-foreground);
    }
    .description {
      margin-top: 0.25rem !important;
      font-size: 0.8125rem !important;
      line-height: 1.45 !important;
      color: var(--muted-foreground) !important;
    }
  `,

  /* colour / style swatch labels in radio groups: one line, swatch first */
  "d-d-d-sample": css`
    /* colour swatches fill their grid cell; the name is kept for screen
       readers (and shown as a tooltip) rather than printed */
    :host([type="accent"]),
    :host([type="primary"]) {
      display: block !important;
      width: 1.75rem !important;
      height: 1.75rem !important;
    }
    :host([type="accent"]) .wrapper,
    :host([type="primary"]) .wrapper {
      width: 1.75rem !important;
      height: 1.75rem !important;
      gap: 0 !important;
    }
    :host([type="accent"]) .sample,
    :host([type="primary"]) .sample {
      width: 1.75rem !important;
      height: 1.75rem !important;
      border-radius: var(--radius-md) !important;
    }
    :host([type="accent"]) .label,
    :host([type="primary"]) .label {
      position: absolute !important;
      width: 1px !important;
      height: 1px !important;
      overflow: hidden !important;
      clip-path: inset(50%) !important;
      white-space: nowrap !important;
    }
    .wrapper {
      display: flex !important;
      align-items: center !important;
      flex-wrap: nowrap !important;
      gap: 0.5rem !important;
      min-width: 0;
    }
    .sample {
      flex: none !important;
      width: 1.25rem !important;
      height: 1.25rem !important;
      margin: 0 !important;
      border-radius: var(--radius-sm) !important;
      box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--foreground) 15%, transparent) !important;
    }
    .label {
      font-family: var(--font-sans) !important;
      font-size: 0.8125rem !important;
      font-weight: 400 !important;
      white-space: nowrap !important;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    /* size samples (padding, margin, radius...): width encodes the size,
       so put the label first and right-align a quiet sample bar */
    :host(:not([type="accent"]):not([type="primary"])) .wrapper {
      flex-direction: row-reverse !important;
      justify-content: space-between !important;
      width: 100%;
    }
    :host(:not([type="accent"]):not([type="primary"])) .sample {
      height: 0.75rem !important;
      background-color: color-mix(in oklch, var(--foreground) 30%, transparent) !important;
      box-shadow: none !important;
    }
    :host(:not([type="accent"]):not([type="primary"])) {
      flex: 1;
    }
  `,

  /* shadcn Tooltip: high-contrast inverse chip */
  "simple-tooltip": css`
    #tooltip {
      font-family: var(--font-sans) !important;
      font-size: 0.75rem !important;
      font-weight: 500 !important;
      line-height: 1rem !important;
      color: var(--background) !important;
      background: var(--foreground) !important;
      border: 0 !important;
      border-radius: var(--radius-sm) !important;
      padding: 0.3125rem 0.625rem !important;
      box-shadow: 0 2px 8px rgb(0 0 0 / 0.15) !important;
      opacity: 1 !important;
      white-space: nowrap;
    }
  `,

  /* ---------- editor canvas ---------- */
  "hax-body": css`
    /* one ring: the selected block's ring, label and drag handle are drawn
       by oer-block-frame, so none of HAX's outlines, on the selected
       block (at any depth, from h-a-x's styles) or on hover. (Text is
       start-aligned by blocks/course-site/cs-content.js.) */
    :host {
      --hax-body-active-outline: none;
    }
    ::slotted(*:hover),
    ::slotted([data-hax-active]) {
      outline: 0 !important;
    }
    /* page-break is shown as a compact button that marks its own state */
    ::slotted(page-break),
    ::slotted(page-break:hover),
    ::slotted(page-break[data-hax-active]) {
      outline: 0 !important;
    }
    /* a course site's or OER Courses' page details are in the editing bar,
       and its page starts where readers' does: the button takes no room
       (out of the flow, not display, which its own skin sets) and isn't
       seen. Not visibility: hidden, which moves the caret Chrome gives a
       key pressed in the content with none into the hero's tagline */
    :host([data-oer-microsite]) ::slotted(page-break) {
      position: absolute !important;
      opacity: 0 !important;
      pointer-events: none !important;
    }
    /* a new image starts with no picture (oer-block-inserter STARTERS):
       a box to select, rather than nothing */
    ::slotted(img:not([src])) {
      display: block;
      width: 16rem;
      max-width: 100%;
      aspect-ratio: 3 / 2;
      box-sizing: border-box;
      border: 1px solid var(--input-border);
      border-radius: var(--radius-md);
      background: var(--muted);
    }
  `,

  /* column layouts while editing: no stock borders or outlines; the
     layout around the selection is outlined by oer-block-frame instead */
  "grid-plate": css`
    :host([data-hax-ray]) div ::slotted(*),
    :host([data-hax-ray]) div ::slotted(*:hover),
    :host([data-hax-ray]) div ::slotted([data-hax-active]),
    :host([data-hax-ray]) div ::slotted([data-hax-active]:hover) {
      border: 0 !important;
      outline: 0 !important;
    }
    :host([data-hax-ray]) [data-layout-slotname],
    :host([data-hax-ray]) [data-layout-slotname]:hover {
      outline: 0 !important;
    }
    :host([data-hax-ray]) div ::slotted(img:not([src])) {
      display: block;
      width: 16rem;
      max-width: 100%;
      aspect-ratio: 3 / 2;
      box-sizing: border-box;
      border: 1px solid var(--input-border);
      border-radius: var(--radius-md);
      background: var(--muted);
    }
  `,

  /* Site Settings sub-dialogs */
  "editable-table-display": css`
    :host {
      font-family: var(--font-sans) !important;
      border: 0 !important;
      outline: 0 !important;
    }
    /* the outer container's border already frames the table */
    [class*="table"],
    .wrapper {
      border: 0 !important;
      box-shadow: none !important;
    }
    table {
      width: 100% !important;
      border-collapse: collapse !important;
      border: 0 !important;
      font-size: 0.8125rem !important;
    }
    th,
    thead td {
      height: 2.5rem !important;
      padding: 0 0.75rem !important;
      text-align: start !important;
      font-weight: 500 !important;
      color: var(--muted-foreground) !important;
      background: transparent !important;
      border: 0 !important;
      border-bottom: 1px solid var(--border) !important;
      white-space: nowrap !important;
    }
    td {
      padding: 0.5rem 0.75rem !important;
      border: 0 !important;
      border-bottom: 1px solid var(--border) !important;
      vertical-align: middle !important;
      background: transparent !important;
    }
    tbody tr:hover td {
      background: color-mix(in srgb, var(--muted) 50%, transparent) !important;
    }
    caption {
      font-weight: 600 !important;
      text-align: start !important;
    }
  `,
  "haxcms-files-admin-dialog": css`
    :host {
      display: block !important;
      max-width: 100% !important;
      min-width: 0 !important;
    }
    .shell,
    .panel {
      max-width: 100% !important;
      min-width: 0 !important;
      box-sizing: border-box !important;
    }
    /* the file table scrolls inside the dialog instead of spilling out */
    .tw {
      max-width: 100% !important;
      overflow-x: auto !important;
      border: 1px solid var(--border) !important;
      border-radius: var(--radius-lg) !important;
    }
    .upload-row {
      display: flex !important;
      flex-wrap: wrap !important;
      align-items: center !important;
      gap: 0.75rem !important;
      padding: 0.75rem !important;
      border: 1px dashed var(--input-border, var(--border)) !important;
      border-radius: var(--radius-lg) !important;
      background: color-mix(in srgb, var(--muted) 40%, transparent) !important;
    }
    .status {
      margin: 0.5rem 0 !important;
      font-size: 0.8125rem !important;
      color: var(--muted-foreground) !important;
    }
    table {
      width: 100% !important;
      border-collapse: collapse !important;
      border: 0 !important;
      font-family: var(--font-sans) !important;
      font-size: 0.8125rem !important;
    }
    th {
      height: 2.5rem !important;
      padding: 0 0.75rem !important;
      text-align: start !important;
      font-weight: 500 !important;
      color: var(--muted-foreground) !important;
      background: transparent !important;
      border: 0 !important;
      border-bottom: 1px solid var(--border) !important;
      white-space: nowrap !important;
    }
    td {
      padding: 0.5rem 0.75rem !important;
      border: 0 !important;
      border-bottom: 1px solid var(--border) !important;
      vertical-align: middle !important;
      background: transparent !important;
    }
    tr:last-child td {
      border-bottom: 0 !important;
    }
    a {
      color: var(--link, var(--primary)) !important;
    }
  `,
  "haxcms-theme-picker": css`
    :host {
      font-family: var(--font-sans) !important;
    }
    legend {
      font-size: 0.875rem !important;
      font-weight: 600 !important;
    }
    .description {
      font-size: 0.8125rem !important;
      color: var(--muted-foreground) !important;
    }
    .option {
      border: 1px solid var(--border) !important;
      border-radius: var(--radius-lg) !important;
      background: var(--card, var(--background)) !important;
      box-shadow: none !important;
    }
    .option:hover {
      border-color: color-mix(in srgb, var(--primary) 45%, var(--border)) !important;
    }
    .option.selected {
      border-color: var(--primary) !important;
      box-shadow: 0 0 0 1px var(--primary) !important;
    }
    .option:focus-within {
      outline: 2px solid var(--ring) !important;
      outline-offset: 2px !important;
    }
    /* shadcn Badge: Active = primary, Selected = outline */
    .flag {
      padding: 0 0.5rem !important;
      border-radius: 999px !important;
      font-family: var(--font-sans) !important;
      font-size: 0.6875rem !important;
      font-weight: 600 !important;
      line-height: 1.25rem !important;
      letter-spacing: normal !important;
      text-transform: none !important;
    }
    .flag.active {
      background: var(--primary) !important;
      color: var(--primary-foreground) !important;
      border: 0 !important;
    }
    .flag.selected {
      background: var(--background) !important;
      color: var(--foreground) !important;
      border: 1px solid var(--border) !important;
    }
    .theme-name {
      font-size: 0.875rem !important;
      font-weight: 500 !important;
      line-height: 1.3 !important;
      color: var(--foreground) !important;
    }
    .preview-fallback {
      font-size: 0.75rem !important;
      color: var(--muted-foreground) !important;
      background: var(--muted) !important;
    }
  `,

  /* ---------- every HAX dialog: shadcn Dialog ---------- */
  // callers pass titlebar colours as inline custom properties on the host;
  // :host !important outranks an inline (outer, normal) declaration
  "simple-modal": css`
    /* title breadcrumb (Site Settings > Appearance): icon, gap, text */
    .breadcrumb-button,
    [class*="breadcrumb"] {
      display: inline-flex !important;
      align-items: center !important;
      gap: 0.375rem !important;
    }
    .breadcrumb-icon {
      --simple-icon-height: 1rem;
      --simple-icon-width: 1rem;
      width: 1rem !important;
      height: 1rem !important;
      color: var(--muted-foreground) !important;
    }
    :host {
      --simple-modal-titlebar-background: var(--background) !important;
      --simple-modal-titlebar-color: var(--foreground) !important;
      --simple-modal-titlebar-height: auto !important;
      --simple-modal-titlebar-line-height: 1.4 !important;
      --simple-modal-titlebar-padding: 0 !important;
      --simple-modal-header-background: var(--background) !important;
      --simple-modal-header-color: var(--foreground) !important;
      --simple-modal-content-container-background: var(--background) !important;
      --simple-modal-content-container-color: var(--foreground) !important;
      --simple-modal-buttons-background: var(--background) !important;
      --simple-modal-buttons-color: var(--foreground) !important;
      --simple-modal-button-background: var(--primary) !important;
      --simple-modal-button-color: var(--primary-foreground) !important;
      --simple-modal-backdrop-background: rgb(0 0 0 / 0.5) !important;
      --simple-modal-title-icon-size: 1rem !important;
      --simple-modal-titlebar-icon-height: 1rem !important;
      --simple-modal-titlebar-icon-width: 1rem !important;
      --dialog-border-radius: var(--radius-lg);
      /* size to content like shadcn Dialog, not a fixed 80vw x 80vh */
      --simple-modal-width: min(56rem, calc(100vw - 2rem)) !important;
      --simple-modal-max-width: calc(100vw - 2rem) !important;
      --simple-modal-height: auto !important;
      --simple-modal-min-height: 0 !important;
      --simple-modal-max-height: 85vh !important;
      --simple-icon-height: 1rem;
      --simple-icon-width: 1rem;
      font-family: var(--font-sans) !important;
    }
    /* [part=dialog] is the full-screen web-dialog host; the box itself is
       inside its shadow root and only reachable through its variables */
    web-dialog {
      --dialog-bg: var(--background);
      --dialog-color: var(--foreground);
      --dialog-border-radius: var(--radius-lg);
      --dialog-box-shadow: 0 0 0 1px var(--border), 0 16px 40px rgb(0 0 0 / 0.18);
      --dialog-backdrop-bg: transparent;
      --dialog-animation-duration: 0s;
      --dialog-padding: 0;
      /* the host is the full-screen fixed layer; dim with it directly (its
         own z-index:-1 #backdrop does not reliably paint over the page) */
      background: rgb(0 0 0 / 0.5) !important;
    }
    #titlebar {
      display: flex !important;
      align-items: center !important;
      gap: 0.5rem !important;
      min-height: 0 !important;
      padding: 1.25rem 1.5rem 0.75rem !important;
      background: var(--background) !important;
      color: var(--foreground) !important;
      border: 0 !important;
    }
    #simple-modal-title,
    [part="title"] {
      flex: 1;
      margin: 0 !important;
      padding: 0 !important;
      font-family: var(--font-sans) !important;
      font-size: 1.125rem !important;
      font-weight: 600 !important;
      line-height: 1.4 !important;
      letter-spacing: -0.01em !important;
      color: var(--foreground) !important;
      border: 0 !important;
    }
    #simple-modal-title *,
    .breadcrumbs {
      font-size: inherit !important;
      color: inherit !important;
    }
    .breadcrumbs simple-icon-lite,
    #simple-modal-title simple-icon-lite {
      --simple-icon-height: 1rem !important;
      --simple-icon-width: 1rem !important;
      width: 1rem !important;
      height: 1rem !important;
      color: var(--muted-foreground) !important;
    }
    #close {
      width: 2rem !important;
      height: 2rem !important;
      padding: 0 !important;
      border-radius: var(--radius-sm) !important;
      color: var(--muted-foreground) !important;
      --simple-icon-color: var(--muted-foreground);
      --simple-icon-width: 1rem !important;
      --simple-icon-height: 1rem !important;
    }
    #close:hover {
      background: var(--accent) !important;
    }
    #close:focus-visible,
    #close:focus-within {
      outline: 2px solid var(--ring) !important;
      outline-offset: 2px !important;
    }
    #headerbar {
      padding: 0 1.5rem !important;
    }
    #simple-modal-content,
    [part="content"] {
      margin: 0 !important;
      padding: 0.5rem 1.5rem 1.5rem !important;
      background: var(--background) !important;
      color: var(--foreground) !important;
      font-size: 0.875rem !important;
      line-height: 1.5 !important;
    }
    /* dialogs render their own footer; keep the modal's slot neutral */
    .buttons,
    [part="buttons"] {
      display: flex !important;
      justify-content: flex-end !important;
      gap: 0.5rem !important;
      padding: 0 1.5rem !important;
      background: var(--background) !important;
      border: 0 !important;
    }
  `,

  [DIALOG_TAGS]: css`
    :host {
      font-family: var(--font-sans) !important;
      font-size: 0.875rem;
      line-height: 1.5;
      color: var(--foreground);
      --simple-icon-height: 1rem;
      --simple-icon-width: 1rem;
    }
    h1,
    h2,
    h3,
    h4,
    h5 {
      font-family: var(--font-sans) !important;
      color: var(--foreground) !important;
      font-weight: 600 !important;
      letter-spacing: -0.01em !important;
      line-height: 1.3 !important;
      text-transform: none !important;
    }
    h1 {
      font-size: 1.25rem !important;
    }
    h2 {
      font-size: 1.125rem !important;
    }
    h3 {
      font-size: 1rem !important;
    }
    h4,
    h5 {
      font-size: 0.875rem !important;
    }
    p,
    li,
    label,
    td,
    th {
      font-size: 0.875rem !important;
    }
    p {
      color: var(--muted-foreground);
    }
    .buttons {
      display: flex !important;
      justify-content: flex-end !important;
      gap: 0.5rem !important;
      margin-top: 1rem !important;
      padding: 1rem 0 0 !important;
      background: transparent !important;
      border-top: 1px solid var(--border) !important;
    }
    /* collapsible settings groups -> shadcn Card with header */
    details.group {
      margin: 0 0 0.75rem !important;
      padding: 0 !important;
      background: var(--background) !important;
      border: 1px solid var(--border) !important;
      border-radius: var(--radius-lg) !important;
      box-shadow: none !important;
      overflow: hidden;
    }
    summary.group-summary {
      display: flex !important;
      align-items: center !important;
      gap: 0.5rem !important;
      min-height: 0 !important;
      padding: 0.75rem 1rem !important;
      background: transparent !important;
      color: var(--foreground) !important;
      font-size: 0.875rem !important;
      cursor: pointer;
      --simple-icon-height: 1rem;
      --simple-icon-width: 1rem;
      --simple-icon-color: var(--muted-foreground);
    }
    summary.group-summary simple-icon-lite {
      width: 1rem !important;
      height: 1rem !important;
      color: var(--muted-foreground) !important;
    }
    summary.group-summary h3,
    summary.group-summary h4 {
      flex: 1;
      margin: 0 !important;
      font-size: 0.875rem !important;
      font-weight: 600 !important;
    }
    summary.group-summary::after,
    summary.group-summary::marker {
      color: var(--muted-foreground) !important;
      font-size: 1rem !important;
      font-weight: 400 !important;
    }
    details.group[open] > summary.group-summary {
      border-bottom: 1px solid var(--border) !important;
    }
    .group-body {
      padding: 1rem !important;
    }
    .actions {
      display: flex !important;
      justify-content: flex-end !important;
      gap: 0.5rem !important;
      padding: 1rem 0 0 !important;
      background: transparent !important;
      border-top: 1px solid var(--border) !important;
    }
    button.action,
    .actions button {
      ${unsafeCSS(buttonVariants)}
      height: 2.25rem !important;
      padding: 0 1rem !important;
      font-size: 0.875rem !important;
      background: var(--primary) !important;
      color: var(--primary-foreground) !important;
      border: 0 !important;
      border-radius: var(--radius-md) !important;
    }
    button.action.secondary,
    button.action.cancel,
    .actions button.secondary,
    .actions button.cancel {
      background: var(--background) !important;
      color: var(--foreground) !important;
      border: 1px solid var(--input-border) !important;
    }
    .hax-modal-btn,
    button.hax-modal-btn {
      ${unsafeCSS(buttonVariants)}
      background: var(--primary) !important;
      color: var(--primary-foreground) !important;
      font-size: 0.875rem !important;
      height: 2.25rem !important;
      padding: 0 1rem !important;
      border-radius: var(--radius-md) !important;
      border: 0 !important;
    }
    .hax-modal-btn:hover {
      background: color-mix(in oklch, var(--primary) 90%, black) !important;
    }
    .hax-modal-btn.import,
    .hax-modal-btn.cancel,
    .hax-modal-btn.secondary,
    .hax-modal-btn[data-variant="outline"] {
      background: var(--background) !important;
      color: var(--foreground) !important;
      border: 1px solid var(--input-border) !important;
    }
    .hax-modal-btn.import:hover,
    .hax-modal-btn.cancel:hover,
    .hax-modal-btn.secondary:hover {
      background: var(--accent) !important;
      color: var(--accent-foreground) !important;
    }
    .hax-modal-btn.danger,
    .hax-modal-btn.delete {
      background: var(--destructive) !important;
      color: var(--destructive-foreground) !important;
    }
    button:focus-visible,
    a:focus-visible {
      ${focusRing}
    }
  `,

  /* link (and other inline) prompts: shadcn Popover with a form; layered
     above oer-block-rail, which it often overlaps */
  "rich-text-editor-prompt": css`
    #prompt {
      z-index: 9995 !important;
    }
    #form {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      padding: 0.75rem;
      font-family: var(--font-sans);
    }
    .actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
    }
  `,

  /* confirm prompts: shadcn AlertDialog (outline cancel + destructive) */
  "hax-confirm-dialog": css`
    .confirm-shell {
      background: transparent !important;
      background-image: none !important;
      border: 0 !important;
      padding: 0 !important;
    }
    .message {
      margin: 0 0 1rem !important;
      font-size: 0.875rem !important;
      color: var(--muted-foreground) !important;
    }
    .actions {
      border-top: 0 !important;
      padding-top: 0 !important;
    }
    .actions button:not(.destructive) {
      background: var(--background) !important;
      color: var(--foreground) !important;
      border: 1px solid var(--input-border) !important;
    }
    .actions button:not(.destructive):hover {
      background: var(--accent) !important;
    }
    .actions button.destructive {
      background: var(--destructive) !important;
      color: var(--destructive-foreground) !important;
    }
  `,

  /* site settings launcher: shadcn Card grid */
  "haxcms-site-settings-dashboard": css`
    .dashboard-shell {
      display: flex !important;
      flex-direction: column !important;
      gap: 1.25rem !important;
    }
    .primary-grid,
    .advanced-grid {
      gap: 0.75rem !important;
    }
    .dashboard-item {
      height: auto !important;
      min-height: 0 !important;
    }
    .dashboard-action {
      display: flex !important;
      flex-direction: column !important;
      align-items: flex-start !important;
      justify-content: flex-end !important;
      gap: 0.75rem !important;
      width: 100% !important;
      height: 6rem !important;
      min-height: 0 !important;
      padding: 1rem !important;
      font-family: var(--font-sans) !important;
      font-size: 0.875rem !important;
      font-weight: 500 !important;
      text-align: start !important;
      color: var(--card-foreground) !important;
      background: var(--card) !important;
      border: 1px solid var(--border) !important;
      border-radius: var(--radius-lg) !important;
      box-shadow: none !important;
      --simple-icon-height: 1.25rem !important;
      --simple-icon-width: 1.25rem !important;
      --simple-icon-color: var(--muted-foreground);
    }
    .dashboard-action.advanced {
      height: 4.5rem !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: flex-start !important;
      --simple-icon-height: 1rem !important;
      --simple-icon-width: 1rem !important;
    }
    .dashboard-action simple-icon-lite,
    .dashboard-action simple-icon {
      width: 1.25rem !important;
      height: 1.25rem !important;
      color: var(--muted-foreground) !important;
    }
    .dashboard-action.advanced simple-icon-lite,
    .dashboard-action.advanced simple-icon {
      width: 1rem !important;
      height: 1rem !important;
    }
    .dashboard-action:hover {
      background: var(--accent) !important;
      color: var(--accent-foreground) !important;
      border-color: var(--accent) !important;
    }
    .dashboard-action:focus-visible {
      ${focusRing}
    }
    .advanced-heading {
      display: flex !important;
      align-items: center !important;
      gap: 0.75rem !important;
    }
    .advanced-title {
      margin: 0 !important;
      font-size: 0.75rem !important;
      font-weight: 500 !important;
      text-transform: uppercase !important;
      letter-spacing: 0.06em !important;
      color: var(--muted-foreground) !important;
    }
    .advanced-rule {
      flex: 1;
      border: 0 !important;
      border-top: 1px solid var(--border) !important;
      height: 0 !important;
    }
  `,

  /* ---------- outline designer (site structure) ---------- */
  "outline-designer": css`
    :host {
      font-family: var(--font-sans) !important;
      font-size: 0.875rem !important;
      --simple-icon-height: 1rem;
      --simple-icon-width: 1rem;
      --simple-icon-color: var(--muted-foreground);
    }
    .controls {
      display: flex !important;
      gap: 0.25rem !important;
      padding: 0 0 0.75rem !important;
      background: transparent !important;
    }
    .controls .control {
      height: 2rem !important;
      min-width: 2rem !important;
      background: transparent !important;
      --simple-toolbar-button-height: 2rem;
      --simple-toolbar-button-min-width: 2rem;
      --simple-toolbar-button-border-width: 1px;
      --simple-toolbar-button-border-color: var(--input-border);
    }
    #list {
      margin: 0 !important;
      padding: 0 !important;
      border: 1px solid var(--border) !important;
      border-radius: var(--radius-md) !important;
      overflow: hidden;
    }
    li.item {
      display: flex !important;
      align-items: center !important;
      min-height: 2.5rem !important;
      margin: 0 !important;
      padding: 0 0.5rem !important;
      border: 0 !important;
      border-bottom: 1px solid var(--border) !important;
      background: var(--background) !important;
      color: var(--foreground) !important;
      box-shadow: none !important;
    }
    li.item:last-child {
      border-bottom: 0 !important;
    }
    li.item:hover,
    li.item:focus-within {
      background: var(--accent) !important;
    }
    .item-leading-operations {
      display: flex !important;
      align-items: center !important;
      gap: 0.125rem !important;
      height: 2.5rem !important;
    }
    .drag-handle,
    .actions-menu-button,
    .collapse-slot simple-icon-button-lite,
    .controls .control {
      --simple-icon-height: 1rem !important;
      --simple-icon-width: 1rem !important;
    }
    .drag-handle,
    .actions-menu-button,
    .collapse-slot simple-icon-button-lite {
      width: 1.75rem !important;
      height: 1.75rem !important;
      background: transparent !important;
      border-radius: var(--radius-sm) !important;
      --simple-toolbar-button-height: 1.75rem;
      --simple-toolbar-button-min-width: 1.75rem;
    }
    .drag-handle {
      cursor: grab;
    }
    .label {
      font-size: 0.875rem !important;
      font-weight: 400 !important;
      color: var(--foreground) !important;
    }
    .actions-menu {
      font-size: 0.875rem !important;
    }
  `,

  /* ---------- Merlin: shadcn Command dialog ----------
     HAX 26.12's super-daemon: a title bar with Merlin, an 880px window
     with a details pane (description and Run), a bordered search field,
     a footer of key hints. It's drawn in HAX's admin colours
     (--hax-ui-*, which made it dark on a light page): here those point
     at our tokens, and it's shadcn's Command dialog: the search row, the
     list, the hints. Command search (Mod+Shift+K) and the rail's Symbol…
     and Emoji… (HAX's insert-symbol and insert-emoji programs) use it. */
  "super-daemon": css`
    ${DAEMON_COLOURS}
    web-dialog {
      --dialog-border-radius: var(--radius-lg);
      --dialog-backdrop-bg: rgb(0 0 0 / 0.5);
      --dialog-animation-duration: 0s;
      color: var(--popover-foreground);
    }
    web-dialog::part(dialog) {
      --dialog-width: min(40rem, calc(100vw - 2rem));
      --dialog-height: min(30rem, calc(100dvh - 4rem));
      color: var(--popover-foreground);
      background-color: var(--popover);
      box-shadow: 0 0 0 1px var(--border), 0 16px 40px rgb(0 0 0 / 0.18);
      color-scheme: inherit;
    }
    web-dialog[open] {
      background: rgb(0 0 0 / 0.5) !important;
    }
    @media screen and (max-width: 768px) {
      web-dialog::part(dialog) {
        --dialog-width: 100vw;
        --dialog-height: 100dvh;
        --dialog-border-radius: 0;
      }
    }
    /* the title bar is only its close button, in the search row's corner
       (the dialog keeps its name for screen readers: aria-label) */
    .titlebar {
      position: absolute !important;
      top: 0.5rem;
      right: 0.5rem;
      z-index: 2;
      min-height: 0 !important;
      height: auto !important;
      padding: 0 !important;
      background: transparent !important;
      border: 0 !important;
    }
    .titlebar > svg,
    .titlebar h2,
    .titlebar .keys {
      display: none !important;
    }
    /* shadcn Dialog close: small ghost X */
    #cancel {
      display: inline-grid !important;
      place-items: center;
      margin: 0 !important;
      width: 2rem !important;
      height: 2rem !important;
      padding: 0 !important;
      border: 0 !important;
      border-radius: var(--radius-sm) !important;
      background: transparent !important;
      color: var(--muted-foreground) !important;
      cursor: pointer;
      --simple-icon-height: 1rem;
      --simple-icon-width: 1rem;
      --simple-icon-color: var(--muted-foreground);
    }
    #cancel:hover {
      background: var(--accent) !important;
      color: var(--foreground) !important;
    }
    #cancel:focus-visible {
      outline: 2px solid var(--ring) !important;
      outline-offset: 2px;
    }
  `,
  "super-daemon-ui": css`
    ${DAEMON_COLOURS}
    :host {
      font-family: var(--font-sans) !important;
      font-size: 0.875rem;
      color: var(--popover-foreground) !important;
      background: var(--popover) !important;
    }
    /* the search row: no box of its own, a rule under it (HAX's
       super-daemon-search.merlin rule takes away the search's own border,
       so the rule is the list's) */
    super-daemon-search,
    :host([mini]) super-daemon-search {
      margin: 0 !important;
      padding: 0 3rem 0 0.75rem !important;
    }
    .body,
    :host([mini]) .body {
      border-top: 1px solid var(--border) !important;
    }
    /* the details pane repeats the row (its name, where it is in HAX) and
       its Run button what Enter and a click do */
    .details {
      display: none !important;
    }
    .results {
      padding: 0.25rem 0 !important;
    }
    .no-results {
      margin: 2rem 1rem !important;
      font-weight: 400 !important;
      color: var(--muted-foreground);
    }
    .loading {
      text-align: center;
      font-size: 0.875rem !important;
      color: var(--muted-foreground) !important;
    }
    .footer,
    :host([mini]) .footer {
      min-height: 2.25rem;
      gap: 1rem;
      padding: 0 0.75rem;
      font-size: 0.75rem;
      color: var(--muted-foreground);
      background: transparent !important;
      border-top: 1px solid var(--border);
    }
    /* shadcn Kbd */
    kbd,
    .hax-ui-kbd {
      display: inline-grid;
      place-items: center;
      min-width: 1.25rem;
      height: 1.25rem;
      padding: 0 0.25rem;
      box-sizing: border-box;
      font-family: var(--font-sans);
      font-size: 0.75rem;
      font-weight: 500;
      line-height: 1;
      color: var(--muted-foreground);
      background: var(--muted);
      border: 0;
      border-radius: var(--radius-sm);
      box-shadow: none;
    }
    .results-stats,
    .mini-results-counter {
      font-size: 0.75rem !important;
      color: var(--muted-foreground) !important;
    }
  `,
  "super-daemon-search": css`
    ${DAEMON_COLOURS}
    :host {
      font-family: var(--font-sans) !important;
    }
    .field,
    :host([mini]) .field {
      width: 100% !important;
      height: 3rem !important;
      gap: 0.5rem !important;
      padding: 0 !important;
      border: 0 !important;
      border-radius: 0 !important;
      background: transparent !important;
      box-shadow: none !important;
    }
    .field:hover,
    .field:focus-within {
      border: 0 !important;
      box-shadow: none !important;
    }
    /* shadcn's search icon in place of Merlin */
    .field > svg,
    .merlin-traveler {
      display: none !important;
    }
    .field::before {
      content: "";
      flex: none;
      width: 1rem;
      height: 1rem;
      background: var(--muted-foreground);
      mask: url("${unsafeCSS(LUCIDE_ICONS["icons:search"] || "")}") center / contain no-repeat;
    }
    simple-fields-field {
      --simple-fields-color: var(--popover-foreground);
      --simple-fields-placeholder-color: var(--muted-foreground);
      --simple-fields-placeholder-focus-color: var(--muted-foreground);
    }
    simple-fields-field::part(option-input) {
      font-size: 0.875rem !important;
      height: 2.5rem !important;
      padding: 0 !important;
      color: var(--popover-foreground) !important;
      background: transparent !important;
      border: 0 !important;
      box-shadow: none !important;
      outline: none !important;
    }
    /* what the search is for ("Insert symbol"): a muted badge */
    .program,
    :host([mini]) .program {
      height: 1.375rem !important;
      padding: 0 0.5rem !important;
      font-size: 0.75rem !important;
      font-weight: 500 !important;
      color: var(--foreground) !important;
      background: var(--muted) !important;
      border-radius: var(--radius-sm) !important;
    }
    .shortcut {
      font-size: 0.75rem !important;
      font-weight: 500 !important;
      border: 0 !important;
      background: var(--muted) !important;
      color: var(--muted-foreground) !important;
    }
    .voice {
      display: none !important;
    }
  `,
  "super-daemon-row": css`
    ${DAEMON_COLOURS}
    :host {
      margin: 0 0.25rem !important;
      font-family: var(--font-sans) !important;
      font-size: 0.875rem !important;
      --super-daemon-row-icon: 1rem;
    }
    .row,
    :host([mini]) .row {
      gap: 0.75rem !important;
      min-height: 2.5rem !important;
      padding: 0.25rem 0.5rem !important;
      border-radius: var(--radius-sm) !important;
      transition: none !important;
    }
    :host([hovered]:not([active])) .row {
      background: color-mix(in oklab, var(--accent) 50%, transparent) !important;
    }
    :host([active]) .row {
      background: var(--accent) !important;
      color: var(--accent-foreground) !important;
      box-shadow: none !important;
    }
    :host(:focus-visible) .row {
      outline: 2px solid var(--ring) !important;
      outline-offset: -2px !important;
    }
    /* a symbol or an emoji in a tile, big enough to tell apart; an icon
       on its own */
    .tile {
      width: 2rem !important;
      height: 2rem !important;
      border-radius: var(--radius-sm) !important;
      color: var(--foreground) !important;
      background: var(--muted) !important;
    }
    :host([active]) .tile {
      color: var(--foreground) !important;
      background: var(--background) !important;
    }
    .result-textCharacter {
      font-size: 1.125rem !important;
    }
    .label-wrap .action,
    :host([active]) .label-wrap .action {
      font-size: 0.875rem !important;
      font-weight: 400 !important;
      line-height: 1.25rem !important;
    }
    .label-wrap .path {
      font-size: 0.75rem !important;
      color: var(--muted-foreground) !important;
    }
    /* where a symbol or emoji is in HAX ("HAX › text › symbol › ¡") says
       nothing the tile doesn't */
    :host([text-character]:not([text-character=""])) .path {
      display: none !important;
    }
    .group-label {
      font-size: 0.75rem !important;
      font-weight: 500 !important;
      letter-spacing: 0 !important;
      text-transform: none !important;
      color: var(--muted-foreground) !important;
      padding: 0.5rem 0.5rem 0.25rem !important;
    }
    .group-label::after {
      display: none !important;
    }
    .shortcut {
      font-size: 0.75rem !important;
      font-weight: 500 !important;
      border: 0 !important;
      background: var(--muted) !important;
      color: var(--muted-foreground) !important;
    }
    .enter-icon {
      color: var(--muted-foreground) !important;
    }
    .tags {
      display: none !important;
    }
  `,

  // stock top bar is replaced by theme controls; collapse it entirely
  "haxcms-site-editor-ui": css`
    :host {
      --top-bar-height: 0px !important;
      height: 0 !important;
      min-height: 0 !important;
      overflow: hidden !important;
      opacity: 0 !important;
      pointer-events: none !important;
    }
  `,
  "app-hax-top-bar": css`
    :host {
      --top-bar-height: 3.5rem !important;
      /* HAX's is white or pure black; the theme's own background instead */
      --bg-color: var(--background) !important;
    }
  `,
};
