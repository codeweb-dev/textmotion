import type { Metadata } from "next"
import { Container } from "@/components/layout"
import { PlaygroundWorkspace } from "@/components/playground/playground-workspace"

export const metadata: Metadata = {
  title: "Playground · Text Motion",
  description: "Customize text animations, preview live settings, and copy ready React code.",
}

export default function PlaygroundPage() {
  return (
    <Container className="max-w-[1200px] lg:px-8">
      <PlaygroundWorkspace />
    </Container>
  )
}
