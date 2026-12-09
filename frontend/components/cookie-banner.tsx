"use client";

import { Link } from "@/i18n/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import posthog from "posthog-js";
import { useEffect, useState } from "react";

export const COOKIE_CONSENT_EVENT = "cookie-consent-updated";
export const SHOW_COOKIE_BANNER_EVENT = "show-cookie-banner";
const COOKIE_CONSENT_KEY = "cookie-consent-choice-made";

/**
 * The cookie notice: a small card floating over the bottom of the page
 * (bottom right on desktop, full width with a margin on phones). A hairline
 * border on the raised surface, one sentence and plain text links.
 * Preferences grow open inside the card with native checkboxes.
 */
export function CookieBanner() {
  const t = useTranslations("cookieBanner");
  const [isVisible, setIsVisible] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [trackingConsent, setTrackingConsent] = useState(false);
  // True when the banner opened by itself on load (not from "Manage cookies"),
  // so it waits for the page to settle and arrives as its own event.
  const [arrivesOnLoad, setArrivesOnLoad] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const handleUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<{ tracking: boolean }>;
      setTrackingConsent(customEvent.detail.tracking);
    };

    const handleShowBanner = () => {
      setArrivesOnLoad(false);
      setIsVisible(true);
      setIsExpanded(false);
      setTrackingConsent(posthog.has_opted_in_capturing());
    };

    if (!localStorage.getItem(COOKIE_CONSENT_KEY)) {
      setArrivesOnLoad(true);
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

  // Entrance: the card rises in quickly, then the accent rule draws across its
  // top edge. Plays once; nothing moves after it lands.
  const enterDelay = reduceMotion || !arrivesOnLoad ? 0 : 0.6;
  const enter = { duration: reduceMotion ? 0 : 0.45, ease, delay: enterDelay };
  const rule = {
    duration: reduceMotion ? 0 : 0.5,
    ease,
    delay: reduceMotion ? 0 : enterDelay + 0.2,
  };

  const link =
    "inline-flex min-h-11 items-center transition-colors duration-200 hover:text-primary-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.aside
          aria-labelledby="cookie-banner-text"
          initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
          animate={{ opacity: 1, y: 0, transition: enter }}
          exit={{
            opacity: 0,
            y: reduceMotion ? 0 : 16,
            transition: { duration: reduceMotion ? 0 : 0.3, ease },
          }}
          className="fixed inset-x-3 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-[9999] max-h-[calc(100svh-1.5rem)] overflow-y-auto rounded-[2px] border border-t-0 border-border-overlay bg-surface-overlay text-body shadow-overlay sm:inset-x-auto sm:text-small sm:right-6 sm:bottom-6 sm:w-[24rem]"
        >
          {/* Accent rule on the top edge; sticky so it stays put if the preferences scroll. */}
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: reduceMotion ? 1 : 0 }}
            animate={{ scaleX: 1, transition: rule }}
            className="sticky top-0 h-0.5 origin-left bg-primary"
          />
          <div className="px-6 pt-6 sm:px-6 sm:pt-5">
            <p
              id="cookie-banner-text"
              className="text-muted-foreground leading-relaxed"
            >
              {t.rich("description", {
                link: (chunks) => (
                  <Link
                    href="/privacy-policy"
                    className="inline-link inline-link-ruled"
                  >
                    {chunks}
                  </Link>
                ),
              })}
            </p>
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
                <div className="mx-6 mt-5 mb-2 flex flex-col gap-4">
                  <motion.div variants={row} className="flex gap-3">
                    <span className="flex h-[1lh] shrink-0 items-center">
                      <input
                        type="checkbox"
                        checked
                        disabled
                        aria-describedby="cookie-essential-note"
                        className="check"
                        id="cookie-essential"
                      />
                    </span>
                    <div className="flex flex-col gap-1">
                      <label htmlFor="cookie-essential">
                        {t("essential.title")}
                      </label>
                      <span
                        id="cookie-essential-note"
                        className="text-caption text-muted-foreground"
                      >
                        {t("essential.description")}
                      </span>
                    </div>
                  </motion.div>
                  <motion.div variants={row} className="flex gap-3">
                    <span className="flex h-[1lh] shrink-0 items-center">
                      <input
                        type="checkbox"
                        id="cookie-analytics"
                        checked={trackingConsent}
                        aria-describedby="cookie-analytics-note"
                        onChange={(event) =>
                          setTrackingConsent(event.target.checked)
                        }
                        className="check"
                      />
                    </span>
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="cookie-analytics"
                        className="cursor-pointer"
                      >
                        {t("optional.title")}
                      </label>
                      <span
                        id="cookie-analytics-note"
                        className="text-caption text-muted-foreground"
                      >
                        {t("optional.description")}
                      </span>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* The secondary action sits on the left, the decisions on the right. */}
          <div className="flex items-center justify-between gap-x-6 px-6 pt-3 pb-3">
            <button
              type="button"
              className={`${link} text-muted-foreground`}
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? t("back") : t("manage")}
            </button>
            <div className="flex gap-x-6">
              {isExpanded ? (
                <button
                  type="button"
                  className={link}
                  onClick={() => decide(trackingConsent)}
                >
                  {t("save")}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className={link}
                    onClick={() => decide(false)}
                  >
                    {t("reject")}
                  </button>
                  <button
                    type="button"
                    className={link}
                    onClick={() => decide(true)}
                  >
                    {t("accept")}
                  </button>
                </>
              )}
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
