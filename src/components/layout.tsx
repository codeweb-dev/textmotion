import type { ComponentProps } from "react"
import Image from "next/image"
import Link from "next/link"
import { cn } from "@/lib/utils"

type NavigationItem = { href: string; label: string; current?: boolean }

export function Container({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto w-full max-w-[1200px] px-5 sm:px-6 lg:px-8", className)}
      {...props}
    />
  )
}

export function BrandLink() {
  return (
    <Link href="/" className="inline-flex shrink-0">
      <Image src="/brand/wordmark.svg" alt="textmotion home" width={148} height={26} unoptimized />
    </Link>
  )
}

export function Navigation({
  items,
  label,
  vertical,
}: {
  items: NavigationItem[]
  label: string
  vertical?: boolean
}) {
  return (
    <nav aria-label={label}>
      <ul className={cn("flex flex-wrap gap-1", vertical && "lg:flex-col")}>
        {items.map(({ href, label, current }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={current ? "page" : undefined}
              className="control-motion flex min-h-11 items-center rounded-full px-3 text-secondary hover:bg-muted hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:font-semibold aria-[current=page]:text-foreground"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function Header({ items }: { items: NavigationItem[] }) {
  return (
    <header className="border-b border-border">
      <Container className="flex min-h-16 flex-wrap items-center justify-between gap-2 py-2">
        <BrandLink />
        <Navigation items={items} label="Main navigation" />
      </Container>
    </header>
  )
}

export function Sidebar({ items }: { items: NavigationItem[] }) {
  return (
    <aside
      className="self-start rounded-panel border border-border p-3 lg:sticky lg:top-6"
      aria-label="On this page"
    >
      <p className="specimen-label px-3 pt-1 pb-2 text-muted-foreground">On this page</p>
      <Navigation items={items} label="Design system sections" vertical />
    </aside>
  )
}

export function Section({
  id,
  title,
  className,
  children,
  ...props
}: ComponentProps<"section"> & { id: string; title: string }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={cn("grid gap-5 border-t border-border pt-6", className)}
      {...props}
    >
      <h2 id={`${id}-heading`}>{title}</h2>
      {children}
    </section>
  )
}

export function ResponsiveGrid({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 [&>*]:min-w-0", className)}
      {...props}
    />
  )
}

export function Footer({ items }: { items: NavigationItem[] }) {
  return (
    <footer className="border-t border-border">
      <Container className="flex flex-wrap items-center justify-between gap-5 py-6">
        <div className="grid gap-2">
          <BrandLink />
          <p className="text-secondary">Words in motion.</p>
        </div>
        <Navigation items={items} label="Footer navigation" />
      </Container>
    </footer>
  )
}
