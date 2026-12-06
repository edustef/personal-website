"use client";

import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { getWhatsAppUrl } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";

const HERO_CONTACT_BUTTON_ID = "hero-contact-button";
const CONTACT_SECTION_ID = "contact";
const whatsappUrl = getWhatsAppUrl(undefined);

export function FloatingContactButton({
  contactMeText,
}: {
  contactMeText: string;
}) {
  const [showContactButton, setShowContactButton] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    const heroButton = document.getElementById(HERO_CONTACT_BUTTON_ID);
    const contactSection = document.getElementById(CONTACT_SECTION_ID);
    if (!heroButton) return;

    let isHeroButtonVisible = true;
    let isContactSectionVisible = false;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === heroButton) {
            isHeroButtonVisible = entry.isIntersecting;
          }

          if (entry.target === contactSection) {
            isContactSectionVisible = entry.isIntersecting;
          }
        }

        setShowContactButton(!isHeroButtonVisible && !isContactSectionVisible);
      },
      {
        rootMargin: "-1px 0px 0px 0px",
        threshold: 0,
      }
    );

    observer.observe(heroButton);
    if (contactSection) observer.observe(contactSection);

    return () => {
      observer.disconnect();
    };
  }, []);

  if (!isMobile || !showContactButton) return null;

  return (
    <div className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-[max(1.5rem,env(safe-area-inset-right))] z-50 md:hidden">
      <Button
        variant="default"
        className="size-12 shadow-lg rounded-full"
        render={
          // biome-ignore lint/a11y/useAnchorContent: content comes from Button children
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={contactMeText}
          />
        }
      >
        <ArrowUpRight
          aria-hidden="true"
          className="size-5 transition-transform duration-200 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5 motion-reduce:transform-none"
        />
      </Button>
    </div>
  );
}

export { HERO_CONTACT_BUTTON_ID };
