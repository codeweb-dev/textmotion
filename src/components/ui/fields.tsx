import type { ComponentProps } from "react"
import { Search } from "lucide-react"
import { cn } from "@/lib/utils"

export const fieldClass =
  "min-h-11 w-full min-w-0 rounded-field border border-input bg-background px-3 text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 aria-invalid:border-foreground aria-invalid:border-2"

export function Label({ className, ...props }: ComponentProps<"label">) {
  return <label data-slot="label" className={cn("block", className)} {...props} />
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input data-slot="input" className={cn(fieldClass, className)} {...props} />
}

export function SearchField({ className, ...props }: Omit<ComponentProps<"input">, "type">) {
  return (
    <div className="relative" data-slot="search">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-3.5 left-3 size-4 text-muted-foreground"
      />
      <Input {...props} type="search" className={cn("pl-9", className)} />
    </div>
  )
}
