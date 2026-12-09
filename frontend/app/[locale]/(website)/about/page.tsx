import { jobs } from "@/lib/data/jobs";
import { getLocalizedAlternates, getLocalizedUrl } from "@/lib/seo";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "portfolioSite" });
  return {
    title: t("about"),
    description: t("aboutIntro"),
    alternates: {
      canonical: getLocalizedUrl("/about", locale),
      languages: getLocalizedAlternates("/about"),
    },
  };
}
export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "portfolioSite" });
  return (
    <div className="about-page editorial-shell pb-block pt-page-top">
      <h1 className="sr-only">{t("about")}</h1>
      <p className="max-w-measure text-pretty text-lead">{t("aboutIntro")}</p>
      <p className="mt-stack max-w-measure text-pretty text-body text-muted-foreground">
        {t("aboutNote")}
      </p>
      <p className="mt-stack-lg text-small">
        <a
          className="inline-link inline-link-ruled"
          href="/files/eduard-stefan-resume.pdf"
          download
        >
          {t("resume")}
        </a>
      </p>
      <section
        className="mt-block border-t border-border pt-stack-lg"
        aria-labelledby="experience"
      >
        <h2 id="experience" className="editorial-label">
          {t("experience")}
        </h2>
        <div className="mt-stack-sm">
          {jobs.map((job) => (
            <article
              key={job._id}
              className="grid gap-1 border-b border-border py-stack sm:grid-cols-[1fr_1fr_9rem] sm:items-baseline sm:gap-6"
            >
              <h3 className="text-lead">{job.company}</h3>
              <p className="text-small text-muted-foreground">
                {locale === "ro"
                  ? job.position === "Web Developer"
                    ? "Dezvoltator web"
                    : "Stagiar dezvoltare web"
                  : job.position}
              </p>
              <p className="font-mono text-caption tabular-nums text-muted-foreground sm:text-right">
                {job.startDate.slice(0, 4)}–
                {job.isCurrent ? t("present") : job.endDate?.slice(0, 4)}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
