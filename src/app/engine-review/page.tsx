import type { Metadata } from "next"
import { Container, Footer, Header } from "@/components/layout"
import { EngineSpecimens } from "./specimens"

export const metadata: Metadata = {
  title: "Engine Review · Text Motion",
  description: "Review the Text Motion animation engine and its six reference effects.",
  robots: { index: false, follow: false },
}

const reviewLinks = [
  { href: "/design-system/", label: "Design system" },
  { href: "/engine-review/", label: "Engine review", current: true },
]

export default function EngineReviewPage() {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-field focus:bg-background focus:p-3"
      >
        Skip to content
      </a>
      <Header items={reviewLinks} />
      <Container>
        <main id="main-content" tabIndex={-1} className="grid gap-6 py-8 lg:gap-8 lg:py-12">
          <div>
            <h1>Animation engine review</h1>
            <p className="mt-1 max-w-[65ch] text-secondary">
              Play the six reference effects together, or open an effect’s settings to edit its text
              and timing.
            </p>
          </div>
          <EngineSpecimens />
        </main>
      </Container>
      <Footer items={reviewLinks} />
    </>
  )
}
