"use client";

import { usePathname } from "@/i18n/navigation";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

type StoryNavigationData = {
  id: string;
  title: string;
  sections: { id: string; title: string }[];
};
type RegisteredStory = StoryNavigationData & { pathname: string };
const StoryContext = createContext<{
  story: RegisteredStory | null;
  setStory: React.Dispatch<React.SetStateAction<RegisteredStory | null>>;
} | null>(null);

export function StoryNavigationProvider({
  children,
}: { children: React.ReactNode }) {
  const [story, setStory] = useState<RegisteredStory | null>(null);
  const value = useMemo(() => ({ story, setStory }), [story]);
  return (
    <StoryContext.Provider value={value}>{children}</StoryContext.Provider>
  );
}

export function useStoryNavigation() {
  const context = useContext(StoryContext);
  const pathname = usePathname();
  return context?.story?.pathname === pathname ? context.story : null;
}

export function RegisterStoryNavigation({
  story,
}: { story: StoryNavigationData }) {
  const context = useContext(StoryContext);
  const setStory = context?.setStory;
  const pathname = usePathname();
  useEffect(() => {
    setStory?.({ ...story, pathname });
    return () => setStory?.(null);
  }, [story, pathname, setStory]);
  return null;
}

export function useActiveStorySection(
  sections: StoryNavigationData["sections"] | undefined
) {
  const [active, setActive] = useState("");
  useEffect(() => {
    if (!sections?.length) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = sections[0].id;
      for (const section of sections) {
        const element = document.getElementById(section.id);
        if (element && element.getBoundingClientRect().top <= innerHeight * 0.3)
          current = section.id;
      }
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2)
        current = sections[sections.length - 1].id;
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [sections]);
  return active || sections?.[0]?.id;
}
