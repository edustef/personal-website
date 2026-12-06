import { DraftMedia } from "./draft-media";
import { Link } from "@/i18n/navigation";
import { getCaseStudies } from "@/lib/case-studies";
import { getTranslations } from "next-intl/server";
import Image from "next/image";

export async function CaseStudyGallery({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "portfolioSite" });
  const stories = getCaseStudies(locale, true);
  return (
    <section
      id="case-studies"
      aria-labelledby="case-studies-title"
      className="portfolio-gallery scroll-mt-10 pb-8 sm:pb-12"
    >
      <h2 id="case-studies-title" className="sr-only">
        {t("caseStudies")}
      </h2>
      {stories.length ? (
        <div className="grid gap-x-8 gap-y-14 min-[1025px]:grid-cols-2">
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
                className="portfolio-project group block focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-primary"
                aria-label={`${story.title} — ${t("readStory")}`}
              >
                <div className="relative aspect-[1.5/1] overflow-hidden bg-muted">
                  {story.images ? <Image
                    src={story.images.desktop}
                    alt={story.imageAlt ?? story.title}
                    fill
                    placeholder="blur"
                    sizes="(min-width: 1440px) 650px, (min-width: 1025px) 46vw, 92vw"
                    className="object-cover object-top transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.025] motion-reduce:transition-none"
                  /> : <DraftMedia title={story.title} locale={locale} />}
                </div>
                <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-base leading-snug tracking-normal">
                  <h3
                    className="font-normal"
                    style={{
                      fontFamily: "var(--font-manrope), sans-serif",
                      letterSpacing: "inherit",
                    }}
                  >
                    {story.title}
                  </h3>
                  {story.preview ? <span className="border border-border px-2 py-0.5 text-xs text-muted-foreground">{locale === "ro" ? "Schiță" : "Draft"}</span> : null}
                  <span aria-hidden="true" className="text-muted-foreground/50">
                    /
                  </span>
                  <p className="text-muted-foreground">
                    {t(`lifecycle.${story.lifecycle}`)}{" "}
                    {story.year}
                  </p>
                </div>
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <div className="py-5">
          <h3 className="text-2xl tracking-tight">{t("empty")}</h3>
          <p className="mt-3 max-w-lg text-muted-foreground">
            {t("emptyNote")}
          </p>
        </div>
      )}
    </section>
  );
}
