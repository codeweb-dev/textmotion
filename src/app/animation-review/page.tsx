import { readFile } from "node:fs/promises"
import { join } from "node:path"
import type { Metadata } from "next"
import { Container, Footer, Header } from "@/components/layout"
import { animationDefinitions } from "@/lib/animation/definitions"
import { Gallery } from "./gallery"

export const metadata: Metadata = {
  title: "Animation Review · Text Motion",
  description: "Review the Text Motion collection and inspect the source of each animation.",
  robots: { index: false, follow: false },
}

const links = [
  { href: "/design-system/", label: "Design system" },
  { href: "/engine-review/", label: "Engine review" },
  { href: "/animation-review/", label: "Animation review", current: true },
]

export default async function AnimationReviewPage() {
  const sources = Object.fromEntries(
    await Promise.all(
      animationDefinitions.map(async ({ id, source }) => [
        id,
        await Promise.all(
          [source.entry, ...(source.styles ? [source.styles] : [])].map(async (path) => ({
            path,
            code: await readFile(join(process.cwd(), path), "utf8"),
          })),
        ),
      ]),
    ),
  )

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-field focus:bg-background focus:p-3"
      >
        Skip to content
      </a>
      <Header items={links} />
      <Container>
        <main id="main-content" tabIndex={-1} className="grid gap-6 py-8 lg:gap-8 lg:py-12">
          <div>
            <h1>Animation review</h1>
            <p className="mt-1 max-w-[65ch] text-secondary">
              Try {animationDefinitions.length} text effects across six categories. Edit the preview
              text to compare how they handle the same phrase.
            </p>
          </div>
          <Gallery sources={sources} />
        </main>
      </Container>
      <Footer items={links} />
    </>
  )
}
