import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { BlendCursor } from "@/components/portfolio/blend-cursor";
import { StoryNavigationProvider } from "@/components/portfolio/story-navigation";
import { RouteTransition } from "@/components/route-transition";
import { SmoothHashLinks } from "@/components/smooth-hash-links";
import { routing } from "@/i18n/routing";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
  languageToggle?: React.ReactNode;
};

export default async function WebsiteLayout(props: Props) {
  const params = await props.params;
  const { locale } = params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);

  return (
    <StoryNavigationProvider>
      <div className="portfolio-layout relative isolate flex flex-col">
        <Header languageToggle={props.languageToggle} />
        <main id="main-content" className="flex flex-1 flex-col justify-center">
          {props.children}
        </main>
      </div>
      <Footer locale={locale} />
      <BlendCursor />
      <RouteTransition />
      <SmoothHashLinks />
    </StoryNavigationProvider>
  );
}
