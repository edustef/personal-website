"use client";

import { ActiveRule } from "@/components/active-rule";
import { LanguageToggle } from "@/components/language-toggle";
import {
  useActiveStorySection,
  useStoryNavigation,
} from "@/components/portfolio/story-navigation";
import { ModeToggle } from "@/components/theme-toggle";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import styles from "./header.module.css";

type HeaderProps = { className?: string; languageToggle?: React.ReactNode };
export function Header({ className, languageToggle }: HeaderProps) {
  const t = useTranslations("portfolioSite");
  const pathname = usePathname();
  const story = useStoryNavigation();
  const activeSection = useActiveStorySection(story?.sections);
  const primaryNavigation = (["/", "/about"] as const).map((href) => {
    const active =
      href === "/"
        ? pathname === "/" || pathname.startsWith("/case-studies/")
        : pathname === href;
    return (
      <Link
        key={href}
        href={href === "/" ? { pathname: "/", hash: "portfolio-top" } : href}
        aria-current={active ? "page" : undefined}
        className={cn("portfolio-nav-link", active && "is-active")}
      >
        <span className="active-rule-label">
          {href === "/" ? t("caseStudies") : t("about")}
          {active && <ActiveRule group="primary" />}
        </span>
      </Link>
    );
  });

  return (
    <header className={cn("portfolio-header", styles.header, className)}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-background focus:p-4"
      >
        {t("skip")}
      </a>
      <div className={cn("portfolio-left-rail", styles.leftRail)}>
        {story ? (
          <div className={cn("portfolio-story-breadcrumb", styles.identity)}>
            <Link
              href={{ pathname: "/", hash: `case-${story.id}` }}
              className="portfolio-name"
            >
              {t("caseStudies")}
            </Link>
            <span aria-hidden="true" className="text-muted-foreground/50">
              /
            </span>
            <span className="text-foreground">{story.title}</span>
          </div>
        ) : (
          <Link
            href={{ pathname: "/", hash: "portfolio-top" }}
            aria-label={t("home")}
            className={cn("portfolio-name", styles.identity, styles.name)}
          >
            Eduard Stefan
          </Link>
        )}
        <nav
          aria-label={t("navigation")}
          className={cn(
            "portfolio-side-nav",
            styles.navigation,
            story && styles.storyPrimary
          )}
        >
          {primaryNavigation}
        </nav>
        {story && (
          <nav
            aria-label={t("contents")}
            className={cn("portfolio-side-nav", styles.storyNavigation)}
          >
            {story.sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                aria-current={
                  activeSection === section.id ? "location" : undefined
                }
                className={cn(
                  "portfolio-nav-link",
                  activeSection === section.id && "is-active"
                )}
              >
                <span className="active-rule-label">
                  {section.title}
                  {activeSection === section.id && (
                    <ActiveRule group="contents" />
                  )}
                </span>
              </a>
            ))}
          </nav>
        )}
      </div>
      <div className={cn("portfolio-right-rail", styles.rightRail)}>
        {languageToggle ?? <LanguageToggle />}
        <ModeToggle />
      </div>
    </header>
  );
}
