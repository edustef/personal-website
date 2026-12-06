import { OG_CONTENT_TYPE, OG_SIZE, generateOgImage } from "@/lib/og-image";
export const alt = "Eduard Stefan — portfolio";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export default async function Image({
  params,
}: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return generateOgImage(
    locale === "ro"
      ? "Eduard Stefan construiește produse digitale cu grijă."
      : "Eduard Stefan builds thoughtful digital products.",
    locale === "ro" ? "Studii de caz" : "Case studies"
  );
}
