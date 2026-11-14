/**
 * Row preview card for tables whose cells stay on one line (cut short with
 * an ellipsis): the row's whole title, description and values, after
 * shadcn's Hover Card.
 *
 * Opens when the pointer rests on a row (after a moment) or keyboard focus
 * enters it, and only when something in the row is actually cut short. It
 * stays while the pointer is over it; Esc, scrolling, or leaving the row
 * closes it. It's a visual aid (aria-hidden): the cells hold the full text,
 * so screen readers already read everything.
 *
 * The table marks what the card reads: `.peek-title`, `.peek-desc`, an
 * `img.thumb`, `.peek-badge`s, and on each other cell `data-label` with its
 * text in a `.clip`.
 *
 *   this.__peek = rowPeek(this.shadowRoot);   // once, after first render
 *   this.__peek.close();                      // e.g. before re-rendering rows
 *   this.__peek.dispose();                    // disconnectedCallback
 */
import { css } from "../lit.js";

const OPEN_DELAY = 500;
const CLOSE_DELAY = 150;

/** Is anything in the row cut short? */
export function isClipped(row) {
  return [...row.querySelectorAll(".clip, .peek-title, .peek-desc")].some((el) => el.scrollWidth > el.clientWidth + 1);
}

/** A cell's text: its pills or links as a list, or its words. */
function cellText(clip) {
  const pills = clip.querySelectorAll(".pill");
  if (pills.length) return [...pills].map((p) => p.textContent.trim()).filter(Boolean).join(", ");
  return clip.textContent.replace(/\s+/g, " ").trim();
}

export function rowPeek(root) {
  const card = document.createElement("div");
  card.className = "peek";
  card.setAttribute("aria-hidden", "true");
  const popover = typeof card.showPopover === "function";
  if (popover) card.setAttribute("popover", "manual");
  root.appendChild(card);

  let row = null; // the row the card shows
  let pending = null; // the row it's about to show
  let dismissed = null; // closed with Esc: stays closed until the pointer moves to another row
  let openTimer = 0;
  let closeTimer = 0;
  const clear = () => {
    clearTimeout(openTimer);
    clearTimeout(closeTimer);
  };

  function fill(tr) {
    card.replaceChildren();
    const head = document.createElement("div");
    head.className = "peek-head";
    const img = tr.querySelector("img.thumb");
    if (img?.src) {
      const pic = document.createElement("img");
      pic.src = img.src;
      pic.alt = "";
      head.append(pic);
    }
    const words = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = tr.querySelector(".peek-title")?.textContent.trim() || "";
    words.append(title);
    for (const b of tr.querySelectorAll(".peek-badge")) {
      const badge = document.createElement("span");
      badge.className = "peek-chip";
      badge.textContent = b.textContent.trim();
      words.append(" ", badge);
    }
    const desc = tr.querySelector(".peek-desc")?.textContent.trim();
    if (desc) {
      const p = document.createElement("p");
      p.textContent = desc;
      words.append(p);
    }
    head.append(words);
    card.append(head);
    const dl = document.createElement("dl");
    for (const td of tr.querySelectorAll("td[data-label]")) {
      const clip = td.querySelector(".clip");
      const text = clip ? cellText(clip) : "";
      if (!text) continue;
      const dt = document.createElement("dt");
      dt.textContent = td.dataset.label;
      const dd = document.createElement("dd");
      dd.textContent = text;
      dl.append(dt, dd);
    }
    if (dl.children.length) card.append(dl);
  }

  // under (or over) the row, lined up with the cell being pointed at or
  // focused, kept on screen
  function place(tr, cell) {
    const r = tr.getBoundingClientRect();
    const anchor = (cell && tr.contains(cell) ? cell : tr.querySelector("td.col-title") || tr).getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;
    const w = Math.min(card.offsetWidth || 352, vw - 16);
    const h = card.offsetHeight;
    // inside the table's edges where it fits, else the window's
    const box = tr.closest(".table-wrap")?.getBoundingClientRect();
    const min = Math.max(8, box && box.width >= w ? box.left : 8);
    const max = Math.min(vw - 8, box && box.width >= w ? box.right : vw - 8) - w;
    const left = Math.max(min, Math.min(anchor.left, max));
    const below = r.bottom + 4;
    const top = below + h <= vh - 8 || r.top - h - 4 < 8 ? below : r.top - h - 4;
    card.style.left = `${left}px`;
    card.style.top = `${top}px`;
  }

  function open(tr, cell) {
    clear();
    if (!tr?.isConnected || !isClipped(tr)) return close();
    row = tr;
    pending = null;
    fill(tr);
    if (popover && !card.matches(":popover-open")) card.showPopover();
    card.classList.add("open");
    place(tr, cell);
    addEventListener("scroll", onScroll, true);
    // Esc wherever focus is (hovering leaves it outside the table)
    document.addEventListener("keydown", onKey, true);
  }

  function close() {
    clear();
    row = null;
    pending = null;
    card.classList.remove("open");
    if (popover && card.matches(":popover-open")) card.hidePopover();
    removeEventListener("scroll", onScroll, true);
    document.removeEventListener("keydown", onKey, true);
  }

  const later = () => {
    clearTimeout(closeTimer);
    closeTimer = setTimeout(close, CLOSE_DELAY);
  };
  const onScroll = (e) => {
    if (e.target !== card) close();
  };
  const rowOf = (e) => e.composedPath().find((n) => n.tagName === "TR" && n.closest?.("tbody"));

  const onOver = (e) => {
    if (e.pointerType === "touch") return;
    if (e.composedPath().includes(card)) return clearTimeout(closeTimer);
    const tr = rowOf(e);
    if (!tr) return;
    clearTimeout(closeTimer);
    if (tr === row || tr === pending) return;
    if (tr === dismissed) return;
    dismissed = null;
    clearTimeout(openTimer);
    pending = tr;
    // moving between rows while one is open: switch at once
    const cell = e.composedPath().find((n) => n.tagName === "TD");
    openTimer = setTimeout(() => open(tr, cell), row ? 0 : OPEN_DELAY);
  };
  const onOut = (e) => {
    if (e.pointerType === "touch") return;
    const to = e.relatedTarget;
    const within = row || pending;
    if (to && (to === card || card.contains(to) || (within && within.contains(to)))) return;
    clearTimeout(openTimer);
    pending = null;
    if (row) later();
  };
  const onFocusIn = (e) => {
    const tr = rowOf(e);
    if (tr && tr !== row && e.target.matches?.(":focus-visible")) open(tr, e.target.closest?.("td"));
  };
  const onFocusOut = (e) => {
    if (row && !(e.relatedTarget && row.contains(e.relatedTarget))) close();
  };
  const onKey = (e) => {
    if (e.key === "Escape" && row) {
      dismissed = row;
      close();
      e.stopPropagation();
    }
  };

  root.addEventListener("pointerover", onOver);
  root.addEventListener("pointerout", onOut);
  root.addEventListener("focusin", onFocusIn);
  root.addEventListener("focusout", onFocusOut);

  return {
    close,
    dispose() {
      close();
      root.removeEventListener("pointerover", onOver);
      root.removeEventListener("pointerout", onOut);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
      card.remove();
    },
  };
}

export const rowPeekStyles = css`
  .peek {
    display: none;
    position: fixed;
    inset: auto;
    margin: 0;
    z-index: 30;
    width: min(22rem, calc(100vw - 1rem));
    max-height: min(24rem, calc(100vh - 1rem));
    overflow: auto;
    padding: 0.875rem 1rem;
    border: 1px solid var(--border, #e5e5e5);
    border-radius: var(--radius-md, 0.5rem);
    background: var(--popover, var(--background, #fff));
    color: var(--popover-foreground, var(--foreground, #111));
    box-shadow:
      0 4px 6px -1px rgb(0 0 0 / 0.1),
      0 2px 4px -2px rgb(0 0 0 / 0.1);
    font-size: 0.8125rem;
    line-height: 1.4;
    text-align: start;
    white-space: normal;
  }
  .peek.open {
    display: block;
    animation: peek-in 120ms ease-out;
  }
  @media (prefers-reduced-motion: reduce) {
    .peek.open {
      animation: none;
    }
  }
  @keyframes peek-in {
    from {
      opacity: 0;
      transform: translateY(-2px);
    }
  }
  .peek-head {
    display: flex;
    gap: 0.75rem;
    align-items: flex-start;
  }
  .peek-head img {
    flex: none;
    width: 4.5rem;
    height: 3rem;
    border-radius: var(--radius-sm, 0.25rem);
    object-fit: cover;
    background: var(--muted, #f4f4f5);
  }
  .peek-head strong {
    font-size: 0.875rem;
    font-weight: 600;
  }
  .peek-head p {
    margin: 0.25rem 0 0;
    color: var(--muted-foreground, #555);
  }
  .peek-chip {
    display: inline-block;
    padding: 0 0.375rem;
    border: 1px dashed color-mix(in srgb, var(--muted-foreground, #555) 50%, transparent);
    border-radius: 999px;
    font-size: 0.6875rem;
    font-weight: 500;
    color: var(--muted-foreground, #555);
    white-space: nowrap;
  }
  .peek dl {
    display: grid;
    grid-template-columns: max-content 1fr;
    gap: 0.25rem 0.75rem;
    margin: 0.75rem 0 0;
    padding-top: 0.625rem;
    border-top: 1px solid var(--border, #e5e5e5);
  }
  .peek dt {
    color: var(--muted-foreground, #555);
  }
  .peek dd {
    margin: 0;
    overflow-wrap: anywhere;
  }
`;
