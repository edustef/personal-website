import { DraftMedia } from "@/components/portfolio/draft-media";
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
import Image from "next/image";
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
      images: story.images ? [
        {
          url: story.images.desktop.src,
          width: story.images.desktop.width,
          height: story.images.desktop.height,
          alt: story.imageAlt,
        },
      ] : [],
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
    <article className="editorial-shell pb-24 pt-10 sm:pt-14">
      <RegisterStoryNavigation
        story={{
          id: story.id,
          title: story.title,
          sections: story.sections.map(({ id, title }) => ({ id, title })),
        }}
      />
      {story.preview ? <p className="text-sm text-muted-foreground">{locale === "ro" ? "Schiță locală — conținut în curs de revizuire" : "Local draft — content under review"}</p> : null}
      <header className="pb-10 pt-10 sm:pb-14 sm:pt-14">
        <p className="editorial-label text-muted-foreground">
          {t(`context.${story.context}`)} / {t(`lifecycle.${story.lifecycle}`)}
        </p>
        <h1 className="mt-6 max-w-5xl text-balance text-[clamp(1.5rem,2.5vw,2.5rem)] font-normal leading-[1.02] tracking-[-0.05em]">
          {story.title}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          {story.description}
        </p>
        <dl className="mt-10 grid gap-6 border-t border-border pt-6 sm:grid-cols-[1fr_0.5fr_1.5fr]">
          <div>
            <dt className="text-xs text-muted-foreground">{t("role")}</dt>
            <dd className="mt-2 text-sm">{story.role}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">{t("year")}</dt>
            <dd className="mt-2 font-mono text-sm">{story.year}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">{t("builtWith")}</dt>
            <dd className="mt-2 text-sm leading-relaxed">
              {story.technologies.join(" · ")}
            </dd>
          </div>
        </dl>
      </header>
      <div className="relative aspect-[1.6/1] overflow-hidden bg-muted">
        {story.images ? <Image
          src={story.images.desktop}
          alt={story.imageAlt ?? story.title}
          fill
          priority
          placeholder="blur"
          sizes="(min-width: 1440px) 1344px, 94vw"
          className="object-cover object-top"
        /> : <DraftMedia title={story.title} locale={locale} />}
      </div>
      <div className="mt-14 lg:mt-20">
        <div className="space-y-14 sm:space-y-20">
          {story.sections.map((section) => (
            <section className="scroll-mt-44" key={section.id} id={section.id}>
              <h2 className="text-balance text-3xl font-normal tracking-[-0.035em] sm:text-4xl">
                {section.title}
              </h2>
              {section.body.split(/\n\s*\n/).map((paragraph) => (
                <p
                  className="mt-5 text-base leading-8 text-muted-foreground sm:text-lg"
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
          className="mt-12 inline-flex min-h-11 items-center hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-primary"
          href={{
            pathname: "/case-studies/[slug]",
            params: { slug: next.slug },
          }}
        >
          {t("next")}: {next.title} →
        </Link>
      ) : null}
    </article>
  );
}
