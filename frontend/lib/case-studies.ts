import path from "node:path";
import { cache } from "react";
import { readCaseStudies } from "./case-study-content";
import { getDraftPlaceholder } from "./draft-placeholders";
import { getProjectImages } from "./portfolio-images";

export const getCaseStudies = cache((locale: string, preview = false) => {
  return readCaseStudies(locale, {
    contentRoot: path.join(process.cwd(), "content/portfolio"),
    draftRoot: path.join(process.cwd(), "content/drafts/case-studies"),
    environment: process.env.NODE_ENV,
    preview,
  }).map((story) => {
    const images = story.imageId ? getProjectImages(story.imageId) : null;
    if (!images && !story.preview) throw new Error(`Missing media for ${story.id}`);
    // Drafts without media get illustrative placeholder art in preview only.
    const placeholder = !images && story.preview ? getDraftPlaceholder(story.id) : null;
    return { ...story, images: images ?? placeholder, placeholderMedia: Boolean(placeholder) };
  });
});
export type CaseStudy = ReturnType<typeof getCaseStudies>[number];
export function getCaseStudy(locale: string, slug: string, preview = false) {
  return (
    getCaseStudies(locale, preview).find((story) => story.slug === slug) ?? null
  );
}
export function getCaseStudyTranslations(story: CaseStudy, preview = false) {
  return (["en", "ro"] as const).flatMap((locale) => {
    const translation = getCaseStudies(locale, preview).find(
      (item) => item.id === story.id
    );
    return translation ? [{ locale, slug: translation.slug }] : [];
  });
}
