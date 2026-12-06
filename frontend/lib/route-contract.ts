export const siteLocales = ["en", "ro"] as const;
export type SiteLocale = (typeof siteLocales)[number];

export const routePathnames = {
  "/": "/",
  "/about": { ro: "/despre" },
  "/case-studies/[slug]": { ro: "/studii-de-caz/[slug]" },
  "/blog": "/blog",
  "/blog/[slug]": "/blog/[slug]",
  "/privacy-policy": { ro: "/politica-de-confidentialitate" },
  "/schedule": { ro: "/programeaza" },
  "/appointments": { ro: "/programari" },
} as const;

export const indexedStaticRoutes = ["/", "/about", "/privacy-policy"] as const;

export function isSiteLocale(locale: string): locale is SiteLocale {
  return siteLocales.some((value) => value === locale);
}

const retiredPaths = new Set([
  "services/sanity",
  "servicii/sanity",
  "servicios/sanity",
  "roi-calculator",
  "calculator-roi",
  "calculadora-roi",
  "start-your-project",
  "incepe-proiectul-tau",
  "inicia-tu-proyecto",
  "contact",
  "back-to-00s",
  "inapoi-in-anii-00",
  "volver-a-los-00",
]);

/** Only known legacy URLs redirect; unknown URLs retain ordinary not-found behavior. */
export function getLegacyRedirect(pathname: string): string | null {
  let path: string;
  try {
    path = decodeURIComponent(pathname).replace(/\/+$/, "") || "/";
  } catch {
    return null;
  }
  const parts = path.slice(1).split("/");
  const prefix = parts[0];
  const hasLocale = ["en", "ro", "es"].includes(prefix);
  const rest = hasLocale ? parts.slice(1).join("/") : parts.join("/");
  const locale = prefix === "ro" ? "ro" : "en";
  if (retiredPaths.has(rest)) return `/${locale}`;
  if (path === "/ro/politică-de-confidențialitate")
    return "/ro/politica-de-confidentialitate";
  if (prefix !== "es") return null;
  const equivalents: Record<string, string> = {
    "": "/en",
    about: "/en/about",
    blog: "/en/blog",
    "política-de-privacidad": "/en/privacy-policy",
    "politica-de-privacidad": "/en/privacy-policy",
    "privacy-policy": "/en/privacy-policy",
    agendar: "/en/schedule",
    schedule: "/en/schedule",
    citas: "/en/appointments",
    appointments: "/en/appointments",
  };
  return equivalents[rest] ?? null;
}
