import { readFile } from "node:fs/promises"
import { basename, join } from "node:path"
import { ArrowLeft } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Container, Section } from "@/components/layout"
import { PreviewGrid } from "@/components/site/home-previews"
import { CodeBlock } from "@/components/ui/specimens"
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

  const { id, name, description, category, previewText, source } = definition
  const related = animationDefinitions
    .filter((effect) => effect.category === category && effect.id !== id)
    .slice(0, 2)
  const sources = await Promise.all(
    ["src/lib/animation/player.tsx", source.entry, ...(source.styles ? [source.styles] : [])].map(
      async (path) => ({ path, code: await readFile(join(process.cwd(), path), "utf8") }),
    ),
  )
  const example = `"use client"

import { animationRegistry } from "@/lib/animation/registry"

const { Component: TextEffect } =
  animationRegistry.find(({ id }) => id === ${JSON.stringify(id)})!

export default function Example() {
  return (
    <TextEffect
      text={${JSON.stringify(previewText)}}
      config={{ trigger: "visible", loop: false }}
      suspendWhenHidden
    />
  )
}`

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

      <Section id="usage" title="Example usage" className="min-w-0 gap-3">
        <p className="text-secondary">Use this example in the Text Motion project.</p>
        <CodeBlock label="Example.tsx" code={example} />
      </Section>

      <Section id="source" title="Component source" className="min-w-0 gap-3">
        {sources.map(({ path, code }) => (
          <details key={path} className="min-w-0 rounded-field border border-border px-3 open:pb-3">
            <summary className="min-h-11 cursor-pointer py-2.5">{basename(path)}</summary>
            <CodeBlock label={basename(path)} code={code} />
          </details>
        ))}
      </Section>

      <Section id="related" title="Related animations">
        <PreviewGrid ids={related.map((effect) => effect.id)} />
      </Section>
    </Container>
  )
}
