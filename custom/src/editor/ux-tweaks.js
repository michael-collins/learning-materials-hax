/**
 * Behavioural changes to stock HAX editor elements, aimed at perceivability:
 * nothing important hidden behind overflow menus, sensible panels open by
 * default. Each tweak patches one element class once it is defined.
 */

function onDefined(tag, fn) {
  customElements.whenDefined(tag).then(() => fn(customElements.get(tag)));
}

const SOURCE_LABELS = {
  "editor:format-clear": "Clean",
  "hax:format-textblock": "Prettify",
  "icons:content-copy": "Copy",
};

// the settings form's upload and list fields, whose buttons are made
// reachable (below), and those buttons' words in sentence case
const FIELD_BUTTON_HOSTS = new Set(["hax-upload-field", "simple-fields-upload", "simple-fields-array", "simple-fields-array-item"]);
const FIELD_BUTTON_LABELS = { "Expand All": "Expand all", "Collapse All": "Collapse all", "Add Item": "Add item" };

export function installUxTweaks() {
  // HAX 26.12's in-place editing (haxcms-elements/lib/core/micros/
  // haxcms-in-place.js) wraps the page title, site title, tags and media
  // banner for signed-in readers: a dashed box on hover, a pencil over the
  // title's end, double-click to change an icon or image, drop an image on
  // it. Here a page's title and details change in Page details, so under
  // this theme it's never available (_updateAvailable, which follows the
  // store, decides it), and it draws just the text it wraps.
  onDefined("haxcms-in-place", (Cls) => {
    const proto = Cls.prototype;
    const update = proto._updateAvailable;
    if (typeof update !== "function" || proto.__oerOff) return;
    proto.__oerOff = true;
    proto._updateAvailable = function (...args) {
      update.apply(this, args);
      if (this.available && globalThis.document.querySelector("custom-oer-docs-theme")) {
        if (this.open) this._close?.(false);
        this.available = false;
      }
    };
    for (const el of globalThis.document.querySelectorAll("custom-oer-docs-theme haxcms-in-place, custom-oer-docs-theme * haxcms-in-place")) el._updateAvailable();
  });
  // Text formatting toolbar: stock collapses every formatting control into a
  // "more" (⋮) button. SimpleToolbar supports alwaysExpanded; force it on at
  // the class level (instances are created lazily inside hax-body, so
  // patching individual elements races their creation).
  // hax-toolbar also hides "Update HTML" in the Source panel this way.
  for (const tag of ["hax-text-editor-toolbar", "rich-text-editor-toolbar", "hax-toolbar"]) {
    onDefined(tag, (Cls) => {
      const proto = Cls.prototype;
      if (proto.__oerExpanded) return;
      Object.defineProperty(proto, "alwaysExpanded", {
        get: () => true,
        set: () => {},
        configurable: true,
      });
      const updated = proto.updated;
      proto.updated = function (changed) {
        updated?.call(this, changed);
        if (this.collapsed) this.collapsed = false;
      };
      proto.__oerExpanded = true;
    });
  }

  // Colour swatch grids print no names; expose each as a tooltip.
  onDefined("simple-fields-field", (Cls) => {
    const proto = Cls.prototype;
    const updated = proto.updated;
    const name = (option) => {
      const sample = option.querySelector('d-d-d-sample[type="accent"], d-d-d-sample[type="primary"]');
      return sample?.shadowRoot?.querySelector(".label")?.textContent?.trim();
    };
    proto.updated = function (changed) {
      updated?.call(this, changed);
      if (this.type !== "radio") return;
      requestAnimationFrame(() => {
        for (const option of this.shadowRoot?.querySelectorAll('[part="option"]') ?? []) {
          const label = name(option);
          if (label && option.title !== label) option.title = label;
        }
      });
    };
  });

  // Insert panel: the block filter has a label but no placeholder hint.
  onDefined("hax-gizmo-browser", (Cls) => {
    const proto = Cls.prototype;
    const updated = proto.updated;
    proto.updated = function (changed) {
      updated?.call(this, changed);
      const f = this.shadowRoot?.querySelector("#inputfilter");
      if (f && !f.placeholder) f.placeholder = "Search blocks…";
    };
  });

  // Block hover previews render in simple-popover-manager; flag it while it
  // holds one so the skin can move the card outside the editor panel.
  whenElement("simple-popover-manager", (mgr) => {
    const flag = () =>
      mgr.toggleAttribute("data-oer-preview", !!mgr.querySelector("hax-element-demo"));
    new MutationObserver(flag).observe(mgr, { childList: true, subtree: true });
    flag();
  });

  // Source panel: its actions are icon-only; show their text labels.
  onDefined("hax-view-source", (Cls) => {
    const proto = Cls.prototype;
    const updated = proto.updated;
    proto.updated = function (changed) {
      updated?.call(this, changed);
      this.shadowRoot?.querySelector("hax-toolbar")?.setAttribute("data-oer-source", "");
      for (const b of this.shadowRoot?.querySelectorAll("hax-tray-button") ?? []) {
        if (!b.showTextLabel) b.showTextLabel = true;
        b.setAttribute("data-oer-labelled", "");
        // short labels so the secondary actions fit one row in the panel
        const short = SOURCE_LABELS[b.icon];
        if (short && b.label !== short) b.label = short;
      }
    };
  });

  // Upload and list fields in block settings (a video's address, poster
  // and captions): their buttons (Upload.., Select media.., Add item) are
  // toolbar buttons outside a toolbar, so none was ever the toolbar's
  // current item, the one Tab stops at, and the keyboard couldn't reach
  // them. Each is a stop of its own here, without aria-controls naming a
  // part of another shadow root (axe: an invalid value), and the list's
  // are in sentence case.
  onDefined("simple-toolbar-button", (Cls) => {
    const proto = Cls.prototype;
    const updated = proto.updated;
    proto.updated = function (changed) {
      updated?.call(this, changed);
      if (!FIELD_BUTTON_HOSTS.has(this.getRootNode()?.host?.localName)) return;
      if (!this.isCurrentItem) this.isCurrentItem = true;
      if (this.controls) this.controls = "";
      const words = FIELD_BUTTON_LABELS[this.label];
      if (words) this.label = words;
    };
  });

  // …and an upload's own file input, hidden from sight and from screen
  // readers, isn't a stop either: Upload.. opens it
  onDefined("simple-file-upload", (Cls) => {
    const proto = Cls.prototype;
    const updated = proto.updated;
    proto.updated = function (changed) {
      updated?.call(this, changed);
      const input = this.shadowRoot?.querySelector("input.hidden-input");
      if (input && input.tabIndex !== -1) input.tabIndex = -1;
    };
  });

  // …and their address fields ask the browser for autocomplete="both",
  // aria-autocomplete's word, not the browser's (axe: an invalid value)
  onDefined("simple-fields-url-combo", (Cls) => {
    const proto = Cls.prototype;
    const updated = proto.updated;
    proto.updated = function (changed) {
      updated?.call(this, changed);
      this.shadowRoot?.querySelector("input[autocomplete='both']")?.setAttribute("autocomplete", "off");
    };
  });
}

/**
 * The editor panel (hax-tray) is only shown inside oer-settings-dialog
 * (block settings, HTML source). A block's settings are one short list
 * (block-settings.js): "Configure" stays expanded, with its heading
 * hidden (editor-skin.js). The panel's scrolling body isn't a stop for
 * Tab of its own, nor a live region reading the whole form out as it
 * changes: the dialog names the block, and Tab goes to the fields.
 */

function whenElement(tag, fn) {
  const doc = globalThis.document;
  const found = doc.querySelector(tag);
  if (found) return fn(found);
  const mo = new MutationObserver(() => {
    const el = doc.querySelector(tag);
    if (el) {
      mo.disconnect();
      fn(el);
    }
  });
  mo.observe(doc.body, { childList: true });
}

export function installTrayEnhancer() {
  whenElement("hax-tray", async (tray) => {
    await customElements.whenDefined("hax-tray");
    await tray.updateComplete;
    if (!tray.shadowRoot || tray.__oerEnhanced) return;
    tray.__oerEnhanced = true;
    let lastConfigure = null;

    const enhance = () => {
      const root = tray.shadowRoot;
      const detail = root.querySelector("#tray-detail");
      if (detail && detail.getAttribute("tabindex") !== "-1") detail.setAttribute("tabindex", "-1");
      if (detail && detail.getAttribute("aria-live") !== "off") detail.setAttribute("aria-live", "off");
      // HAX re-renders the section elements after the form itself, so key
      // off the Configure section's identity rather than the form's
      const configure = root.querySelector('a11y-collapse[id="settings.configure"]');
      if (configure && configure !== lastConfigure) {
        lastConfigure = configure;
        requestAnimationFrame(() => {
          if (!configure.expanded) configure.expanded = true;
        });
      }
    };
    new MutationObserver(enhance).observe(tray.shadowRoot, { childList: true, subtree: true, attributeFilter: ["tabindex", "aria-live"] });
    enhance();
  });
}
