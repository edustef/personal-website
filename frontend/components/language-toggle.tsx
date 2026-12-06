"use client";

import { Button } from "@/components/ui/button";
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
      <DropdownMenuTrigger asChild>
        <Button
          variant="utility"
          className={cn(
            "min-h-11 min-w-11 text-muted-foreground hover:text-foreground data-[state=open]:text-foreground",
            className
          )}
        >
          {locale.toUpperCase()}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="min-w-44 rounded-none border-border bg-background p-2 font-sans text-foreground shadow-none duration-150 data-[state=open]:zoom-in-100 data-[state=closed]:zoom-out-100 motion-reduce:animate-none"
      >
        {locales.map(({ id, title }) => {
          const destination = destinations.find((item) => item.locale === id);
          const itemClass = cn(
            "min-h-11 cursor-pointer justify-between gap-8 rounded-none px-3 py-2.5 font-normal focus:bg-muted focus:text-foreground",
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
            <DropdownMenuItem key={id} asChild className={itemClass}>
              <Link
                href={destination.href as "/"}
                locale={id}
                aria-current={locale === id ? "true" : undefined}
              >
                {label}
              </Link>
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
