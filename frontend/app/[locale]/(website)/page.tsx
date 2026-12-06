import { CaseStudyGallery } from "@/components/portfolio/gallery";
import { getLocalizedAlternates, getLocalizedUrl } from "@/lib/seo";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "portfolioSite" });
  return {
    title: {
      absolute: `Eduard Stefan — ${locale === "ro" ? "Dezvoltator" : "Developer"}`,
    },
    description: t("intro"),
    alternates: {
      canonical: getLocalizedUrl("/", locale),
      languages: getLocalizedAlternates("/"),
    },
    robots:
      process.env.NODE_ENV === "development"
        ? { index: false, follow: false }
        : undefined,
  };
}
export default async function Page({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "portfolioSite" });
  return (
    <div id="portfolio-top" className="editorial-shell scroll-mt-40">
      <section
        aria-labelledby="portfolio-intro"
        className="portfolio-intro pb-block pt-page-top"
      >
        <h1
          id="portfolio-intro"
          className="text-balance text-display"
        >
          {t("introStart")}{" "}
          <span className="text-muted-foreground">{t("introEnd")}</span>
        </h1>
        <div className="mt-stack-lg grid w-full gap-stack text-small sm:grid-cols-2 sm:gap-12">
          <div>
            <p className="portfolio-meta-label mb-1 text-caption">
              {t("currently")}
            </p>
            <p>
              {t.rich("currentRole", {
                company: (chunks) => (
                  <a
                    href="https://www.agilefreaks.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-link"
                  >
                    {chunks}
                  </a>
                ),
              })}
            </p>
          </div>
          <div>
            <p className="portfolio-meta-label mb-1 text-caption">
              {t("previously")}
            </p>
            <p>
              {t.rich("previousRoles", {
                swissborg: (chunks) => (
                  <a
                    href="https://swissborg.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-link"
                  >
                    {chunks}
                  </a>
                ),
                cosentino: (chunks) => (
                  <a
                    href="https://www.cosentino.com/usa/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-link"
                  >
                    {chunks}
                  </a>
                ),
              })}
            </p>
          </div>
        </div>
      </section>
      <CaseStudyGallery locale={locale} />
    </div>
  );
}
