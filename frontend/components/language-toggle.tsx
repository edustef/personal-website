"use client";

import { ActiveRule } from "@/components/active-rule";
import { turnPage } from "@/components/route-transition";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { locales } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { useLocale, useTranslations } from "next-intl";
import { Fragment } from "react";

/**
 * Two languages, so no menu: both are on the page as "EN / RO". The current
 * one is in the accent with the accent line under it, like the current page
 * in the nav; the other is a plain link that darkens on hover.
 */
export function LanguageToggle({
  hrefs,
  className,
}: {
  hrefs?: { locale: string; href: string }[];
  className?: string;
}) {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("portfolioSite.language");
  const destinations =
    hrefs ??
    locales.map((language) => ({ locale: language.id, href: pathname }));

  return (
    <nav aria-label={t("label")} className={cn("inline-switch", className)}>
      {locales.map(({ id, title }, index) => {
        const destination = destinations.find((item) => item.locale === id);
        const current = id === locale;
        return (
          <Fragment key={id}>
            {index > 0 && (
              <span aria-hidden="true" className="inline-switch-divider">
                /
              </span>
            )}
            {current || !destination ? (
              <span
                className="inline-switch-option"
                aria-current={current ? "true" : undefined}
                aria-disabled={current ? undefined : "true"}
                lang={id}
                title={title}
              >
                <span className="active-rule-label">
                  {id.toUpperCase()}
                  {current && <ActiveRule group="language" />}
                </span>
              </span>
            ) : (
              <Link
                href={destination.href as "/"}
                locale={id}
                hrefLang={id}
                lang={id}
                title={title}
                aria-label={t("switchTo", { language: title })}
                onClick={(event) => {
                  if (
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey
                  )
                    return;
                  // The switch gets the page transition too (React doesn't
                  // animate a change of locale by itself).
                  event.preventDefault();
                  turnPage(() =>
                    router.push(destination.href as "/", { locale: id })
                  );
                }}
                className="inline-switch-option"
              >
                {id.toUpperCase()}
              </Link>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}
