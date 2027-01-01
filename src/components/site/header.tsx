"use client"

import { Menu, Volume2, VolumeX } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, type ReactNode } from "react"
import { BrandLink, Container, Navigation } from "@/components/layout"
import { IconButton } from "@/components/ui/button"
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/overlays"
import { cn } from "@/lib/utils"
import { useInteractionSounds } from "./sound"

export function PublicSite({
  links,
  children,
}: {
  links: { href: string; label: string }[]
  children: ReactNode
}) {
  const path = usePathname()
  const previousPath = useRef(path)
  const { enabled, play, setSound } = useInteractionSounds()
  const items = links.map((item) => ({
    ...item,
    current: item.href === path || (item.href === "/animations/" && path.startsWith(item.href)),
  }))

  useEffect(() => {
    if (previousPath.current === path) return
    previousPath.current = path
    document.getElementById("main-content")?.focus({ preventScroll: true })
  }, [path])

  return (
    <div
      className={cn(
        "flex min-h-dvh flex-col",
        (path === "/animations/" || path === "/animations") &&
          "[&_[data-site-container]]:max-w-240",
        (path === "/playground/" || path === "/playground") &&
          "[&_[data-site-container]]:max-w-[1200px] [&_[data-site-container]]:lg:px-8",
      )}
      onClickCapture={(event) => {
        if (!event.isTrusted || !(event.target instanceof Element)) return
        const control = event.target.closest("a[href], button, summary")
        if (!control || control.matches(":disabled, [data-sound-toggle]")) return
        play(control.getAttribute("data-cue") === "pop" ? "pop" : "click")
      }}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-field focus:bg-background focus:p-3"
      >
        Skip to content
      </a>
      <header>
        <Container
          data-site-container=""
          className="flex max-w-160 items-center justify-between gap-2 pt-6 pb-5 sm:pt-16 sm:pb-10 lg:px-6"
        >
          <BrandLink />
          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden sm:block">
              <Navigation items={items} label="Main navigation" />
            </div>
            <IconButton
              aria-label="Interaction sounds"
              aria-pressed={enabled}
              title={enabled ? "Mute interaction sounds" : "Unmute interaction sounds"}
              data-sound-toggle=""
              onClick={() => setSound(!enabled)}
              className="border-border bg-muted"
            >
              {enabled ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
            </IconButton>
            <div className="sm:hidden">
              <Popover key={path}>
                <PopoverTrigger asChild>
                  <IconButton aria-label="Navigation menu" data-cue="pop" className="border-border">
                    <Menu aria-hidden="true" />
                  </IconButton>
                </PopoverTrigger>
                <PopoverContent align="end" aria-label="Navigation menu" className="w-48 p-1.5">
                  <nav aria-label="Main navigation" className="grid">
                    {items.map(({ href, label, current }) => (
                      <PopoverClose asChild key={href}>
                        <Link
                          href={href}
                          aria-current={current ? "page" : undefined}
                          className="flex min-h-11 items-center rounded-field px-3 text-secondary hover:bg-muted hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:font-semibold aria-[current=page]:text-foreground"
                        >
                          {label}
                        </Link>
                      </PopoverClose>
                    ))}
                  </nav>
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </Container>
      </header>
      {children}
    </div>
  )
}
