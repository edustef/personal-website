"use client";

import {
  SliderControl,
  SliderIndicator,
  Slider as SliderPrimitive,
  SliderThumb,
  SliderTrack,
} from "@ui-sdk/react/slider";
import * as React from "react";

import { type WithClassName, cn } from "@/lib/utils";

type SliderProps<Value extends number | number[]> = Omit<
  WithClassName<React.ComponentProps<typeof SliderPrimitive<Value>>>,
  "children"
>;

function Slider<Value extends number | number[] = number>({
  className,
  value,
  defaultValue,
  min = 0,
  max = 100,
  "aria-label": ariaLabel,
  ...props
}: SliderProps<Value>) {
  const thumbs = React.useMemo(() => {
    const current = value ?? defaultValue;
    return Array.isArray(current) ? current.length : 1;
  }, [value, defaultValue]);

  return (
    <SliderPrimitive
      value={value}
      defaultValue={defaultValue}
      min={min}
      max={max}
      className={cn(
        "relative flex w-full touch-none items-center select-none data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SliderControl className="relative flex h-4 w-full items-center data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44 data-[orientation=vertical]:w-auto">
        <SliderTrack className="bg-muted relative h-1.5 w-full grow overflow-hidden rounded-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5">
          <SliderIndicator className="bg-primary" />
        </SliderTrack>
        {Array.from({ length: thumbs }, (_, index) => (
          <SliderThumb
            key={index}
            index={index}
            aria-label={ariaLabel}
            className="border-primary ring-ring/50 block size-4 shrink-0 rounded-full border bg-white shadow-sm transition-[color,box-shadow] hover:ring-4 has-focus-visible:ring-4 data-disabled:pointer-events-none data-disabled:opacity-50"
          />
        ))}
      </SliderControl>
    </SliderPrimitive>
  );
}

export { Slider };
