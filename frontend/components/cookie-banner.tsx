"use client";

import { Link } from "@/i18n/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import posthog from "posthog-js";
import { useEffect, useState } from "react";

export const COOKIE_CONSENT_EVENT = "cookie-consent-updated";
export const SHOW_COOKIE_BANNER_EVENT = "show-cookie-banner";
const COOKIE_CONSENT_KEY = "cookie-consent-choice-made";

/**
 * The cookie notice, built like the footer: a full-width strip on the page
 * background under one hairline rule, a text-small sentence on the left and
 * footer-style links on the right. Preferences open a second row below with
 * native checkboxes.
 */
export function CookieBanner() {
  const t = useTranslations("cookieBanner");
  const [isVisible, setIsVisible] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [trackingConsent, setTrackingConsent] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const handleUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<{ tracking: boolean }>;
      setTrackingConsent(customEvent.detail.tracking);
    };

    const handleShowBanner = () => {
      setIsVisible(true);
      setIsExpanded(false);
      setTrackingConsent(posthog.has_opted_in_capturing());
    };

    if (!localStorage.getItem(COOKIE_CONSENT_KEY)) {
      setIsVisible(true);
      setIsExpanded(false);
    } else {
      setTrackingConsent(posthog.has_opted_in_capturing());
    }

    window.addEventListener(COOKIE_CONSENT_EVENT, handleUpdate);
    window.addEventListener(SHOW_COOKIE_BANNER_EVENT, handleShowBanner);
    return () => {
      window.removeEventListener(COOKIE_CONSENT_EVENT, handleUpdate);
      window.removeEventListener(SHOW_COOKIE_BANNER_EVENT, handleShowBanner);
    };
  }, []);

  const decide = (tracking: boolean) => {
    if (tracking) posthog.opt_in_capturing();
    else posthog.opt_out_capturing();
    localStorage.setItem(COOKIE_CONSENT_KEY, "true");
    window.dispatchEvent(
      new CustomEvent(COOKIE_CONSENT_EVENT, { detail: { tracking } })
    );
    setTrackingConsent(tracking);
    setIsVisible(false);
  };

  // Preferences open by growing the strip to their height, rows arriving one
  // after another; closing folds them away faster than they came.
  const ease = [0.16, 1, 0.3, 1] as const; // ease-out-expo
  const grow = {
    open: {
      height: "auto",
      opacity: 1,
      transition: reduceMotion
        ? { duration: 0 }
        : {
            height: { duration: 0.42, ease },
            opacity: { duration: 0.2 },
            staggerChildren: 0.06,
            delayChildren: 0.08,
          },
    },
    closed: {
      height: 0,
      opacity: 0,
      transition: reduceMotion
        ? { duration: 0 }
        : { height: { duration: 0.28, ease }, opacity: { duration: 0.16 } },
    },
  };
  const row = {
    open: { opacity: 1, y: 0, transition: { duration: 0.32, ease } },
    closed: { opacity: 0, y: reduceMotion ? 0 : -6 },
  };

  // Built like the footer, the site's other strip of small print and links:
  // a hairline rule, a text-small sentence, footer-style links.
  const link =
    "inline-flex min-h-11 items-center transition-colors duration-200 hover:text-primary-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.aside
          aria-labelledby="cookie-banner-text"
          initial={{ y: reduceMotion ? 0 : "100%" }}
          animate={{ y: 0 }}
          exit={{ y: reduceMotion ? 0 : "100%" }}
          transition={{ duration: reduceMotion ? 0 : 0.42, ease }}
          className="fixed inset-x-0 bottom-0 z-[9999] max-h-[100svh] overflow-y-auto border-t border-border bg-background text-small"
        >
          <div className="flex flex-col justify-between gap-x-6 px-5 py-2 sm:px-8 lg:flex-row lg:items-center">
            <p id="cookie-banner-text" className="py-2.5 text-muted-foreground">
              {t.rich("description", {
                link: (chunks) => (
                  <Link href="/privacy-policy" className="inline-link">
                    {chunks}
                  </Link>
                ),
              })}
            </p>
            <div className="flex shrink-0 flex-wrap gap-x-6">
              {isExpanded ? (
                <>
                  <button
                    type="button"
                    className={link}
                    onClick={() => decide(trackingConsent)}
                  >
                    {t("save")}
                  </button>
                  <button
                    type="button"
                    className={`${link} text-muted-foreground`}
                    onClick={() => setIsExpanded(false)}
                  >
                    {t("back")}
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className={link}
                    onClick={() => decide(true)}
                  >
                    {t("accept")}
                  </button>
                  <button
                    type="button"
                    className={link}
                    onClick={() => decide(false)}
                  >
                    {t("reject")}
                  </button>
                  <button
                    type="button"
                    className={`${link} text-muted-foreground`}
                    onClick={() => setIsExpanded(true)}
                  >
                    {t("manage")}
                  </button>
                </>
              )}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {isExpanded && (
              <motion.div
                key="settings"
                initial="closed"
                animate="open"
                exit="closed"
                variants={grow}
                className="overflow-hidden"
              >
                <div className="flex flex-col gap-x-10 border-t border-border px-5 py-2 text-caption text-muted-foreground sm:flex-row sm:px-8">
                  <motion.p
                    variants={row}
                    className="flex min-h-11 items-center gap-2"
                  >
                    <input
                      type="checkbox"
                      checked
                      disabled
                      aria-describedby="cookie-essential-note"
                      className="size-4 accent-primary"
                      id="cookie-essential"
                    />
                    <label htmlFor="cookie-essential">
                      {t("essential.title")}
                    </label>
                    <span id="cookie-essential-note">
                      · {t("essential.description")}
                    </span>
                  </motion.p>
                  <motion.p
                    variants={row}
                    className="flex min-h-11 items-center gap-2"
                  >
                    <input
                      type="checkbox"
                      id="cookie-analytics"
                      checked={trackingConsent}
                      onChange={(event) =>
                        setTrackingConsent(event.target.checked)
                      }
                      className="size-4 cursor-pointer accent-primary"
                    />
                    <label
                      htmlFor="cookie-analytics"
                      className="cursor-pointer text-foreground"
                    >
                      {t("optional.title")}
                    </label>
                    <span>· {t("optional.description")}</span>
                  </motion.p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
