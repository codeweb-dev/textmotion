"use client"

import { useState } from "react"
import { Check, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react"
import { Button, IconButton } from "@/components/ui/button"
import { Label, SearchField } from "@/components/ui/fields"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/overlays"
import { animationRegistry, type RegisteredAnimation } from "@/lib/animation/registry"
import { animationCategories } from "@/lib/site"
import { cn } from "@/lib/utils"

export function AnimationPicker({
  selected,
  onSelect,
}: {
  selected: RegisteredAnimation
  onSelect: (id: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("All")

  const currentIndex = animationRegistry.findIndex((entry) => entry.id === selected.id)
  const prev =
    animationRegistry[(currentIndex - 1 + animationRegistry.length) % animationRegistry.length]!
  const next = animationRegistry[(currentIndex + 1) % animationRegistry.length]!

  const search = query.trim().toLowerCase()
  const filtered = animationRegistry.filter(
    (entry) =>
      (category === "All" || entry.category === category) &&
      `${entry.name} ${entry.category} ${entry.description}`.toLowerCase().includes(search),
  )

  function pick(id: string) {
    onSelect(id)
    setOpen(false)
    setQuery("")
  }

  return (
    <div className="flex min-w-0 items-center gap-1.5">
      <IconButton
        aria-label={`Previous animation: ${prev.name}`}
        title={`Previous: ${prev.name}`}
        onClick={() => onSelect(prev.id)}
        className="shrink-0"
      >
        <ChevronLeft aria-hidden="true" />
      </IconButton>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            aria-expanded={open}
            className="min-w-0 flex-1 justify-between rounded-field px-3 sm:max-w-72 sm:flex-initial"
          >
            <span className="truncate">
              <span className="font-semibold">{selected.name}</span>
              <span className="hidden text-muted-foreground min-[420px]:inline">
                {" "}
                · {selected.category}
              </span>
            </span>
            <span className="sr-only"> (choose animation)</span>
            <ChevronDown aria-hidden="true" className="text-secondary" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          aria-label="Choose animation"
          className="w-[min(calc(100vw-2.5rem),22rem)] p-3"
        >
          <div className="grid gap-2.5">
            <div>
              <Label htmlFor="playground-animation-search" className="sr-only">
                Search animations
              </Label>
              <SearchField
                id="playground-animation-search"
                placeholder="Search 40 animations"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <div
              role="group"
              aria-label="Filter selector by category"
              className="flex gap-1 overflow-x-auto pb-1 whitespace-nowrap"
            >
              {(["All", ...animationCategories] as const).map((option) => {
                const active = option === category
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(option)}
                    className={cn(
                      "control-motion min-h-8 shrink-0 cursor-pointer rounded-full border px-2.5 text-[13px] leading-5",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border text-secondary hover:bg-muted hover:text-foreground",
                    )}
                  >
                    {option}
                  </button>
                )
              })}
            </div>
            <div
              role="group"
              aria-label="Animations"
              className="grid max-h-72 gap-0.5 overflow-y-auto overscroll-contain pr-0.5"
            >
              {filtered.length ? (
                filtered.map((entry) => {
                  const active = entry.id === selected.id
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => pick(entry.id)}
                      className={cn(
                        "flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-field px-2.5 py-2 text-start hover:bg-muted",
                        active && "bg-muted font-semibold",
                      )}
                    >
                      <span className="min-w-0 truncate">{entry.name}</span>
                      <span className="flex shrink-0 items-center gap-1.5 text-[13px] text-muted-foreground">
                        <span>{entry.category}</span>
                        {active && <Check aria-hidden="true" className="size-4 text-foreground" />}
                      </span>
                    </button>
                  )
                })
              ) : (
                <p className="px-2 py-4 text-center text-secondary">No animations match.</p>
              )}
            </div>
          </div>
        </PopoverContent>
      </Popover>

      <IconButton
        aria-label={`Next animation: ${next.name}`}
        title={`Next: ${next.name}`}
        onClick={() => onSelect(next.id)}
        className="shrink-0"
      >
        <ChevronRight aria-hidden="true" />
      </IconButton>
    </div>
  )
}
