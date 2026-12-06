import { DraftMedia } from "./draft-media";
import { Link } from "@/i18n/navigation";
import { getCaseStudies } from "@/lib/case-studies";
import { getTranslations } from "next-intl/server";
import { LensImage } from "./lens-image";

export async function CaseStudyGallery({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "portfolioSite" });
  const stories = getCaseStudies(locale, true);
  return (
    <section
      id="case-studies"
      aria-labelledby="case-studies-title"
      className="portfolio-gallery scroll-mt-10 pb-block"
    >
      <h2 id="case-studies-title" className="sr-only">
        {t("caseStudies")}
      </h2>
      {stories.length ? (
        <div className="grid gap-x-8 gap-y-gallery-row min-[1025px]:grid-cols-2">
          {stories.map((story) => (
            <article
              key={story.id}
              id={`case-${story.id}`}
              className="scroll-mt-40"
            >
              <Link
                href={{
                  pathname: "/case-studies/[slug]",
                  params: { slug: story.slug },
                }}
                className="portfolio-project group block focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-ring"
                aria-label={`${story.title} — ${t("readStory")}`}
                data-cursor="view"
                data-cursor-label={t("cursorView")}
              >
                <div className="relative aspect-[1.5/1] overflow-hidden bg-muted">
                  {story.images ? (
                    <LensImage
                      src={story.images.desktop}
                      alt={story.placeholderMedia ? "" : (story.imageAlt ?? story.title)}
                      fill
                      placeholder="blur"
                      sizes="(min-width: 1440px) 650px, (min-width: 1025px) 46vw, 92vw"
                      className="object-cover object-top"
                    />
                  ) : (
                    <DraftMedia title={story.title} locale={locale} />
                  )}
                </div>
                <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-body">
                  <h3 className="font-normal">{story.title}</h3>
                  {story.preview ? (
                    <span className="border border-border px-1.5 py-px text-caption text-muted-foreground">
                      {locale === "ro" ? "Schiță" : "Draft"}
                    </span>
                  ) : null}
                  <span aria-hidden="true" className="text-muted-foreground/50">
                    /
                  </span>
                  <p className="text-muted-foreground">
                    {t(`lifecycle.${story.lifecycle}`)} {story.year}
                  </p>
                  <span
                    aria-hidden="true"
                    className="ml-auto self-center text-primary-text opacity-0 transition-[opacity,transform] duration-300 ease-out-expo motion-safe:-translate-x-1 motion-safe:translate-y-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 group-focus-visible:opacity-100"
                  >
                    ↗
                  </span>
                </div>
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <div className="py-5">
          <h3 className="text-heading">{t("empty")}</h3>
          <p className="mt-stack-sm max-w-measure text-muted-foreground">
            {t("emptyNote")}
          </p>
        </div>
      )}
    </section>
  );
}
