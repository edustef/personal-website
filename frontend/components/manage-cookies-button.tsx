"use client";

import { SHOW_COOKIE_BANNER_EVENT } from "./cookie-banner";

export function ManageCookiesButton({
  children,
}: { children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={() =>
        window.dispatchEvent(new CustomEvent(SHOW_COOKIE_BANNER_EVENT))
      }
      className="inline-flex min-h-11 items-center text-left text-caption text-muted-foreground transition-colors duration-200 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      {children}
    </button>
  );
}
