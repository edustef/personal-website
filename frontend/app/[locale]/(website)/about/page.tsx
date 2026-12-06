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
    <div className="editorial-shell py-16 sm:py-24">
      <div className="grid items-start gap-12 lg:grid-cols-[1.3fr_0.7fr] lg:gap-20">
        <div>
          <p className="editorial-label text-muted-foreground">{t("about")}</p>
          <h1 className="mt-7 max-w-[18ch] text-balance text-[clamp(2.8rem,5vw,5rem)] font-normal leading-[1.02] tracking-[-0.05em]">
            {t("aboutTitle")}
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-8 text-muted-foreground">
            {t("aboutIntro")}
          </p>
          <p className="mt-5 max-w-xl text-base leading-8 text-muted-foreground">
            {t("aboutNote")}
          </p>
          <a
            className="editorial-text-link mt-7"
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
        className="mt-20 border-t border-border pt-10"
        aria-labelledby="experience"
      >
        <h2 id="experience" className="editorial-label">
          {t("experience")}
        </h2>
        <div className="mt-6">
          {jobs.map((job) => (
            <article
              key={job._id}
              className="grid gap-2 border-b border-border py-6 sm:grid-cols-[1fr_1fr_auto]"
            >
              <h3 className="text-lg">{job.company}</h3>
              <p className="text-sm text-muted-foreground">
                {locale === "ro"
                  ? job.position === "Web Developer"
                    ? "Dezvoltator web"
                    : "Stagiar dezvoltare web"
                  : job.position}
              </p>
              <p className="font-mono text-xs text-muted-foreground">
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
