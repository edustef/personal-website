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
        className="portfolio-intro pb-16 pt-16 sm:pb-20 sm:pt-20"
      >
        <h1
          id="portfolio-intro"
          className="text-[clamp(2rem,3.6vw,3.75rem)] max-w-none text-balance font-normal leading-[1.02] tracking-[-0.055em]"
        >
          {t("introStart")}{" "}
          <span className="text-muted-foreground">{t("introEnd")}</span>
        </h1>
        <div className="mt-10 grid w-full gap-7 text-sm sm:grid-cols-2 sm:gap-12">
          <div>
            <p className="portfolio-meta-label mb-2 text-xs">
              {t("currently")}
            </p>
            <p>
              {t.rich("currentRole", {
                company: (chunks) => (
                  <a
                    href="https://www.agilefreaks.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                  >
                    {chunks}
                  </a>
                ),
              })}
            </p>
          </div>
          <div>
            <p className="portfolio-meta-label mb-2 text-xs">
              {t("previously")}
            </p>
            <p>
              {t.rich("previousRoles", {
                swissborg: (chunks) => (
                  <a
                    href="https://swissborg.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                  >
                    {chunks}
                  </a>
                ),
                cosentino: (chunks) => (
                  <a
                    href="https://www.cosentino.com/usa/"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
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
