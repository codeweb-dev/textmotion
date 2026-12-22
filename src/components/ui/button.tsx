import type { ComponentProps } from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "control-motion inline-flex min-h-11 max-w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border px-4 text-center text-base leading-6 font-medium disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "border-primary bg-primary text-primary-foreground hover:bg-neutral-800",
        outline: "border-input bg-background hover:bg-muted",
        ghost: "border-transparent text-secondary hover:bg-muted hover:text-foreground",
      },
    },
    defaultVariants: { variant: "default" },
  },
)

type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }

export function Button({ asChild, className, variant, type = "button", ...props }: ButtonProps) {
  const Component = asChild ? Slot.Root : "button"

  return (
    <Component
      data-slot="button"
      type={asChild ? undefined : type}
      className={cn(buttonVariants({ variant }), className)}
      {...props}
    />
  )
}

export function IconButton({
  className,
  variant = "outline",
  ...props
}: Omit<ButtonProps, "asChild"> & { "aria-label": string }) {
  return <Button variant={variant} className={cn("size-11 p-0", className)} {...props} />
}
