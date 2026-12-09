"use client";

import { useEffect } from "react";

/**
 * Links to a place on the page you are already on (a case study's contents,
 * "Case studies" while on the home page) scroll there smoothly.
 *
 * Not with `scroll-behavior: smooth` on <html>: that also slowed the jump to
 * the top when the page changes (5d237b2). So the click is taken here, in the
 * capture phase, before Next's <Link> sees it (it leaves alone a click that
 * is already handled). Clicks that open a new tab or window, and links to
 * another page, carry on as usual; so does everything with reduced motion.
 */
export function SmoothHashLinks() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      if (link.target && link.target !== "_self") return;
      if (link.hasAttribute("download")) return;
      const url = new URL(link.href, location.href);
      if (
        !url.hash ||
        url.origin !== location.origin ||
        url.pathname !== location.pathname ||
        url.search !== location.search
      )
        return;
      const target = document.getElementById(
        decodeURIComponent(url.hash.slice(1))
      );
      if (!target) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      if (url.hash !== location.hash)
        history.pushState(history.state, "", url.hash);
      // Where keyboard focus would have gone with a plain jump.
      if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
      target.focus({ preventScroll: true });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () =>
      document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}
