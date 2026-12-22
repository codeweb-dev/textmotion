"use client"

import { useState, useSyncExternalStore } from "react"
import { Preview } from "@/components/site/preview"
import { Label, SearchField } from "@/components/ui/fields"
import { Toggle } from "@/components/ui/selection"
import { animationRegistry } from "@/lib/animation/registry"
import { animationCategories, categoryFragment } from "@/lib/site"

function subscribeToHash(callback: () => void) {
  window.addEventListener("hashchange", callback)
  return () => window.removeEventListener("hashchange", callback)
}

export function Gallery() {
  const [query, setQuery] = useState("")
  const hash = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash,
    () => "",
  )
  const category = animationCategories.find((item) => categoryFragment(item) === hash) ?? "All"
  const search = query.trim().toLowerCase()
  const results = animationRegistry.filter(
    ({ name, category: group, description }) =>
      (category === "All" || group === category) &&
      `${name} ${group} ${description}`.toLowerCase().includes(search),
  )

  return (
    <div className="grid min-w-0 gap-4">
      <div role="search" className="w-full sm:max-w-80">
        <Label htmlFor="library-search" className="sr-only">
          Search animations
        </Label>
        <SearchField
          id="library-search"
          name="search"
          placeholder="Search animations"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <div
        role="group"
        aria-label="Animation categories"
        className="-mx-1 flex min-w-0 gap-2 overflow-x-auto p-1 whitespace-nowrap"
      >
        {(["All", ...animationCategories] as const).map((option) => (
          <Toggle
            key={option}
            className="shrink-0"
            pressed={option === category}
            onPressedChange={() => {
              window.location.hash = option === "All" ? "#all" : categoryFragment(option)
            }}
          >
            {option}
          </Toggle>
        ))}
      </div>
      <p role="status" className="text-muted-foreground">
        {results.length} {results.length === 1 ? "animation" : "animations"}
      </p>
      <section aria-labelledby="results-heading">
        <h2 id="results-heading" className="sr-only">
          Animation results
        </h2>
        {results.length ? (
          <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((effect) => (
              <Preview key={effect.id} effect={effect} card autoPlay />
            ))}
          </div>
        ) : (
          <p className="text-secondary">No animations match your search.</p>
        )}
      </section>
    </div>
  )
}
