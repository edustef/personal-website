"use client";

import {
  Popover,
  PopoverContent as PopoverContentPrimitive,
  PopoverTrigger,
} from "@ui-sdk/react/popover";
import type * as React from "react";

import { type WithClassName, cn } from "@/lib/utils";

function PopoverContent({
  className,
  align = "center",
  sideOffset = 4,
  ...props
}: WithClassName<React.ComponentProps<typeof PopoverContentPrimitive>>) {
  return (
    <PopoverContentPrimitive
      align={align}
      sideOffset={sideOffset}
      className={cn(
        "bg-popover text-popover-foreground z-50 w-72 origin-(--transform-origin) rounded-md border p-4 shadow-md outline-hidden transition-[opacity,scale] duration-150 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none",
        className
      )}
      {...props}
    />
  );
}

export { Popover, PopoverTrigger, PopoverContent };
