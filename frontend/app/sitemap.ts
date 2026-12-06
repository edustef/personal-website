import { getPathname } from "@/i18n/navigation";
import { getAllPostSlugs, getBlogPosts } from "@/lib/blog";
import { getCaseStudies, getCaseStudyTranslations } from "@/lib/case-studies";
import { indexedStaticRoutes, siteLocales } from "@/lib/route-contract";
import { getLocalizedAlternates, getLocalizedUrl } from "@/lib/seo";
import { getBaseUrl } from "@/lib/utils";
import type { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = indexedStaticRoutes.flatMap((href) =>
    siteLocales.map((locale) => ({
      url: getLocalizedUrl(href, locale),
      alternates: { languages: getLocalizedAlternates(href) },
    }))
  );
  for (const locale of siteLocales) {
    for (const story of getCaseStudies(locale)) {
      const url = (loc: string, slug: string) =>
        getBaseUrl() +
        getPathname({
          locale: loc,
          href: { pathname: "/case-studies/[slug]", params: { slug } },
        });
      const languages = Object.fromEntries(
        getCaseStudyTranslations(story).map((item) => [
          item.locale,
          url(item.locale, item.slug),
        ])
      );
      if (languages.en) languages["x-default"] = languages.en;
      entries.push({ url: url(locale, story.slug), alternates: { languages } });
    }
    if ((await getBlogPosts(locale)).length)
      entries.push({
        url: getLocalizedUrl("/blog", locale),
        alternates: {
          languages: Object.fromEntries(
            (
              await Promise.all(
                siteLocales.map(async (loc) =>
                  (
                    await getBlogPosts(loc)
                  ).length
                    ? [loc, getLocalizedUrl("/blog", loc)]
                    : null
                )
              )
            ).filter((entry) => entry !== null)
          ),
        },
      });
  }
  const posts = await getAllPostSlugs();
  for (const post of posts)
    entries.push({
      url:
        getBaseUrl() +
        getPathname({
          locale: post.locale,
          href: { pathname: "/blog/[slug]", params: { slug: post.slug } },
        }),
      alternates: {
        languages: Object.fromEntries(
          post.translations.map((item) => [
            item.locale,
            getBaseUrl() +
              getPathname({
                locale: item.locale,
                href: { pathname: "/blog/[slug]", params: { slug: item.slug } },
              }),
          ])
        ),
      },
    });
  return entries;
}
