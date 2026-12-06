import portrait from "@/assets/images/me-transparent.png";
import { jobs } from "@/lib/data/jobs";
import { getLocalizedAlternates, getLocalizedUrl } from "@/lib/seo";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";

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
    <div className="editorial-shell pb-block pt-page-top">
      <div className="grid items-start gap-12 lg:grid-cols-[1.3fr_0.7fr] lg:gap-20">
        <div>
          <p className="editorial-label text-muted-foreground">{t("about")}</p>
          <h1 className="mt-stack max-w-[18ch] text-balance text-display">
            {t("aboutTitle")}
          </h1>
          <p className="mt-stack-lg max-w-measure text-lead text-muted-foreground">
            {t("aboutIntro")}
          </p>
          <p className="mt-stack max-w-measure text-body text-muted-foreground">
            {t("aboutNote")}
          </p>
          <a
            className="editorial-text-link mt-stack-lg"
            href="/files/eduard-stefan-resume.pdf"
            download
          >
            {t("resume")} ↗
          </a>
        </div>
        <div className="relative aspect-[4/5] max-h-[32rem] overflow-hidden bg-muted/50">
          <Image
            src={portrait}
            alt="Eduard Stefan"
            fill
            sizes="(min-width: 1024px) 35vw, 90vw"
            className="object-contain object-bottom"
            priority
          />
        </div>
      </div>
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
