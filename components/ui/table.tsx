"use client"

import * as React from "react"
import { cn } from "cn"

/**
 * `stacked`: below the `md` breakpoint each row becomes a card, with every
 * cell showing its `label` (pass `label` on TableCell). Avoids sideways
 * scrolling on phones.
 */
function Table({
  className,
  stacked,
  ...props
}: React.ComponentProps<"table"> & { stacked?: boolean }) {
  return (
    <div
      data-slot="table-container"
      className="relative w-full overflow-x-auto"
    >
      <table
        data-slot="table"
        data-stacked={stacked ? "" : undefined}
        className={cn(
          "w-full caption-bottom text-sm",
          stacked &&
            "max-md:block max-md:[&_tbody]:block max-md:[&_thead]:hidden max-md:[&_tr]:block",
          className
        )}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("[&_tr]:border-b", className)}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "border-t bg-muted/50 font-medium [&>tr]:last:border-b-0",
        className
      )}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b transition-colors hover:bg-muted/50 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted",
        "max-md:in-data-stacked:space-y-1 max-md:in-data-stacked:p-4",
        className
      )}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-10 px-2 text-left align-middle font-medium whitespace-nowrap text-foreground has-[[role=checkbox]]:pr-0",
        className
      )}
      {...props}
    />
  )
}

function TableCell({
  className,
  label,
  ...props
}: React.ComponentProps<"td"> & { label?: string }) {
  return (
    <td
      data-slot="table-cell"
      data-label={label}
      className={cn(
        "p-2 align-middle whitespace-nowrap has-[[role=checkbox]]:pr-0",
        // stacked (mobile) layout
        "max-md:in-data-stacked:flex max-md:in-data-stacked:items-center max-md:in-data-stacked:justify-between max-md:in-data-stacked:gap-3 max-md:in-data-stacked:whitespace-normal max-md:in-data-stacked:px-0 max-md:in-data-stacked:py-1 max-md:in-data-stacked:text-right",
        "max-md:in-data-stacked:first:justify-start max-md:in-data-stacked:first:text-left max-md:in-data-stacked:first:text-base max-md:in-data-stacked:first:font-medium",
        "max-md:in-data-stacked:data-label:before:shrink-0 max-md:in-data-stacked:data-label:before:text-left max-md:in-data-stacked:data-label:before:text-xs max-md:in-data-stacked:data-label:before:font-medium max-md:in-data-stacked:data-label:before:text-muted-foreground max-md:in-data-stacked:data-label:before:content-[attr(data-label)]",
        className
      )}
      {...props}
    />
  )
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("mt-4 text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}
