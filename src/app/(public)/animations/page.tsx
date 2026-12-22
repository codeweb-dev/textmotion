import type { Metadata } from "next"
import { Container } from "@/components/layout"
import { Gallery } from "./gallery"

export const metadata: Metadata = {
  title: "Animations · Text Motion",
  description: "Browse and preview the Text Motion animation collection.",
}

export default function AnimationsPage() {
  return (
    <Container className="grid max-w-240 gap-5 sm:gap-6 lg:px-6">
      <div>
        <h1>Animations</h1>
        <p className="mt-1 text-secondary">Find a text effect and play it right here.</p>
      </div>
      <Gallery />
    </Container>
  )
}
