import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { getTranslations } from "next-intl/server";
import { ManageCookiesButton } from "./manage-cookies-button";

type FooterProps = { className?: string; locale: string };
export async function Footer({ className, locale }: FooterProps) {
  const [t, profile, legal] = await Promise.all([
    getTranslations({ locale, namespace: "portfolioSite" }),
    getTranslations({ locale, namespace: "profile" }),
    getTranslations({ locale, namespace: "footer" }),
  ]);
  const socials = profile.raw("socialLinks") as { name: string; url: string }[];
  return (
    <footer className={cn("portfolio-footer w-full", className)}>
      <div className="w-full px-5 py-10 sm:px-8 sm:py-12">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <a
            href={`mailto:${profile("email")}`}
            className="w-fit break-all text-xl tracking-tight transition-colors hover:text-primary-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            {profile("email")}
          </a>
          <nav
            aria-label={t("supporting")}
            className="flex flex-wrap gap-x-6 text-sm"
          >
            <Link
              className="inline-flex min-h-11 items-center transition-colors hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              href="/blog"
            >
              {t("blog")}
            </Link>
            <Link
              className="inline-flex min-h-11 items-center transition-colors hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              href="/schedule"
            >
              {t("booking")}
            </Link>
            <a
              className="inline-flex min-h-11 items-center transition-colors hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              href="/files/eduard-stefan-resume.pdf"
              download
            >
              {t("resume")}
            </a>
            {socials
              .filter(
                (social) =>
                  social.name === "LinkedIn" || social.name === "GitHub"
              )
              .map((social) => (
                <a
                  key={social.name}
                  className="inline-flex min-h-11 items-center transition-colors hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                  href={social.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {social.name}
                </a>
              ))}
          </nav>
        </div>
        <div className="mt-9 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-muted-foreground">
          <p>
            © {new Date().getFullYear()} Eduard Stefan · {profile("location")}
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <Link
              className="inline-flex min-h-11 items-center"
              href="/privacy-policy"
            >
              {legal("privacyPolicy")}
            </Link>
            <ManageCookiesButton>
              {legal("legal.manageCookies")}
            </ManageCookiesButton>
          </div>
        </div>
      </div>
    </footer>
  );
}
