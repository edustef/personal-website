import ivana from "@/assets/projects/drafts/ivana-psychology.jpg";
import plinket from "@/assets/projects/drafts/plinket.jpg";
import sake from "@/assets/projects/drafts/sake.jpg";
import tuck from "@/assets/projects/drafts/tuck.jpg";
import wavenote from "@/assets/projects/drafts/wavenote.jpg";
import wireframe from "@/assets/projects/drafts/wireframe.jpg";
import type { StaticImageData } from "next/image";

/**
 * Illustrative placeholder art for draft case studies. Only used for stories
 * shown in development preview; published stories must use registered media
 * (see portfolio-images.ts), so these can never reach production pages.
 * Generator: docs/design-references/portfolio-polish/placeholder-generator.html
 */
const placeholders: Record<string, StaticImageData> = {
  "ivana-psychology": ivana,
  plinket,
  sake,
  tuck,
  wavenote,
  wireframe,
};

export function getDraftPlaceholder(storyId: string) {
  const image = placeholders[storyId];
  return image ? { desktop: image, mobile: image } : null;
}
