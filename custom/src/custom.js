// Entry for the site's custom bundle (built to custom/build/custom.es6.js).
// HAXcms loads this bundle whatever the active theme is. The editor chrome
// and theme skins switch on only when custom-oer-docs-theme connects (see
// installEditorChrome); blocks register everywhere, since content that uses
// them must keep working under any theme.
// first: the page-level styles (the loading screen's among them), then the
// loader, which takes over the loading screen while the rest starts
import "./page-styles.js";
import "./loader/site-loader.js";
import "./editor/index.js";
import "./layout-breakpoints.js";
import "./custom-oer-docs-theme.js";
import "./oer-rubric.js";
import "./blocks/oer-embed-blocks.js";
import "./blocks/oer-tutorial-series.js";
import "./blocks/oer-content-blocks.js";
import "./blocks/oer-collection.js";
import "./books/oer-include.js";
import "./pathways/oer-pathway.js";
import "./blocks/oer-schematic.js";
import "./blocks/oer-credit.js";
import "./blocks/hax-learning-blocks.js";
import "./blocks/oer-draft.js";
