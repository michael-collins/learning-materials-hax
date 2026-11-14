/**
 * Tooltips for text cut short: a table keeps every cell to one line (an
 * ellipsis at the end), and pointing at a piece of text that's cut short, or
 * moving keyboard focus into it, shows that text in full in a small tooltip
 * after shadcn's Tooltip. Text that fits shows nothing.
 *
 * Mark each piece of text that can be cut short with `.trunc` (it needs
 * overflow: hidden and text-overflow: ellipsis). The tooltip stays while the
 * pointer is over it (it can be selected and copied); Esc, scrolling, or
 * moving away closes it. It's visual only (aria-hidden): the cells hold the
 * full text, so screen readers already read all of it.
 *
 *   this.__tip = cellTip(this.shadowRoot);   // once, after first render
 *   this.__tip.dispose();                    // disconnectedCallback
 */
import { css } from "../lit.js";

const OPEN_DELAY = 400;
const CLOSE_DELAY = 100;

/** Is this text cut short? */
export const isTruncated = (el) => el.scrollWidth > el.clientWidth + 1;

/** Its words, with a list of pills read as a list. */
function textOf(el) {
  const pills = el.querySelectorAll(".pill");
  if (pills.length) return [...pills].map((p) => p.textContent.trim()).filter(Boolean).join(", ");
  return el.textContent.replace(/\s+/g, " ").trim();
}

export function cellTip(root) {
  const tip = document.createElement("div");
  tip.className = "cell-tip";
  tip.setAttribute("aria-hidden", "true");
  const popover = typeof tip.showPopover === "function";
  if (popover) tip.setAttribute("popover", "manual");
  root.appendChild(tip);

  let shown = null; // the text the tooltip shows
  let pending = null;
  let dismissed = null; // closed with Esc: stays closed until the pointer moves to other text
  let openTimer = 0;
  let closeTimer = 0;

  function place(el) {
    const r = el.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    // over the text, lined up with its start; under it near the top of the window
    const left = Math.max(8, Math.min(r.left - 8, vw - w - 8));
    const top = r.top - h - 6 >= 8 ? r.top - h - 6 : r.bottom + 6;
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  }

  function open(el) {
    clearTimeout(openTimer);
    clearTimeout(closeTimer);
    pending = null;
    if (!el?.isConnected || !isTruncated(el)) return close();
    shown = el;
    tip.textContent = textOf(el);
    if (popover && !tip.matches(":popover-open")) tip.showPopover();
    tip.classList.add("open");
    place(el);
    addEventListener("scroll", onScroll, true);
    document.addEventListener("keydown", onKey, true);
  }

  function close() {
    clearTimeout(openTimer);
    clearTimeout(closeTimer);
    shown = pending = null;
    tip.classList.remove("open");
    if (popover && tip.matches(":popover-open")) tip.hidePopover();
    removeEventListener("scroll", onScroll, true);
    document.removeEventListener("keydown", onKey, true);
  }

  const truncOf = (e) => e.composedPath().find((n) => n.classList?.contains("trunc"));
  const onScroll = (e) => e.target !== tip && close();
  const onKey = (e) => {
    if (e.key === "Escape" && shown) {
      dismissed = shown;
      close();
      e.stopPropagation();
    }
  };

  const onOver = (e) => {
    if (e.pointerType === "touch") return;
    if (e.composedPath().includes(tip)) return clearTimeout(closeTimer);
    const el = truncOf(e);
    if (!el) {
      if (shown) {
        clearTimeout(closeTimer);
        closeTimer = setTimeout(close, CLOSE_DELAY);
      }
      clearTimeout(openTimer);
      pending = null;
      dismissed = null;
      return;
    }
    clearTimeout(closeTimer);
    if (el === shown || el === pending || el === dismissed) return;
    dismissed = null;
    clearTimeout(openTimer);
    pending = el;
    // moving from one cut-short text to the next while one shows: at once
    openTimer = setTimeout(() => open(el), shown ? 0 : OPEN_DELAY);
  };
  const onOut = (e) => {
    if (e.pointerType === "touch") return;
    const to = e.relatedTarget;
    const within = shown || pending;
    if (to && (to === tip || tip.contains(to) || (within && within.contains(to)))) return;
    clearTimeout(openTimer);
    pending = null;
    if (shown) {
      clearTimeout(closeTimer);
      closeTimer = setTimeout(close, CLOSE_DELAY);
    }
  };
  // focus on a link or button in a cell: the cut-short text it's in
  const onFocusIn = (e) => {
    if (!e.target.matches?.(":focus-visible")) return;
    const el = e.target.closest?.(".trunc") || e.target.closest?.("td")?.querySelector(".trunc");
    if (el && el !== shown) open(el);
  };
  const onFocusOut = () => shown && close();
  // the tooltip itself: leaving it closes it
  const onTipOut = (e) => {
    if (!(e.relatedTarget && shown?.contains(e.relatedTarget))) {
      clearTimeout(closeTimer);
      closeTimer = setTimeout(close, CLOSE_DELAY);
    }
  };

  root.addEventListener("pointerover", onOver);
  root.addEventListener("pointerout", onOut);
  root.addEventListener("focusin", onFocusIn);
  root.addEventListener("focusout", onFocusOut);
  tip.addEventListener("pointerleave", onTipOut);

  return {
    close,
    dispose() {
      close();
      root.removeEventListener("pointerover", onOver);
      root.removeEventListener("pointerout", onOut);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
      tip.remove();
    },
  };
}

export const cellTipStyles = css`
  .cell-tip {
    display: none;
    position: fixed;
    inset: auto;
    margin: 0;
    z-index: 30;
    max-width: min(24rem, calc(100vw - 1rem));
    padding: 0.375rem 0.625rem;
    border: 0;
    border-radius: var(--radius-md, 0.375rem);
    /* inverted, as shadcn's: dark on a light page, light on a dark one */
    background: var(--foreground, #111);
    color: var(--background, #fff);
    font-size: 0.75rem;
    font-weight: 400;
    line-height: 1.4;
    text-align: start;
    white-space: normal;
    overflow-wrap: anywhere;
  }
  .cell-tip.open {
    display: block;
    animation: cell-tip-in 100ms ease-out;
  }
  @media (prefers-reduced-motion: reduce) {
    .cell-tip.open {
      animation: none;
    }
  }
  @keyframes cell-tip-in {
    from {
      opacity: 0;
    }
  }
`;
