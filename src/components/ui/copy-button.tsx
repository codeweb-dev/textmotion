"use client"

import { useRef, useState } from "react"
import { Check, Copy } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "./button"

export function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied",
  variant = "outline",
  className,
}: {
  text: string | undefined
  label?: string
  copiedLabel?: string
  variant?: "outline" | "default" | "ghost"
  className?: string
}) {
  const [result, setResult] = useState<{ text: string; message: string }>()
  const latestRequest = useRef(0)
  const status = result?.text === text ? (result?.message ?? "") : ""
  const copied = status === "Copied to clipboard."

  async function copy() {
    if (text === undefined) return
    const request = ++latestRequest.current
    setResult(undefined)
    try {
      await navigator.clipboard.writeText(text)
      if (request === latestRequest.current) setResult({ text, message: "Copied to clipboard." })
    } catch {
      if (request === latestRequest.current)
        setResult({ text, message: "Select the code to copy it manually." })
    }
  }

  return (
    <>
      <Button
        disabled={text === undefined}
        variant={variant}
        onClick={copy}
        className={cn(className)}
      >
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        {copied ? copiedLabel : label}
      </Button>
      <span role="status" className={copied || !status ? "sr-only" : "text-secondary"}>
        {status}
      </span>
    </>
  )
}
