import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Container, Section } from "@/components/layout"
import { HeroStudio, PreviewGrid } from "@/components/site/home-previews"
import { Button } from "@/components/ui/button"
import { animationDefinitions } from "@/lib/animation/definitions"
import { animationCategories, categoryFragment, repositoryUrl } from "@/lib/site"

export default function HomePage() {
  return (
    <Container className="grid max-w-160 gap-10 sm:gap-12 lg:px-6">
      <section aria-labelledby="home-heading" className="grid gap-5 sm:gap-6">
        <div>
          <h1 id="home-heading">Words in motion.</h1>
          <p className="mt-1 text-secondary">Beautiful, open-source text animations for the web.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link href="/animations/">
              Explore animations <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
          {repositoryUrl && (
            <Button asChild variant="outline">
              <a href={repositoryUrl}>GitHub</a>
            </Button>
          )}
        </div>
        <HeroStudio />
      </section>

      <Section id="featured" title="Featured animations">
        <PreviewGrid ids={["mask-reveal", "character-scramble", "elastic-reveal", "shimmer"]} />
        <Link
          href="/animations/"
          className="inline-flex min-h-11 w-fit items-center gap-2 text-secondary hover:underline"
        >
          View all {animationDefinitions.length} animations{" "}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </Section>

      <Section id="categories" title="Browse by category">
        <ul className="grid gap-2 min-[360px]:grid-cols-2 sm:grid-cols-3">
          {animationCategories.map((category) => (
            <li key={category}>
              <Link
                href={`/animations/${categoryFragment(category)}`}
                prefetch={false}
                className="control-motion flex min-h-12 items-center justify-between gap-2 rounded-field border border-border px-3 py-2 hover:bg-muted"
              >
                {category}
                <span className="specimen-label text-muted-foreground">
                  {animationDefinitions.filter((effect) => effect.category === category).length}
                  <span className="sr-only"> animations</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="features" title="Built for the web">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-panel bg-muted p-4">
            <h3>Try your own text</h3>
            <p className="mt-1 text-secondary">
              Edit the sample and tune the timing before you choose an effect.
            </p>
          </div>
          <div className="rounded-panel bg-muted p-4">
            <h3>Motion-aware by default</h3>
            <p className="mt-1 text-secondary">
              Previews pause off-screen and respect your reduced-motion preference.
            </p>
          </div>
        </div>
      </Section>

      <Section id="open-source" title="Free and open source.">
        <div className="rounded-panel border border-border p-4 sm:p-5">
          <p className="text-secondary">
            Explore the implementation or copy a React example from any animation page.
          </p>
          {repositoryUrl && (
            <Button asChild variant="outline" className="mt-3">
              <a href={repositoryUrl}>View on GitHub</a>
            </Button>
          )}
        </div>
      </Section>
    </Container>
  )
}
