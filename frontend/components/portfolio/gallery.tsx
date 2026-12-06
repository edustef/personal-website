import { getCaseStudies } from "@/lib/case-studies";
import { getTranslations } from "next-intl/server";
import { CaseStudyCard } from "./case-study-card";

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
              <CaseStudyCard story={story} locale={locale} />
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
