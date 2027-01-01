import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { BrandLink, Container } from "@/components/layout"
import { Button } from "@/components/ui/button"
import { PublicSite } from "@/components/site/header"
import { creatorUrl, repositoryUrl } from "@/lib/site"

const links = [
  { href: "/", label: "Home" },
  { href: "/animations/", label: "Animations" },
  { href: "/playground/", label: "Playground" },
  ...(repositoryUrl ? [{ href: repositoryUrl, label: "GitHub" }] : []),
]

const footerLink = "inline-flex min-h-9 items-center text-secondary hover:underline"

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <PublicSite links={links}>
      <main id="main-content" tabIndex={-1} className="grow">
        {children}
      </main>
      <footer className="mt-16 border-t border-border sm:mt-20">
        <Container
          data-site-container=""
          className="grid max-w-160 gap-6 pt-8 pb-10 sm:gap-8 sm:pt-10 sm:pb-14 lg:px-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <BrandLink />
              <p className="mt-1 text-secondary">Words in motion.</p>
            </div>
            <Button asChild variant="outline">
              <Link href="/animations/">
                Explore animations <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-4">
            <div>
              <h2>Text Motion</h2>
              <ul className="mt-1">
                {links.slice(0, 3).map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} className={footerLink}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2>Project</h2>
              <ul className="mt-1">
                {repositoryUrl && (
                  <li>
                    <a href={repositoryUrl} className={footerLink}>
                      GitHub
                    </a>
                  </li>
                )}
                <li>
                  <a href={creatorUrl} className={footerLink}>
                    Made by Allen
                  </a>
                </li>
              </ul>
            </div>
          </nav>
          <p className="border-t border-border pt-5 text-muted-foreground">
            © 2026 Text Motion by Made by Allen
          </p>
        </Container>
      </footer>
    </PublicSite>
  )
}
