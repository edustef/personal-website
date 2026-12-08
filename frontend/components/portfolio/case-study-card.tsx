import { Link } from "@/i18n/navigation";
import type { getCaseStudies } from "@/lib/case-studies";
import { getTranslations } from "next-intl/server";
import { ViewTransition } from "react";
import { DraftMedia } from "./draft-media";
import { LensImage } from "./lens-image";

type Story = ReturnType<typeof getCaseStudies>[number];

/** One case-study card: media well plus caption row, the whole card a link. */
export async function CaseStudyCard({
  story,
  locale,
}: {
  story: Story;
  locale: string;
}) {
  const t = await getTranslations({ locale, namespace: "portfolioSite" });
  return (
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
      {/* Shares its name with the case study's hero image, so the image morphs between them. */}
      <ViewTransition
        name={`case-image-${locale}-${story.id}`}
        share="case-morph"
        default="none"
      >
        <div className="relative aspect-[1.5/1] overflow-hidden bg-muted">
          {story.images ? (
            <LensImage
              src={story.images.desktop}
              alt={
                story.placeholderMedia ? "" : (story.imageAlt ?? story.title)
              }
              fill
              placeholder="blur"
              sizes="(min-width: 1440px) 650px, (min-width: 1025px) 46vw, 92vw"
              className="object-cover object-top"
            />
          ) : (
            <DraftMedia title={story.title} locale={locale} />
          )}
        </div>
      </ViewTransition>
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
      </div>
    </Link>
  );
}
