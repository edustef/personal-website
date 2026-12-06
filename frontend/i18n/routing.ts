import { routePathnames } from "@/lib/route-contract";
import { defineRouting } from "next-intl/routing";

export const locales = [
  { id: "en", title: "English" },
  { id: "ro", title: "Română" },
] as const;
export type LocaleId = (typeof locales)[number]["id"];
export const defaultLocale = "en" satisfies LocaleId;
export const routing = defineRouting({
  defaultLocale,
  locales: locales.map((locale) => locale.id),
  localePrefix: "always",
  alternateLinks: false,
  pathnames: routePathnames,
});
