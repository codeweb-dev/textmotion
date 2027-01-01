import { TextMotion } from "@textmotion/react/effects/soft-reveal"
import App from "../App"

export const dynamic = "force-dynamic"

export default function Page() {
  return (
    <>
      <TextMotion text="Rendered from a Server Component" forceReducedMotion />
      <App />
    </>
  )
}
