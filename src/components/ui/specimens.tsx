import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"
import { CopyButton } from "./copy-button"

export function Badge({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="badge"
      className={cn(
        "inline-flex items-center rounded-full border border-border bg-muted px-2.5 py-0.5 font-mono text-[13px] leading-[21px] font-normal",
        className,
      )}
      {...props}
    />
  )
}

export function CodeBlock({ code, label }: { code: string; label: string }) {
  return (
    <div data-slot="code-block" className="overflow-hidden rounded-panel border border-border">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-2">
        <span className="specimen-label text-secondary">{label}</span>
        <CopyButton key={code} text={code} />
      </div>
      <pre
        tabIndex={0}
        aria-label={label}
        className="overflow-x-auto bg-muted p-4 focus-visible:-outline-offset-4"
      >
        <code>{code}</code>
      </pre>
    </div>
  )
}

export function AnimationPreview({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="animation-preview"
      className={cn(
        "grid min-h-44 min-w-0 place-items-center rounded-panel border border-border bg-muted p-6 text-center whitespace-pre-wrap wrap-anywhere",
        className,
      )}
      {...props}
    />
  )
}

export function ControlGroup({
  legend,
  className,
  children,
  ...props
}: ComponentProps<"fieldset"> & { legend: string }) {
  return (
    <fieldset
      data-slot="control-group"
      className={cn(
        "grid min-w-0 content-start gap-4 rounded-panel border border-border p-4",
        className,
      )}
      {...props}
    >
      <legend className="px-2">{legend}</legend>
      {children}
    </fieldset>
  )
}
