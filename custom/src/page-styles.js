/**
 * The site's page-level styles: rules for the document itself (the loading
 * screen, the colour scheme, what readers never see), which a theme's
 * shadow root can't reach. They were theme/theme.css, which HAX up to 26.8
 * linked from build-haxcms.js; from 26.12 HAX loads nothing from theme/
 * ("custom/ replaced it", .well-known/agent-skills/hax-managed-files), and
 * index.html is wholly HAX's, so the theme's bundle adds them to the page
 * the moment it loads: custom.js imports this first. HAX 26.12 imports the
 * bundle early (index.html's data-haxcms-boot), before the page is built;
 * until then, on the editing server, the loading screen is HAX's own. The
 * published copy has them from the first frame: scripts/build-pages.mjs
 * writes CSS into every page file's head, and then this adds nothing.
 *
 * Under every theme, like theme.css was: the rules are keyed on our own
 * markers (#loading's [data-oer-*], custom-oer-docs-theme).
 */
import { LOADER_SETTINGS } from "./loader/loader-settings.js";

export const CSS = `
/* The loading screen (#loading, HAX's): our building figure
   (loader/site-loader.js draws it in the page, in the site's light/dark
   choice, [data-oer-scheme]) instead of HAX's own, held until the figure
   has built its page ([data-oer-loader]), then dissolved into the site.
   The colours are the site's own page backgrounds. */
html body #loading {
  --oer-figure-size: ${LOADER_SETTINGS.size}px;
  background-color: #f7f8f8;
  transition: background-color 0.3s ease;
}
html body #loading .progress-line {
  display: none;
}
html body #loading div.messaging {
  top: 50%;
  transform: translateY(-55%);
  color: #5b616e;
}
/* until the figure is drawn, an image of its empty plate in the system's
   colour scheme (theme/building.svg, building-dark.svg, made by
   nu-hax/scripts/make-building-figure.mjs; the folder HAX no longer reads
   is still served) */
html body #loading div.messaging::before {
  content: "";
  background: url("theme/building.svg") center / contain no-repeat;
}
html[data-oer-loader] body #loading div.messaging::before {
  display: none;
}
html body #loading div.messaging::before,
html body #loading .oer-loader-figure {
  display: block;
  width: min(var(--oer-figure-size), 78vw);
  aspect-ratio: 4 / 3;
  margin: 0 auto 0.25rem;
}
/* HAX's words: an h1 up to 26.8, p.ld-label from 26.12 */
html body #loading div.messaging :is(h1, .ld-label) {
  font-size: 0 !important;
  line-height: 1.5;
  margin: 0;
}
html body #loading div.messaging :is(h1, .ld-label)::after {
  content: "Building the page";
  font: 500 14px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif;
  letter-spacing: 0.01em;
}
/* HAX 26.12's index.html brings a building figure of its own (.ld-fig,
   its ld1–ld9 and ldc animations): ours is the one that plays */
html body #loading .ld-fig {
  display: none !important;
}
@media (prefers-color-scheme: dark) {
  html body #loading {
    background-color: #17181c;
  }
  html body #loading div.messaging {
    color: #9a9ea6;
  }
  html body #loading div.messaging::before {
    background-image: url("theme/building-dark.svg");
  }
}
html[data-oer-scheme="light"] body #loading {
  background-color: #f7f8f8;
}
html[data-oer-scheme="light"] body #loading div.messaging {
  color: #5b616e;
}
html[data-oer-scheme="light"] body #loading div.messaging::before {
  background-image: url("theme/building.svg");
}
html[data-oer-scheme="dark"] body #loading {
  background-color: #17181c;
}
html[data-oer-scheme="dark"] body #loading div.messaging {
  color: #9a9ea6;
}
html[data-oer-scheme="dark"] body #loading div.messaging::before {
  background-image: url("theme/building-dark.svg");
}
/* held: HAX's own fade and hide wait for the figure (26.8: .loaded's
   fade-out, then [hidden]; 26.12: .ld-out's opacity transition, then
   [hidden]) */
html[data-oer-loader] body #loading.loaded {
  animation: none;
}
html[data-oer-loader] body #loading.ld-out:not(.oer-dissolve) {
  opacity: 1;
  pointer-events: auto;
  transition: none;
}
html[data-oer-loader] body #loading.ld-out:not(.oer-dissolve) div.messaging {
  opacity: 1;
  transform: translateY(-55%);
  transition: none;
}
html[data-oer-loader] body #loading[hidden] {
  display: block;
}
/* the dissolve: the figure and its words go, then the screen melts into
   the site behind it (the same background colour). Durations come from
   loader/loader-settings.js */
html body #loading.oer-dissolve {
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--oer-dissolve, 0.55s) cubic-bezier(0.4, 0, 0.2, 1) var(--oer-dissolve-delay, 0.15s);
}
html body #loading.oer-dissolve div.messaging {
  opacity: 0;
  transform: translateY(-55%) scale(0.985);
  transition:
    opacity var(--oer-figure-fade, 0.35s) ease,
    transform calc(var(--oer-figure-fade, 0.35s) + 0.15s) cubic-bezier(0.4, 0, 0.2, 1);
}
html body #loading.oer-gone {
  display: none !important;
}
@media (prefers-reduced-motion: reduce) {
  html body #loading.oer-dissolve {
    transition: opacity 0.15s linear;
  }
  html body #loading.oer-dissolve div.messaging {
    transform: translateY(-55%);
    transition: opacity 0.15s linear;
  }
}

/* Light mode is light even when the system is dark: the site's colours are
   light-dark() pairs, which otherwise follow the system unless dark mode
   (body.dark-mode, from HAX) forces dark. */
body:not(.dark-mode) {
  color-scheme: only light;
}

/* A section hidden from readers (Hide from readers while editing,
   editor/ops.js) isn't drawn for anyone reading the page, from before its
   block has loaded. Authors still see it while editing. */
custom-oer-docs-theme [hidden-from-readers]:not(hax-body *) {
  display: none;
}

/* An image with no picture chosen yet (a new image block starts empty,
   editor/oer-block-inserter.js STARTERS): authors see a box to select
   (editor-skin.js), readers see nothing, and can't tab to it. */
custom-oer-docs-theme :is(img:is(:not([src]), [src=""]), media-image:is(:not([source]), [source=""])):not(hax-body *) {
  display: none;
}
`;

const doc = globalThis.document;
if (doc && !doc.getElementById("oer-page-styles")) {
  const style = doc.createElement("style");
  style.id = "oer-page-styles";
  style.textContent = CSS;
  // after HAX's own (index.html's #loadingstyles), so ours win ties
  doc.head.append(style);
}
