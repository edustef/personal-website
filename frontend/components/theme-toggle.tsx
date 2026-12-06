"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import * as React from "react";

import {
  type SWEEP,
  sweepFrom,
  sweepPage,
} from "@/components/liquid-glass/glass-sweep";
import { Button } from "@/components/ui/button";
import styles from "./theme-toggle.module.css";

// Liquid Glass UI's theme turn (glimm's "Toggle the theme" demo), with its numbers.
const SWEEP_TURN: Partial<typeof SWEEP> = {
  gather: 620,
  hold: 1,
  strike: 1,
  snap: 440,
  release: 220,
  run: 2700,
  tight: 28,
  curve: 0.12,
  alpha: 1.1,
  brightness: 1.15,
  dim: 1.15,
  swell: 0.15,
  tones: 0,
  soft: 1.2,
  dusk: 0.09,
};

// The wave in the site's accent (oxblood), from the back of the band to its
// front: deep, vivid (--palette-oxblood), light (--palette-oxblood-light), pale.
const SWEEP_COLORS = ["#5a1608", "#c0391b", "#f19378", "#fbe3da"] as const;

const themeOrder = ["light", "dark", "system"] as const;

type Theme = (typeof themeOrder)[number];

export function ModeToggle() {
  const { resolvedTheme, theme, setTheme } = useTheme();
  const t = useTranslations("portfolioSite.theme");
  const [mounted, setMounted] = React.useState(false);
  const transitionTimeout = React.useRef<number | null>(null);

  React.useEffect(() => {
    setMounted(true);

    return () => {
      if (transitionTimeout.current) {
        window.clearTimeout(transitionTimeout.current);
      }
      document.documentElement.classList.remove("theme-changing");
    };
  }, []);

  const changeTheme = React.useCallback(
    (nextTheme: Theme, button: HTMLElement) => {
      const root = document.documentElement;
      const resolve = (value: Theme) =>
        value === "system"
          ? window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light"
          : value;

      // Only sweep when the page's colours actually change (light ↔ dark).
      if (
        resolve(nextTheme) !==
        (root.classList.contains("dark") ? "dark" : "light")
      ) {
        const swept = sweepPage({
          ...sweepFrom(button, "top"),
          tune: SWEEP_TURN,
          colors: SWEEP_COLORS,
          work: Promise.resolve(),
          change: () => {
            // Paint the new theme inside the view transition, before next-themes re-renders.
            const resolved = resolve(nextTheme);
            root.classList.remove("light", "dark");
            root.classList.add(resolved);
            root.style.colorScheme = resolved;
            setTheme(nextTheme);
          },
        });
        if (swept) return;
      }

      root.classList.add("theme-changing");
      setTheme(nextTheme);

      if (transitionTimeout.current) {
        window.clearTimeout(transitionTimeout.current);
      }

      transitionTimeout.current = window.setTimeout(() => {
        root.classList.remove("theme-changing");
        transitionTimeout.current = null;
      }, 220);
    },
    [setTheme]
  );

  const currentTheme: Theme = themeOrder.includes(theme as Theme)
    ? (theme as Theme)
    : "dark";
  const renderedTheme = mounted ? currentTheme : "dark";
  const nextTheme =
    themeOrder[(themeOrder.indexOf(currentTheme) + 1) % themeOrder.length];
  const renderedNextTheme =
    themeOrder[(themeOrder.indexOf(renderedTheme) + 1) % themeOrder.length];
  const systemTheme = resolvedTheme === "light" ? "light" : "dark";

  return (
    <Button
      type="button"
      variant="utility"
      size="icon"
      onClick={(event) => changeTheme(nextTheme, event.currentTarget)}
      data-theme={mounted ? currentTheme : undefined}
      aria-label={t("change", {
        current: t(renderedTheme),
        next: t(renderedNextTheme),
      })}
      title={t(renderedTheme)}
      className={styles.toggleButton}
    >
      <span aria-hidden="true" className={styles.iconStack}>
        <Sun
          className={`${styles.icon} ${styles.stateIcon} ${styles.lightIcon}`}
        />
        <Moon
          className={`${styles.icon} ${styles.stateIcon} ${styles.darkIcon}`}
        />
        <span
          className={`${styles.icon} ${styles.stateIcon} ${styles.systemIcon}`}
        >
          <Monitor className={styles.monitorIcon} />
          <span className={styles.systemThemeBadge}>
            <Sun
              className={`${styles.icon} ${styles.miniIcon} ${styles.sun}`}
            />
            <Moon
              className={`${styles.icon} ${styles.miniIcon} ${styles.moon}`}
            />
          </span>
        </span>
      </span>
      <span className="sr-only">
        {mounted && currentTheme === "system"
          ? t("systemStatus", { current: t(systemTheme) })
          : ""}
      </span>
    </Button>
  );
}
