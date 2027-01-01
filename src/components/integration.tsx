"use client"

import { useEffect, useState } from "react"
import { CopyButton } from "@/components/ui/copy-button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/selection"
import { CodeBlock } from "@/components/ui/specimens"
import type { AnimationConfig } from "@/lib/animation/config"
import type { AnimationEffect } from "@/lib/animation/types"
import {
  generateAgentPrompt,
  generateConfigJson,
  generateReactExample,
  generateVanillaExample,
  localInstallCommands,
  type StandaloneSource,
} from "@/lib/integration"
import type { CanvasConfig } from "@/lib/playground"

export function Integration({
  effect,
  text,
  config,
  canvas,
}: {
  effect: AnimationEffect
  text: string
  config: AnimationConfig
  canvas?: CanvasConfig
}) {
  const [loaded, setLoaded] = useState<{ id: string; source?: StandaloneSource }>()
  const [markdown, setMarkdown] = useState(false)
  const id = effect.id
  const path = `/integrations/${id}`
  const source = loaded?.id === id ? loaded.source : undefined
  const usage = generateReactExample(effect, text, config, canvas)
  const configuration = generateConfigJson(effect, text, config, canvas)
  const prompt = source && generateAgentPrompt(effect, text, config, source, canvas)
  const heading = canvas ? "Generated code" : "Integration"

  useEffect(() => {
    const request = new AbortController()
    fetch(`/integrations/${id}/react.json`, { signal: request.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Source request failed (${response.status}).`)
        return response.json() as Promise<StandaloneSource>
      })
      .then((source) => setLoaded({ id, source }))
      .catch(() => {
        if (!request.signal.aborted) setLoaded({ id })
      })
    return () => request.abort()
  }, [id])

  return (
    <section
      id="code"
      aria-labelledby="code-heading"
      className="grid min-w-0 gap-4 border-t border-border pt-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="code-heading">{heading}</h2>
        <div className="flex flex-wrap items-center gap-2">
          <CopyButton
            key={id + "-component"}
            text={source?.component}
            label="Copy component"
            copiedLabel="Copied component"
          />
          <CopyButton
            key={id + "-usage"}
            text={usage}
            label="Copy usage"
            copiedLabel="Copied usage"
          />
          <CopyButton
            key={id + "-config"}
            text={configuration}
            label="Copy configuration"
            copiedLabel="Copied config"
          />
          <CopyButton
            key={id + "-agent"}
            text={prompt}
            label="Copy for agent"
            copiedLabel="Copied prompt"
            variant="default"
          />
        </div>
      </div>

      <p className="text-secondary">
        Copy the component and stylesheet into a React 19 project. TypeScript also uses the
        declaration file.
      </p>
      {loaded?.id === id && !source && (
        <p role="status" className="text-secondary">
          Source could not be loaded. Use the file links in Component source.
        </p>
      )}
      <Tabs defaultValue="react" className="grid min-w-0 gap-4">
        <TabsList
          aria-label="Code output format"
          className="flex w-full max-w-full min-w-0 flex-nowrap overflow-x-auto whitespace-nowrap sm:w-fit"
        >
          <TabsTrigger value="react" className="shrink-0 px-3 sm:px-4">
            React / TypeScript
          </TabsTrigger>
          <TabsTrigger value="source" className="shrink-0 px-3 sm:px-4">
            Component source
          </TabsTrigger>
          <TabsTrigger value="config" className="shrink-0 px-3 sm:px-4">
            Configuration
          </TabsTrigger>
        </TabsList>
        <TabsContent value="react">
          <CodeBlock label="Example.tsx" code={usage} />
        </TabsContent>
        <TabsContent value="source" className="grid min-w-0 gap-3">
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {[`${id}.mjs`, `${id}.d.mts`, `${id}.css`, `${id}.d.css.ts`, "LICENSE.txt"].map(
              (file) => (
                <a
                  key={file}
                  href={`${path}/${file}`}
                  download
                  className="text-secondary underline underline-offset-4"
                >
                  {file}
                </a>
              ),
            )}
          </div>
          {source &&
            [
              [`${id}.mjs`, source.component],
              [`${id}.css`, source.css],
              [`${id}.d.mts`, source.types],
            ].map(([label, code]) => (
              <details
                key={label}
                className="min-w-0 rounded-field border border-border px-3 open:pb-3"
              >
                <summary className="min-h-11 cursor-pointer py-2.5">{label}</summary>
                <CodeBlock label={label!} code={code!} />
              </details>
            ))}
        </TabsContent>
        <TabsContent value="config">
          <CodeBlock label={`${id}.config.json`} code={configuration} />
        </TabsContent>
      </Tabs>

      <details
        className="min-w-0 rounded-field border border-border px-3 open:pb-3"
        onToggle={(event) => setMarkdown(event.currentTarget.open)}
      >
        <summary className="min-h-11 cursor-pointer py-2.5">View as Markdown</summary>
        {markdown &&
          (prompt ? (
            <CodeBlock label={`${id}.md`} code={prompt} />
          ) : (
            <p role="status" className="text-secondary">
              Component source is required for the Markdown preview.
            </p>
          ))}
      </details>

      <details className="min-w-0 rounded-field border border-border px-3 open:pb-3">
        <summary className="min-h-11 cursor-pointer py-2.5">Plain JavaScript and CSS</summary>
        <div className="grid min-w-0 gap-3">
          <p className="text-secondary">
            Save{" "}
            <a href={`${path}/${id}.vanilla.mjs`} download className="underline underline-offset-4">
              {id}.vanilla.mjs
            </a>{" "}
            and{" "}
            <a href={`${path}/${id}.css`} download className="underline underline-offset-4">
              {id}.css
            </a>{" "}
            next to your HTML. Serve the files over HTTP.
          </p>
          <CodeBlock label="index.html" code={generateVanillaExample(effect, text, config)} />
        </div>
      </details>

      <details className="min-w-0 rounded-field border border-border px-3 open:pb-3">
        <summary className="min-h-11 cursor-pointer py-2.5">Local package preview</summary>
        <div className="grid min-w-0 gap-3">
          <p className="text-secondary">
            The npm packages are unpublished. Build and pack them from the Text Motion checkout,
            then place the two archives in your consumer project. Public installation instructions
            follow publication.
          </p>
          <CodeBlock
            label="Pack from the Text Motion checkout"
            code={
              "pnpm build:packages\npnpm --filter @textmotion/core pack\npnpm --filter @textmotion/react pack"
            }
          />
          <CodeBlock
            label="Install local archives (choose one)"
            code={localInstallCommands.join("\n")}
          />
          <CodeBlock
            label="Example with local packages"
            code={generateReactExample(effect, text, config, canvas, true)}
          />
        </div>
      </details>
    </section>
  )
}
