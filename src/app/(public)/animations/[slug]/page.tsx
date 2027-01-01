import { ArrowLeft } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Container, Section } from "@/components/layout"
import { PreviewGrid } from "@/components/site/home-previews"
import { animationDefinitions } from "@/lib/animation/definitions"
import { categoryFragment } from "@/lib/site"
import { PreviewStudio } from "./preview-studio"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return animationDefinitions.map(({ id }) => ({ slug: id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const definition = animationDefinitions.find(({ id }) => id === slug)
  if (!definition) notFound()

  return { title: `${definition.name} · Text Motion`, description: definition.description }
}

export default async function AnimationPage({ params }: Props) {
  const { slug } = await params
  const definition = animationDefinitions.find(({ id }) => id === slug)
  if (!definition) notFound()

  const { id, name, description, category } = definition
  const related = animationDefinitions
    .filter((effect) => effect.category === category && effect.id !== id)
    .slice(0, 2)
  return (
    <Container className="grid max-w-160 gap-6 sm:gap-8 lg:px-6">
      <div>
        <Link
          href="/animations/"
          className="mb-3 inline-flex min-h-9 items-center gap-2 text-secondary hover:underline"
        >
          <ArrowLeft size={16} aria-hidden="true" /> All animations
        </Link>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1>{name}</h1>
          <Link
            href={`/animations/${categoryFragment(category)}`}
            className="inline-flex min-h-9 items-center text-secondary underline decoration-border underline-offset-4 hover:decoration-current"
          >
            {category}
          </Link>
        </div>
        <p className="mt-1 text-secondary">{description}</p>
      </div>

      <PreviewStudio id={id} />

      <Section id="related" title="Related animations">
        <PreviewGrid ids={related.map((effect) => effect.id)} />
      </Section>
    </Container>
  )
}
