"use client";

import { usePathname } from "@/i18n/navigation";
import { useEffect, useRef } from "react";

type CursorState = "default" | "link" | "view" | "text";

const INTERACTIVE = 'a, button, [role="button"], label, select, summary';
const TEXT_ENTRY = 'input, textarea, [contenteditable="true"]';

/**
 * A small difference-blend dot that replaces the system cursor on devices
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
      if (target.closest(TEXT_ENTRY)) return setState("text");
      const view = target.closest("[data-cursor='view']");
      if (view)
        return setState("view", view.getAttribute("data-cursor-label") ?? "");
      setState(target.closest(INTERACTIVE) ? "link" : "default");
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
    const sync = () => (query.matches ? attach() : detach());
    sync();
    query.addEventListener("change", sync);
    return () => {
      query.removeEventListener("change", sync);
      detach();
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
      data-state="default"
      data-visible="false"
    >
      <span className="blend-cursor-dot">
        <span ref={labelRef} className="blend-cursor-label" />
      </span>
    </div>
  );
}
