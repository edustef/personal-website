import { DraftMedia } from "@/components/portfolio/draft-media";
import { LensImage } from "@/components/portfolio/lens-image";
import { RegisterStoryNavigation } from "@/components/portfolio/story-navigation";
import { Link, getPathname } from "@/i18n/navigation";
import {
  getCaseStudies,
  getCaseStudy,
  getCaseStudyTranslations,
} from "@/lib/case-studies";
import { getBaseUrl } from "@/lib/utils";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ locale: string; slug: string }> };
export function generateStaticParams() {
  return ["en", "ro"].flatMap((locale) =>
    getCaseStudies(locale).map((story) => ({ locale, slug: story.slug }))
  );
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const story = getCaseStudy(locale, slug, true);
  if (!story) notFound();
  const url = (loc: string, value: string) =>
    getBaseUrl() +
    getPathname({
      locale: loc,
      href: { pathname: "/case-studies/[slug]", params: { slug: value } },
    });
  const translations = getCaseStudyTranslations(story, true);
  const languages = Object.fromEntries(
    translations.map((item) => [item.locale, url(item.locale, item.slug)])
  );
  if (languages.en) languages["x-default"] = languages.en;
  return {
    title: story.title,
    description: story.description,
    robots: story.preview ? { index: false, follow: false } : undefined,
    alternates: { canonical: url(locale, slug), languages },
    openGraph: {
      type: "article",
      title: story.title,
      description: story.description,
      url: url(locale, slug),
      images: story.images
        ? [
            {
              url: story.images.desktop.src,
              width: story.images.desktop.width,
              height: story.images.desktop.height,
              alt: story.imageAlt,
            },
          ]
        : [],
    },
  };
}
export default async function CaseStudyPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const story = getCaseStudy(locale, slug, true);
  if (!story) notFound();
  const t = await getTranslations({ locale, namespace: "portfolioSite" });
  const stories = getCaseStudies(locale, true);
  const next =
    stories.length > 1
      ? stories[
          (stories.findIndex((item) => item.id === story.id) + 1) %
            stories.length
        ]
      : null;
  return (
    <article className="editorial-shell pb-block pt-page-top">
      <RegisterStoryNavigation
        story={{
          id: story.id,
          title: story.title,
          sections: story.sections.map(({ id, title }) => ({ id, title })),
        }}
      />
      {story.preview ? (
        <p className="mb-stack text-caption text-muted-foreground">
          {locale === "ro"
            ? "Schiță locală — conținut în curs de revizuire"
            : "Local draft — content under review"}
        </p>
      ) : null}
      <header className="pb-stack-lg">
        <p className="editorial-label text-muted-foreground">
          {t(`context.${story.context}`)} / {t(`lifecycle.${story.lifecycle}`)}
        </p>
        <h1 className="mt-stack max-w-[22ch] text-balance text-display">
          {story.title}
        </h1>
        <p className="mt-stack max-w-measure text-lead text-muted-foreground">
          {story.description}
        </p>
        <dl className="mt-stack-lg grid gap-stack border-t border-border pt-stack sm:grid-cols-[1fr_0.5fr_1.5fr]">
          <div>
            <dt className="text-caption text-muted-foreground">{t("role")}</dt>
            <dd className="mt-1 text-small">{story.role}</dd>
          </div>
          <div>
            <dt className="text-caption text-muted-foreground">{t("year")}</dt>
            <dd className="mt-1 text-small tabular-nums">{story.year}</dd>
          </div>
          <div>
            <dt className="text-caption text-muted-foreground">
              {t("builtWith")}
            </dt>
            <dd className="mt-1 text-small">
              {story.technologies.join(" · ")}
            </dd>
          </div>
        </dl>
      </header>
      <div className="group relative aspect-[1.6/1] overflow-hidden bg-muted">
        {story.images ? (
          <LensImage
            src={story.images.desktop}
            alt={story.placeholderMedia ? "" : (story.imageAlt ?? story.title)}
            fill
            priority
            placeholder="blur"
            sizes="(min-width: 1440px) 1344px, 94vw"
            className="object-cover object-top"
          />
        ) : (
          <DraftMedia title={story.title} locale={locale} />
        )}
      </div>
      <div className="mt-block">
        <div className="space-y-block">
          {story.sections.map((section) => (
            <section className="scroll-mt-44" key={section.id} id={section.id}>
              <h2 className="max-w-[28ch] text-balance text-title">
                {section.title}
              </h2>
              {section.body.split(/\n\s*\n/).map((paragraph) => (
                <p
                  className="mt-stack max-w-measure text-body text-muted-foreground sm:text-lead"
                  key={paragraph}
                >
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>
      </div>
      {next ? (
        <Link
          className="group mt-block block border-t border-border pt-stack-lg focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-ring"
          href={{
            pathname: "/case-studies/[slug]",
            params: { slug: next.slug },
          }}
        >
          <span className="block text-caption text-muted-foreground">
            {t("next")}
          </span>
          <span className="mt-stack-sm block font-display text-title transition-colors duration-200 group-hover:text-primary-text">
            {next.title}
          </span>
        </Link>
      ) : null}
    </article>
  );
}
