"use client"

import { useRef, useState } from "react"
import { Check, Copy } from "lucide-react"
import { Button } from "./button"

export function CopyButton({ text }: { text: string }) {
  const [status, setStatus] = useState("")
  const latestRequest = useRef(0)
  const copied = status === "Copied to clipboard."

  async function copy() {
    const request = ++latestRequest.current
    setStatus("")
    try {
      await navigator.clipboard.writeText(text)
      if (request === latestRequest.current) setStatus("Copied to clipboard.")
    } catch {
      if (request === latestRequest.current) setStatus("Select the code to copy it manually.")
    }
  }

  return (
    <>
      <Button variant="outline" onClick={copy}>
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        {copied ? "Copied" : "Copy"}
      </Button>
      <span role="status" className={copied ? "sr-only" : "text-secondary"}>
        {status}
      </span>
    </>
  )
}
