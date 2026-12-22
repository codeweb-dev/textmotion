import Link from "next/link"

export default function HomePage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1>Text Motion</h1>
      <p className="mt-2">Beautiful, open-source text animations for the web.</p>
      <Link
        href="/design-system/"
        className="mt-4 inline-flex min-h-11 items-center underline underline-offset-4"
      >
        Design system review
      </Link>
    </main>
  )
}
