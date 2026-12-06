"use client";

import {
  Accordion as AccordionPrimitive,
  AccordionHeader,
  AccordionItem as AccordionItemPrimitive,
  AccordionPanel,
  AccordionTrigger as AccordionTriggerPrimitive,
} from "@ui-sdk/react/accordion";
import { ChevronDownIcon } from "lucide-react";
import type * as React from "react";

import { type WithClassName, cn } from "@/lib/utils";

const Accordion = AccordionPrimitive;

function AccordionItem({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof AccordionItemPrimitive>>) {
  return (
    <AccordionItemPrimitive
      className={cn("border-b last:border-b-0", className)}
      {...props}
    />
  );
}

function AccordionTrigger({
  className,
  children,
  ...props
}: Omit<WithClassName<React.ComponentProps<typeof AccordionTriggerPrimitive>>, "children"> & {
  children?: React.ReactNode;
}) {
  return (
    <AccordionHeader className="flex">
      <AccordionTriggerPrimitive
        className={cn(
          "focus-visible:border-ring focus-visible:ring-ring/50 hover:text-primary flex flex-1 cursor-pointer items-start justify-between gap-4 rounded-md py-4 text-left text-lg md:text-xl font-medium transition-colors outline-none focus-visible:ring-[3px] data-disabled:pointer-events-none data-disabled:opacity-50 data-open:[&>svg]:rotate-180",
          className
        )}
        {...props}
      >
        {children}
        <ChevronDownIcon className="text-muted-foreground pointer-events-none size-5 shrink-0 translate-y-0.5 transition-transform duration-200" />
      </AccordionTriggerPrimitive>
    </AccordionHeader>
  );
}

function AccordionContent({
  className,
  children,
  ...props
}: Omit<WithClassName<React.ComponentProps<typeof AccordionPanel>>, "children"> & {
  children?: React.ReactNode;
}) {
  return (
    <AccordionPanel
      className="h-(--accordion-panel-height) overflow-hidden text-lg transition-[height] duration-200 ease-out data-starting-style:h-0 data-ending-style:h-0 motion-reduce:transition-none"
      {...props}
    >
      <div className={cn("pt-0 pb-4", className)}>{children}</div>
    </AccordionPanel>
  );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
