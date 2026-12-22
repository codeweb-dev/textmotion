import type { Metadata } from "next"
import Image from "next/image"
import { ArrowDownToLine } from "lucide-react"
import { Container, Footer, Header, ResponsiveGrid, Section, Sidebar } from "@/components/layout"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/specimens"
import { InteractiveSpecimens } from "./specimens"

export const metadata: Metadata = {
  title: "Design System · Text Motion",
  description: "Review the Text Motion brand, design tokens, and interactive components.",
  robots: { index: false, follow: false },
}

const mainLinks = [{ href: "/design-system/", label: "Design system", current: true }]
const sections = [
  { href: "#brand", label: "Brand" },
  { href: "#foundations", label: "Foundations" },
  { href: "#components", label: "Components" },
  { href: "#preview", label: "Preview and code" },
]

const colors = [
  ["Canvas", "#FFFFFF", "bg-background"],
  ["Ink", "#0F0F0F", "bg-foreground"],
  ["Secondary", "#525252", "bg-secondary"],
  ["Muted ink", "#666666", "bg-muted-foreground"],
  ["Muted fill", "#F6F6F6", "bg-muted"],
  ["Divider", "#EAEAEA", "bg-border"],
  ["Control border", "#8A8A8A", "bg-input"],
  ["Focus", "#000000", "bg-ring"],
]

const brandAssets = [
  {
    src: "/brand/wordmark.svg",
    alt: "textmotion wordmark",
    label: "Wordmark SVG",
    width: 164,
    height: 29,
  },
  { src: "/brand/mark.svg", alt: "Text Motion mark", label: "Mark SVG", width: 32, height: 32 },
  { src: "/icon.svg", alt: "Text Motion favicon", label: "Favicon SVG", width: 32, height: 32 },
]

const spacing = [2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96]

export default function DesignSystemPage() {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-field focus:bg-background focus:p-3"
      >
        Skip to content
      </a>
      <Header items={mainLinks} />
      <Container className="grid gap-8 py-8 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-10 lg:py-12">
        <Sidebar items={sections} />
        <main id="main-content" tabIndex={-1} className="grid min-w-0 gap-12">
          <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h1>Design system</h1>
              <Badge>Owner review</Badge>
            </div>
            <p className="mt-1 text-secondary">
              Brand, foundations, and interactive specimens for Text Motion.
            </p>
          </div>

          <Section id="brand" title="Brand">
            <div className="brand-grid relative isolate grid min-h-64 content-between overflow-clip rounded-panel bg-primary p-6 text-primary-foreground sm:min-h-76 sm:p-8">
              <Image
                src="/brand/mark.svg"
                alt=""
                width={300}
                height={300}
                unoptimized
                className="pointer-events-none absolute -right-5 -bottom-12 -z-10 w-54 invert opacity-20 sm:w-80"
              />
              <Image
                src="/brand/wordmark.svg"
                alt="textmotion"
                width={198}
                height={35}
                unoptimized
                className="invert"
              />
              <p className="max-w-[13ch] text-[clamp(2.6rem,6vw,5.25rem)] leading-[0.94] font-semibold tracking-[-0.065em]">
                Words in motion.
              </p>
            </div>
            <ResponsiveGrid className="sm:grid-cols-3 md:grid-cols-3">
              {brandAssets.map(({ src, alt, label, width, height }) => (
                <div
                  key={src}
                  className="grid justify-items-start gap-2 rounded-panel border border-border p-4"
                >
                  <div className="flex h-10 items-center">
                    <Image src={src} alt={alt} width={width} height={height} unoptimized />
                  </div>
                  <Button variant="ghost" className="-ml-2 px-2" asChild>
                    <a href={src} download>
                      <ArrowDownToLine aria-hidden="true" />
                      {label}
                    </a>
                  </Button>
                </div>
              ))}
            </ResponsiveGrid>
          </Section>

          <Section id="foundations" title="Foundations">
            <ResponsiveGrid>
              <div className="grid content-start gap-4 rounded-panel border border-border p-4">
                <h3>Typography</h3>
                <div className="grid gap-3">
                  <div>
                    <p className="font-semibold">Words in motion.</p>
                    <p className="specimen-label text-muted-foreground">
                      Geist · emphasis · 16 / 24 · 600
                    </p>
                  </div>
                  <div>
                    <p>Words in motion.</p>
                    <p className="specimen-label text-muted-foreground">
                      Geist · body · 16 / 24 · 500
                    </p>
                  </div>
                  <div>
                    <code>Words in motion.</code>
                    <p className="specimen-label text-muted-foreground">
                      Geist Mono · code · 13 / 21 · 400
                    </p>
                  </div>
                </div>
              </div>
              <div className="grid content-start gap-4 rounded-panel border border-border p-4">
                <h3>Spacing and corners</h3>
                <ul
                  aria-label="Spacing scale in pixels"
                  className="grid grid-cols-3 gap-2 min-[440px]:grid-cols-4"
                >
                  {spacing.map((space) => (
                    <li key={space} className="grid gap-1">
                      <div
                        aria-hidden="true"
                        className="h-1 max-w-full rounded-full bg-primary"
                        style={{ width: space }}
                      />
                      <span className="specimen-label text-secondary">{space}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-2">
                  <span className="specimen-label rounded-field inline-grid h-11 min-w-12 place-items-center border border-input px-2">
                    12px
                  </span>
                  <span className="specimen-label rounded-panel inline-grid h-11 min-w-12 place-items-center border border-input px-2">
                    18px
                  </span>
                  <span className="specimen-label rounded-full inline-grid h-11 min-w-12 place-items-center border border-input px-2">
                    Full
                  </span>
                </div>
              </div>
            </ResponsiveGrid>
            <div className="grid gap-3">
              <h3>Neutral palette</h3>
              <ul className="grid grid-cols-2 gap-3 min-[480px]:grid-cols-4">
                {colors.map(([label, hex, fill]) => (
                  <li key={label} className="min-w-0">
                    <div
                      aria-hidden="true"
                      className={`h-12 rounded-field border border-border ${fill}`}
                    />
                    <p className="mt-1">{label}</p>
                    <p className="specimen-label text-muted-foreground">{hex}</p>
                  </li>
                ))}
              </ul>
            </div>
          </Section>

          <InteractiveSpecimens />
        </main>
      </Container>
      <Footer items={mainLinks} />
    </>
  )
}
