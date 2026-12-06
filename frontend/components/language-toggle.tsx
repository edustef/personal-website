"use client";

import { buttonVariants } from "@/components/ui/button-variants";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link, usePathname } from "@/i18n/navigation";
import { locales } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { useLocale } from "next-intl";

export function LanguageToggle({
  hrefs,
  className,
}: {
  hrefs?: { locale: string; href: string }[];
  className?: string;
}) {
  const locale = useLocale();
  const pathname = usePathname();
  const destinations = hrefs ?? locales.map((language) => ({
    locale: language.id,
    href: pathname,
  }));

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          buttonVariants({ variant: "utility" }),
          "min-h-11 min-w-11 text-muted-foreground hover:text-foreground data-open:text-foreground",
          className
        )}
      >
        {locale.toUpperCase()}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="min-w-44 rounded-none border-border bg-background p-2 font-sans text-foreground shadow-none data-starting-style:scale-100 data-ending-style:scale-100"
      >
        {locales.map(({ id, title }) => {
          const destination = destinations.find((item) => item.locale === id);
          const itemClass = cn(
            "min-h-11 cursor-pointer justify-between gap-8 rounded-none px-3 py-2.5 font-normal data-highlighted:bg-muted data-highlighted:text-foreground",
            locale === id ? "text-foreground" : "text-muted-foreground"
          );
          const label = (
            <>
              <span lang={id}>{title}</span>
              <span aria-hidden="true" className="font-mono text-xs text-muted-foreground">
                {id.toUpperCase()}
              </span>
            </>
          );

          return destination ? (
            <DropdownMenuItem
              key={id}
              className={itemClass}
              render={
                <Link
                  href={destination.href as "/"}
                  locale={id}
                  aria-current={locale === id ? "true" : undefined}
                />
              }
            >
              {label}
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem key={id} disabled className={itemClass}>
              {label}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
