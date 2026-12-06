import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
export default async function NotFound() {
  const t = await getTranslations("portfolioSite");
  return (
    <section className="editorial-shell py-24">
      <p className="editorial-label text-muted-foreground">404</p>
      <h1 className="mt-6 text-4xl tracking-tight sm:text-6xl">
        {t("notFoundTitle")}
      </h1>
      <p className="mt-6 text-muted-foreground">{t("notFoundNote")}</p>
      <Link className="editorial-text-link mt-8" href="/">
        ← {t("back")}
      </Link>
    </section>
  );
}
