"use client";

import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Link } from "@/i18n/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import posthog from "posthog-js";
import { useEffect, useState } from "react";

export const COOKIE_CONSENT_EVENT = "cookie-consent-updated";
export const SHOW_COOKIE_BANNER_EVENT = "show-cookie-banner";
const COOKIE_CONSENT_KEY = "cookie-consent-choice-made";

export function CookieBanner() {
  const t = useTranslations("cookieBanner");
  const [isVisible, setIsVisible] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [trackingConsent, setTrackingConsent] = useState(false);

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

    const checkConsent = () => {
      if (typeof window === "undefined") return;

      const hasExplicitChoice = localStorage.getItem(COOKIE_CONSENT_KEY);
      if (!hasExplicitChoice) {
        setIsVisible(true);
        setIsExpanded(false);
      } else {
        setTrackingConsent(posthog.has_opted_in_capturing());
      }
    };

    checkConsent();

    window.addEventListener(COOKIE_CONSENT_EVENT, handleUpdate);
    window.addEventListener(SHOW_COOKIE_BANNER_EVENT, handleShowBanner);

    return () => {
      window.removeEventListener(COOKIE_CONSENT_EVENT, handleUpdate);
      window.removeEventListener(SHOW_COOKIE_BANNER_EVENT, handleShowBanner);
    };
  }, []);

  const handleAcceptAll = () => {
    posthog.opt_in_capturing();
    localStorage.setItem(COOKIE_CONSENT_KEY, "true");
    window.dispatchEvent(
      new CustomEvent(COOKIE_CONSENT_EVENT, { detail: { tracking: true } })
    );
    setIsVisible(false);
  };

  const handleRejectOptional = () => {
    posthog.opt_out_capturing();
    localStorage.setItem(COOKIE_CONSENT_KEY, "true");
    window.dispatchEvent(
      new CustomEvent(COOKIE_CONSENT_EVENT, { detail: { tracking: false } })
    );
    setTrackingConsent(false);
    setIsVisible(false);
  };

  const handleSaveSettings = () => {
    if (trackingConsent) {
      posthog.opt_in_capturing();
    } else {
      posthog.opt_out_capturing();
    }
    localStorage.setItem(COOKIE_CONSENT_KEY, "true");
    window.dispatchEvent(
      new CustomEvent(COOKIE_CONSENT_EVENT, {
        detail: { tracking: trackingConsent },
      })
    );
    setIsVisible(false);
  };

  const reduceMotion = useReducedMotion();
  const actionClass =
    "min-h-11 flex-1 border border-border px-4 py-2.5 text-sm font-normal text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground motion-reduce:transition-none";

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.aside
          aria-labelledby="cookie-banner-title"
          initial={{ y: reduceMotion ? 0 : 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: reduceMotion ? 0 : 8, opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.18, ease: "easeOut" }}
          className="fixed bottom-4 left-4 right-4 z-[9999] max-h-[calc(100svh-2rem)] overflow-y-auto border border-border bg-background p-5 text-foreground sm:left-auto sm:w-[30rem] sm:p-6"
        >
          <h2
            id="cookie-banner-title"
            className="font-serif text-2xl font-normal leading-tight tracking-[-0.025em]"
          >
            {t("title")}
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            {t("description")}{" "}
            <Link
              href="/privacy-policy"
              className="underline decoration-border underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
            >
              {t("privacyLink")}
            </Link>
            .
          </p>

          {isExpanded && (
            <div className="mt-5 divide-y divide-border border-y border-border">
              <div className="py-4">
                <div className="flex items-center justify-between gap-4">
                  <Label htmlFor="necessary" className="text-sm font-normal">
                    {t("essential.title")}
                  </Label>
                  <Switch
                    disabled
                    checked
                    id="necessary"
                    className="data-[state=checked]:bg-foreground [&_[data-slot=switch-thumb]]:bg-background"
                  />
                </div>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {t("essential.description")}
                </p>
              </div>
              <div className="py-4">
                <div className="flex items-center justify-between gap-4">
                  <Label htmlFor="tracking" className="text-sm font-normal">
                    {t("optional.title")}
                  </Label>
                  <Switch
                    id="tracking"
                    checked={trackingConsent}
                    onCheckedChange={setTrackingConsent}
                    className="data-[state=checked]:bg-foreground data-[state=unchecked]:bg-muted [&_[data-slot=switch-thumb]]:bg-background"
                  />
                </div>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {t("optional.description")}
                </p>
              </div>
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-3">
            {isExpanded ? (
              <>
                <button type="button" onClick={() => setIsExpanded(false)} className={actionClass}>
                  {t("close")}
                </button>
                <button type="button" onClick={handleSaveSettings} className={actionClass}>
                  {t("save")}
                </button>
              </>
            ) : (
              <>
                <button type="button" onClick={handleRejectOptional} className={actionClass}>
                  {t("reject")}
                </button>
                <button type="button" onClick={handleAcceptAll} className={actionClass}>
                  {t("accept")}
                </button>
              </>
            )}
          </div>
          {!isExpanded && (
            <button
              type="button"
              onClick={() => setIsExpanded(true)}
              className="mt-2 min-h-11 text-sm text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
            >
              {t("manage")}
            </button>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
