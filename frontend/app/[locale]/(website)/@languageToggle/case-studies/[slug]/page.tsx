import { LanguageToggle } from "@/components/language-toggle";
import { getPathname } from "@/i18n/navigation";
import { getCaseStudy, getCaseStudyTranslations } from "@/lib/case-studies";
export default async function CaseStudyLanguageToggle({
  params,
}: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const story = getCaseStudy(locale, slug, true);
  const translations = story ? getCaseStudyTranslations(story, true) : [];
  return (
    <LanguageToggle
      hrefs={translations.map((item) => ({
        locale: item.locale,
        href: getPathname({
          locale: item.locale,
          href: {
            pathname: "/case-studies/[slug]",
            params: { slug: item.slug },
          },
        }).replace(`/${item.locale}`, ""),
      }))}
    />
  );
}
