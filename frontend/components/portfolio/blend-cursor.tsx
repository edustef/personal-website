"use client";

import { usePathname } from "@/i18n/navigation";
import { useEffect, useRef } from "react";

type CursorState = "default" | "link" | "view" | "text" | "input";

const INTERACTIVE = 'a, button, [role="button"], label, select, summary';
const TEXT_ENTRY = 'input, textarea, [contenteditable="true"]';
/** The disc's full size in px (7rem); the line's height is a share of it. */
const DISC = 112;

/** Text of its own (not just whitespace) directly inside the element. */
const hasOwnText = (element: Element) => {
  for (const node of element.childNodes)
    if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim())
      return true;
  return false;
};

/**
 * A small solid dot that replaces the system cursor on devices
 * with a precise pointer. It is pinned to the pointer with no smoothing, so
 * it never feels laggy; only its size animates. It grows on interactive
 * elements and becomes a labelled disc on elements with data-cursor="view".
 * Touch, pen and keyboard users keep the native behaviour.
 */
export function BlendCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const cursor = cursorRef.current;
    const label = labelRef.current;
    if (!cursor || !label) return;
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const root = document.documentElement;
    let active = false;

    const setState = (state: CursorState, text = "") => {
      if (cursor.dataset.state !== state) cursor.dataset.state = state;
      if (label.textContent !== text) label.textContent = text;
    };
    const show = () => {
      if (active) return;
      active = true;
      cursor.dataset.visible = "true";
      root.classList.add("has-blend-cursor");
    };
    const hide = () => {
      active = false;
      cursor.dataset.visible = "false";
      root.classList.remove("has-blend-cursor");
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return hide();
      cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      show();
    };
    const onOver = (event: PointerEvent) => {
      if (!(event.target instanceof Element)) return;
      const target = event.target;
      if (target.closest(TEXT_ENTRY)) return setState("input");
      const view = target.closest("[data-cursor='view']");
      if (view)
        return setState("view", view.getAttribute("data-cursor-label") ?? "");
      if (target.closest(INTERACTIVE)) return setState("link");
      if (hasOwnText(target)) {
        const size = Number.parseFloat(getComputedStyle(target).fontSize) || 16;
        cursor.style.setProperty("--cursor-line", String((size * 1.15) / DISC));
        // A stroke in proportion to the text: about a 16th of its size, 1.5px at the least.
        cursor.style.setProperty(
          "--cursor-line-width",
          String(Math.max(1.5, size / 16) / DISC)
        );
        return setState("text");
      }
      setState("default");
    };
    const onDown = () => {
      cursor.dataset.pressed = "true";
    };
    const onUp = () => {
      cursor.dataset.pressed = "false";
    };

    const listeners = [
      ["pointermove", onMove],
      ["pointerover", onOver],
      ["pointerdown", onDown],
      ["pointerup", onUp],
    ] as const;
    const attach = () => {
      for (const [type, fn] of listeners)
        window.addEventListener(type, fn as EventListener, { passive: true });
      document.documentElement.addEventListener("mouseleave", hide);
      window.addEventListener("blur", hide);
    };
    const detach = () => {
      for (const [type, fn] of listeners)
        window.removeEventListener(type, fn as EventListener);
      document.documentElement.removeEventListener("mouseleave", hide);
      window.removeEventListener("blur", hide);
      hide();
    };
    // Menus and popovers open in the browser's top layer, above any z-index.
    // The cursor lives there too (a manual popover), and is shown again after
    // anything else enters it, so it stays the last, topmost layer.
    // Only open on devices with a mouse: an open fixed layer at the top edge
    // makes iOS Safari tint its toolbars instead of letting the page show
    // through them.
    const canLayer = typeof cursor.showPopover === "function";
    const lower = () => {
      if (canLayer && cursor.matches(":popover-open")) cursor.hidePopover();
    };
    const raise = () => {
      if (!canLayer || !cursor.isConnected || !query.matches) return;
      if (cursor.matches(":popover-open")) cursor.hidePopover();
      cursor.showPopover();
    };
    const onToggle = (event: Event) => {
      if (event.target === cursor) return;
      if ((event as ToggleEvent).newState === "open") raise();
    };
    const onDialog = (event: Event) => {
      if (event.target instanceof HTMLDialogElement) queueMicrotask(raise);
    };
    document.addEventListener("toggle", onToggle, true);
    document.addEventListener("focusin", onDialog, true);

    const sync = () => {
      if (query.matches) {
        attach();
        raise();
      } else {
        detach();
        lower();
      }
    };
    sync();
    query.addEventListener("change", sync);
    return () => {
      query.removeEventListener("change", sync);
      document.removeEventListener("toggle", onToggle, true);
      document.removeEventListener("focusin", onDialog, true);
      detach();
      lower();
    };
  }, []);

  // The hovered element usually disappears on navigation.
  useEffect(() => {
    if (!pathname) return;
    const cursor = cursorRef.current;
    if (cursor) cursor.dataset.state = "default";
    if (labelRef.current) labelRef.current.textContent = "";
  }, [pathname]);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="blend-cursor"
      popover="manual"
      data-state="default"
      data-visible="false"
    >
      <span className="blend-cursor-dot">
        <span ref={labelRef} className="blend-cursor-label" />
      </span>
    </div>
  );
}
