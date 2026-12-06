"use client";

import { Label as LabelPrimitive } from "@ui-sdk/react/label";
import type * as React from "react";

import { type WithClassName, cn } from "@/lib/utils";

function Label({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof LabelPrimitive>>) {
  return (
    <LabelPrimitive
      className={cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-data-disabled:cursor-not-allowed peer-data-disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export { Label };
