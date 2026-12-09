import { routing } from "@/i18n/routing";
import { getCanonicalUrl, getLocalizedAlternates } from "@/lib/seo";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const { locale } = params;
  const t = await getTranslations({ locale, namespace: "privacyPolicy" });

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: getCanonicalUrl(locale, "/privacy-policy"),
      languages: getLocalizedAlternates("/privacy-policy"),
    },
  };
}

export default async function PrivacyPolicyPage(props: Props) {
  const params = await props.params;
  const { locale } = params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "privacyPolicy" });

  return (
    <div className="privacy-policy-page editorial-shell pb-block pt-page-top">
      <article className="max-w-measure">
        <h1 className="text-balance text-display">{t("title")}</h1>
        <p className="mt-stack text-caption text-muted-foreground">{t("lastUpdated")}</p>
        <aside className="mt-stack-lg border-l-2 border-primary pl-4 text-small text-muted-foreground">
          {t("reviewNotice")}
        </aside>

        <section className="mt-stack-lg">
          <h2 className="mb-stack-sm text-balance text-heading">
            {t("sections.introduction.title")}
          </h2>
          <p className="mb-stack-sm text-pretty">
            {t("sections.introduction.content")}
          </p>
        </section>

        <section className="mt-stack-lg">
          <h2 className="mb-stack-sm text-balance text-heading">
            {t("sections.dataController.title")}
          </h2>
          <p className="mb-stack-sm text-pretty">
            {t("sections.dataController.content")}
          </p>
        </section>

        <section className="mt-stack-lg">
          <h2 className="mb-stack-sm text-balance text-heading">
            {t("sections.dataCollected.title")}
          </h2>
          <p className="mb-stack-sm text-pretty">
            {t("sections.dataCollected.intro")}
          </p>
          <ul className="mb-stack-sm list-disc space-y-2 pl-5 marker:text-muted-foreground">
            <li>{t("sections.dataCollected.items.email")}</li>
            <li>
              {t("sections.dataCollected.items.message")}
            </li>
            <li>
              {t("sections.dataCollected.items.technicalInfo")}
            </li>
          </ul>
        </section>

        <section className="mt-stack-lg">
          <h2 className="mb-stack-sm text-balance text-heading">
            {t("sections.purpose.title")}
          </h2>
          <p className="mb-stack-sm text-pretty">{t("sections.purpose.intro")}</p>
          <ul className="mb-stack-sm list-disc space-y-2 pl-5 marker:text-muted-foreground">
            <li>
              {t("sections.purpose.items.communication")}
            </li>
            <li>{t("sections.purpose.items.analytics")}</li>
          </ul>
        </section>

        <section className="mt-stack-lg">
          <h2 className="mb-stack-sm text-balance text-heading">
            {t("sections.legalBasis.title")}
          </h2>
          <p className="mb-stack-sm text-pretty">{t("sections.legalBasis.content")}</p>
        </section>

        <section className="mt-stack-lg">
          <h2 className="mb-stack-sm text-balance text-heading">
            {t("sections.dataRetention.title")}
          </h2>
          <p className="mb-stack-sm text-pretty">
            {t("sections.dataRetention.content")}
          </p>
        </section>

        <section className="mt-stack-lg">
          <h2 className="mb-stack-sm text-balance text-heading">
            {t("sections.yourRights.title")}
          </h2>
          <p className="mb-stack-sm text-pretty">{t("sections.yourRights.intro")}</p>
          <ul className="mb-stack-sm list-disc space-y-2 pl-5 marker:text-muted-foreground">
            <li>{t("sections.yourRights.items.access")}</li>
            <li>
              {t("sections.yourRights.items.rectification")}
            </li>
            <li>{t("sections.yourRights.items.erasure")}</li>
            <li>
              {t("sections.yourRights.items.restriction")}
            </li>
            <li>
              {t("sections.yourRights.items.dataPortability")}
            </li>
            <li>{t("sections.yourRights.items.object")}</li>
          </ul>
          <p className="mb-stack-sm text-pretty">
            {
              t("sections.yourRights.contact").split(
                "contact@eduardstefan.dev"
              )[0]
            }
            <a
              href="mailto:contact@eduardstefan.dev"
              className="inline-link text-primary-text"
            >
              contact@eduardstefan.dev
            </a>
            {
              t("sections.yourRights.contact").split(
                "contact@eduardstefan.dev"
              )[1]
            }
          </p>
        </section>

        <section className="mt-stack-lg">
          <h2 className="mb-stack-sm text-balance text-heading">
            {t("sections.analytics.title")}
          </h2>
          <p className="mb-stack-sm text-pretty">{t("sections.analytics.content")}</p>
        </section>

        <section className="mt-stack-lg">
          <h2 className="mb-stack-sm text-balance text-heading">
            {t("sections.dataSecurity.title")}
          </h2>
          <p className="mb-stack-sm text-pretty">
            {t("sections.dataSecurity.content")}
          </p>
        </section>

        <section className="mt-stack-lg">
          <h2 className="mb-stack-sm text-balance text-heading">
            {t("sections.changes.title")}
          </h2>
          <p className="mb-stack-sm text-pretty">{t("sections.changes.content")}</p>
        </section>

        <section className="mt-stack-lg">
          <h2 className="mb-stack-sm text-balance text-heading">
            {t("sections.contact.title")}
          </h2>
          <p className="mb-stack-sm text-pretty">
            {t("sections.contact.content").split("contact@eduardstefan.dev")[0]}
            <a
              href="mailto:contact@eduardstefan.dev"
              className="inline-link text-primary-text"
            >
              contact@eduardstefan.dev
            </a>
            {t("sections.contact.content").split("contact@eduardstefan.dev")[1]}
          </p>
        </section>
      </article>
    </div>
  );
}
