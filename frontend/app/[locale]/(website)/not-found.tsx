import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
export default async function NotFound() {
  const t = await getTranslations("portfolioSite");
  return (
    <section className="editorial-shell pb-block pt-page-top">
      <p className="editorial-label text-muted-foreground">404</p>
      <h1 className="mt-stack text-balance text-display">
        {t("notFoundTitle")}
      </h1>
      <p className="mt-stack max-w-measure text-lead text-muted-foreground">
        {t("notFoundNote")}
      </p>
      <Link
        className="inline-link inline-link-ruled mt-stack-lg inline-block text-small"
        href="/"
      >
        {t("back")}
      </Link>
    </section>
  );
}
