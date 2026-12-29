import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border font-medium whitespace-nowrap transition-colors duration-150 select-none active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-60 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary),white_18%)]",
        outline:
          "border-line bg-background/40 hover:border-foreground/60 hover:bg-accent aria-expanded:bg-accent",
        ghost: "border-transparent hover:bg-accent aria-expanded:bg-accent",
      },
      size: {
        default: "h-11 gap-2 px-4 text-[0.9375rem] sm:px-5",
        sm: "h-9 gap-1.5 px-3.5 text-sm",
        icon: "size-11 [&_svg:not([class*='size-'])]:size-5",
        "icon-sm": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
