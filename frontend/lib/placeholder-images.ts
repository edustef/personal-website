import ivana from "@/assets/projects/placeholders/ivana-psychology.jpg";
import plinket from "@/assets/projects/placeholders/plinket.jpg";
import sake from "@/assets/projects/placeholders/sake.jpg";
import tuck from "@/assets/projects/placeholders/tuck.jpg";
import wavenote from "@/assets/projects/placeholders/wavenote.jpg";
import wireframe from "@/assets/projects/placeholders/wireframe.jpg";
import type { StaticImageData } from "next/image";

/**
 * Generated placeholder art for case studies that don't have their own media
 * registered in portfolio-images.ts yet.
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

export function getPlaceholderImages(storyId: string) {
  const image = placeholders[storyId];
  return image ? { desktop: image, mobile: image } : null;
}
