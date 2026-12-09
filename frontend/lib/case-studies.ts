import path from "node:path";
import { cache } from "react";
import { readCaseStudies } from "./case-study-content";
import { getPlaceholderImages } from "./placeholder-images";
import { getProjectImages } from "./portfolio-images";

export const getCaseStudies = cache((locale: string) => {
  return readCaseStudies(locale, {
    contentRoot: path.join(process.cwd(), "content/portfolio"),
  }).map((story) => {
    const images = story.imageId ? getProjectImages(story.imageId) : null;
    // Stories without their own media use generated placeholder art.
    const placeholder = images ? null : getPlaceholderImages(story.id);
    return {
      ...story,
      images: images ?? placeholder,
      placeholderMedia: Boolean(placeholder),
    };
  });
});
export type CaseStudy = ReturnType<typeof getCaseStudies>[number];
export function getCaseStudy(locale: string, slug: string) {
  return getCaseStudies(locale).find((story) => story.slug === slug) ?? null;
}
export function getCaseStudyTranslations(story: CaseStudy) {
  return (["en", "ro"] as const).flatMap((locale) => {
    const translation = getCaseStudies(locale).find(
      (item) => item.id === story.id
    );
    return translation ? [{ locale, slug: translation.slug }] : [];
  });
}
