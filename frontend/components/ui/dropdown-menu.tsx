"use client";

import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@ui-sdk/react/menu";
import { CheckIcon, ChevronRightIcon, CircleIcon } from "lucide-react";
import type * as React from "react";

import { type WithClassName, cn } from "@/lib/utils";

const popupClass =
  "bg-popover text-popover-foreground z-50 min-w-[8rem] max-h-(--available-height) origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-md border p-1 shadow-md outline-hidden transition-[opacity,scale] duration-150 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none";

const itemClass =
  "data-highlighted:bg-accent data-highlighted:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-sm text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";

const DropdownMenu = Menu;

function DropdownMenuTrigger({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof MenuTrigger>>) {
  return (
    <MenuTrigger
      className={cn(
        "transition-all active:scale-[0.97] active:shadow-none",
        className
      )}
      {...props}
    />
  );
}

function DropdownMenuContent({
  className,
  sideOffset = 4,
  ...props
}: WithClassName<React.ComponentProps<typeof MenuContent>>) {
  return (
    <MenuContent
      sideOffset={sideOffset}
      className={cn(popupClass, className)}
      {...props}
    />
  );
}

const DropdownMenuGroup = MenuGroup;

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: WithClassName<React.ComponentProps<typeof MenuItem>> & {
  inset?: boolean;
  variant?: "default" | "destructive";
}) {
  return (
    <MenuItem
      data-inset={inset}
      destructive={variant === "destructive"}
      className={cn(
        itemClass,
        "px-2 py-1.5 data-inset:pl-8 data-destructive:text-destructive data-destructive:data-highlighted:bg-destructive/10 [&_svg:not([class*='text-'])]:text-muted-foreground",
        className
      )}
      {...props}
    />
  );
}

function DropdownMenuCheckboxItem({
  className,
  children,
  ...props
}: WithClassName<React.ComponentProps<typeof MenuCheckboxItem>>) {
  return (
    <MenuCheckboxItem
      className={cn(itemClass, "py-1.5 pr-2 pl-8", className)}
      {...props}
    >
      {(state) => (
        <>
          <span className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
            <MenuItemIndicator>
              <CheckIcon className="size-4" />
            </MenuItemIndicator>
          </span>
          {typeof children === "function" ? children(state) : children}
        </>
      )}
    </MenuCheckboxItem>
  );
}

const DropdownMenuRadioGroup = MenuRadioGroup;

function DropdownMenuRadioItem({
  className,
  children,
  ...props
}: WithClassName<React.ComponentProps<typeof MenuRadioItem>>) {
  return (
    <MenuRadioItem
      className={cn(itemClass, "py-1.5 pr-2 pl-8", className)}
      {...props}
    >
      {(state) => (
        <>
          <span className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
            <MenuItemIndicator>
              <CircleIcon className="size-2 fill-current" />
            </MenuItemIndicator>
          </span>
          {typeof children === "function" ? children(state) : children}
        </>
      )}
    </MenuRadioItem>
  );
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: WithClassName<React.ComponentProps<typeof MenuGroupLabel>> & {
  inset?: boolean;
}) {
  return (
    <MenuGroupLabel
      data-inset={inset}
      className={cn("px-2 py-1.5 text-sm font-medium data-inset:pl-8", className)}
      {...props}
    />
  );
}

function DropdownMenuSeparator({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof MenuSeparator>>) {
  return (
    <MenuSeparator
      className={cn("bg-border -mx-1 my-1 h-px", className)}
      {...props}
    />
  );
}

function DropdownMenuShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn(
        "text-muted-foreground ml-auto text-xs tracking-widest",
        className
      )}
      {...props}
    />
  );
}

const DropdownMenuSub = MenuSub;

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: WithClassName<React.ComponentProps<typeof MenuSubTrigger>> & {
  inset?: boolean;
}) {
  return (
    <MenuSubTrigger
      data-inset={inset}
      className={cn(
        itemClass,
        "px-2 py-1.5 data-inset:pl-8 data-open:bg-accent data-open:text-accent-foreground [&_svg:not([class*='text-'])]:text-muted-foreground",
        className
      )}
      {...props}
    >
      {(state) => (
        <>
          {typeof children === "function" ? children(state) : children}
          <ChevronRightIcon className="ml-auto size-4" />
        </>
      )}
    </MenuSubTrigger>
  );
}

function DropdownMenuSubContent({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof MenuSubContent>>) {
  return (
    <MenuSubContent
      className={cn(popupClass, "shadow-lg", className)}
      {...props}
    />
  );
}

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
};
