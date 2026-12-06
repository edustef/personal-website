"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * The accent line under the current item of a nav or switch. Every item in
 * one group shares a layoutId, so when the current item changes the line
 * slides over to it instead of jumping. Render it inside the current item's
 * label, which must be position: relative.
 */
export function ActiveRule({ group }: { group: string }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.span
      aria-hidden="true"
      layoutId={`active-rule-${group}`}
      className="active-rule"
      transition={
        reduceMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 520, damping: 42, mass: 0.6 }
      }
    />
  );
}
