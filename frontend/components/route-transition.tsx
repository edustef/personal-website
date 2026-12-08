"use client";

import { usePathname } from "next/navigation";
import { ViewTransition, use, useEffect, useLayoutEffect } from "react";

/**
 * Runs once a route's view transition is ready (the marker's `onEnter`).
 *
 * React hides the page's own snapshot when it thinks only its <ViewTransition>
 * boundaries changed: it fades `::view-transition-group(root)` to nothing and
 * shrinks `::view-transition` to 0x0, both with instant fill-forwards
 * animations, so the live page shows. A route change always changes the page,
 * so those two are cancelled and the old page's picture can fade out. Then
 * `data-route-vt` turns the page fade on (globals.css, "Page transitions").
 */
function keepPageSnapshot() {
  for (const animation of document.documentElement.getAnimations({
    subtree: true,
  })) {
    const effect = animation.effect as KeyframeEffect | null;
    const pseudo = effect?.pseudoElement;
    if (
      (pseudo === "::view-transition-group(root)" ||
        pseudo === "::view-transition") &&
      effect?.getTiming().duration === 0
    )
      animation.cancel();
  }
  const root = document.documentElement;
  root.dataset.routeVt = "";
  return () => {
    delete root.dataset.routeVt;
  };
}

/** Called when a new page has mounted, for `turnPage`. */
let landed: (() => void) | null = null;

/**
 * Runs a navigation inside a view transition of its own, for changes React
 * doesn't animate itself: switching language remounts the whole layout under
 * `[locale]`, which React commits without one. The browser takes its picture
 * of the old page first, then `navigate` runs, and the new picture is taken
 * once the new page's RouteTransition has mounted (or after 1.5s at most).
 */
export function turnPage(navigate: () => void) {
  if (
    typeof document.startViewTransition !== "function" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    navigate();
    return;
  }
  const transition = document.startViewTransition(
    () =>
      new Promise<void>((resolve) => {
        const done = () => {
          window.clearTimeout(timeout);
          landed = null;
          // Not requestAnimationFrame: frames are paused until this resolves.
          resolve();
        };
        const timeout = window.setTimeout(done, 1500);
        landed = done;
        navigate();
      })
  );
  transition.ready.then(
    () => {
      const stop = keepPageSnapshot();
      transition.finished.finally(stop);
    },
    () => {}
  );
}

/** The page on screen, and a back/forward step on its way to another one. */
let shownPath: string | null = null;
let historyStep: { from: string; until?: Promise<void> } | null = null;

/**
 * Page transitions (styles in globals.css, "Page transitions").
 *
 * Next runs navigations inside React's view transition support, and React
 * starts one only when a <ViewTransition> boundary changes, so an invisible
 * marker is keyed by the pathname. The page stays in the `root` snapshot,
 * which fades (see `keepPageSnapshot`); the marker's groups are hidden. The
 * shared case-study images are their own <ViewTransition name=...> boundaries.
 *
 * Switching language: see `turnPage`.
 *
 * Back and forward: React renders a `popstate` navigation at once, without a
 * view transition, unless that render suspends. So the new page's first
 * render waits one frame, and React then animates it like any other
 * navigation. The step is noted in a plain variable, in the capture phase,
 * so it is there before Next's own listener queues the new page: React
 * renders that page in a microtask straight after Next's listener, which a
 * state update made later would miss.
 *
 * A new page opens at its top. Next only scrolls when the new page's top is
 * out of view, which misses leaving from the bottom of a long page (the next
 * case study then opened at its bottom, with its image off screen). So it is
 * done here, in a layout effect, before the browser takes its picture of the
 * new page. Not for back and forward, where the old position comes back, nor
 * for a link to a #hash.
 */
export function RouteTransition() {
  const pathname = usePathname();
  shownPath ??= pathname;

  useEffect(() => {
    const onPopState = () => {
      // Only a change of page counts (not a hash or a query).
      if (!shownPath || decodeURI(location.pathname) === shownPath) return;
      historyStep = { from: shownPath };
    };
    window.addEventListener("popstate", onPopState, { capture: true });
    return () =>
      window.removeEventListener("popstate", onPopState, { capture: true });
  }, []);

  if (
    historyStep &&
    historyStep.from !== pathname &&
    typeof document.startViewTransition === "function"
  ) {
    // Made on the first render of the new page, so it is still pending there:
    // a promise that has already settled would not hold anything. A frame, or
    // 50ms where frames are paused (a tab in the background).
    historyStep.until ??= new Promise((resolve) => {
      requestAnimationFrame(() => resolve());
      setTimeout(resolve, 50);
    });
    use(historyStep.until);
  }

  useLayoutEffect(() => {
    if (shownPath === pathname) return;
    if (!historyStep && !location.hash) window.scrollTo(0, 0);
    historyStep = null;
    shownPath = pathname;
  }, [pathname]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: once per new page
  useEffect(() => {
    landed?.();
  }, [pathname]);

  return (
    <ViewTransition
      key={pathname}
      default="route-marker"
      onEnter={keepPageSnapshot}
    >
      <span aria-hidden="true" className="route-transition-marker" />
    </ViewTransition>
  );
}
