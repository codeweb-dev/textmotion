"use client"

import type { ComponentProps } from "react"
import { Check, ChevronDown } from "lucide-react"
import {
  Select as SelectPrimitive,
  Slider as SliderPrimitive,
  Tabs as TabsPrimitive,
  Toggle as TogglePrimitive,
} from "radix-ui"
import { cn } from "@/lib/utils"
import { fieldClass } from "./fields"

export const Select = SelectPrimitive.Root
export const SelectValue = SelectPrimitive.Value

export function SelectTrigger({
  children,
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.Trigger>) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={cn(
        fieldClass,
        "flex items-center justify-between gap-2 text-start hover:bg-muted data-[state=open]:bg-muted",
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

export function SelectContent({
  children,
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        position="popper"
        sideOffset={6}
        collisionPadding={12}
        data-slot="select-content"
        className={cn(
          "z-40 max-h-(--radix-select-content-available-height) w-(--radix-select-trigger-width) overflow-auto overscroll-contain rounded-field border border-border bg-background p-1 shadow-(--overlay-shadow)",
          className,
        )}
        {...props}
      >
        <SelectPrimitive.Viewport>{children}</SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

export function SelectItem({
  children,
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex min-h-11 cursor-default items-center rounded-lg py-1 pr-8 pl-2 outline-none data-disabled:opacity-50 data-highlighted:bg-muted data-highlighted:inset-ring-1 data-highlighted:inset-ring-ring data-[state=checked]:font-semibold",
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute right-2">
        <Check aria-hidden="true" className="size-4" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

export function Slider({
  className,
  valueText,
  ...props
}: ComponentProps<typeof SliderPrimitive.Root> & {
  "aria-labelledby": string
  valueText?: (value: number) => string
}) {
  const values = props.value ?? props.defaultValue ?? [props.min ?? 0]

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      className={cn(
        "relative flex h-11 w-full touch-none items-center select-none data-disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-1 flex-1 rounded-full bg-input">
        <SliderPrimitive.Range className="absolute h-full rounded-full bg-primary" />
      </SliderPrimitive.Track>
      {values.map((value, index) => (
        <SliderPrimitive.Thumb
          key={index}
          aria-labelledby={props["aria-labelledby"]}
          aria-valuetext={valueText?.(value)}
          className="block size-6 rounded-full border-2 border-primary bg-background hover:bg-muted"
        />
      ))}
    </SliderPrimitive.Root>
  )
}

export const Tabs = TabsPrimitive.Root

export function TabsList({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn("inline-flex max-w-full flex-wrap gap-1 rounded-full bg-muted p-1", className)}
      {...props}
    />
  )
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "control-motion min-h-11 cursor-pointer rounded-full border border-transparent px-4 text-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50 data-[state=active]:border-input data-[state=active]:bg-background data-[state=active]:text-foreground",
        className,
      )}
      {...props}
    />
  )
}

export function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("min-w-0", className)}
      {...props}
    />
  )
}

export function Toggle({ className, ...props }: ComponentProps<typeof TogglePrimitive.Root>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      className={cn(
        "control-motion inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-input px-4 hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground [&_svg]:size-4",
        className,
      )}
      {...props}
    />
  )
}
