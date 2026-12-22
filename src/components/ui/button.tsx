import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Every control is a fully rounded pill. "primary" is the single pale-green
 * fill, kept for the main action and always with a black label; "chip" is the
 * grey secondary pill.
 */
const buttonVariants = cva(
  "inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-full text-button transition-[background-color,color,box-shadow,transform] duration-150 ease-(--ease-out-soft) disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[18px]",
  {
    variants: {
      variant: {
        primary: "bg-primary text-black hover:bg-primary-hover active:scale-[0.98] disabled:bg-chip disabled:text-ink-quiet",
        chip: "bg-chip text-ink hover:bg-chip-hover active:scale-[0.98] disabled:text-ink-quiet",
        ghost: "text-ink-muted hover:bg-chip hover:text-ink",
        link: "rounded-sm px-0 text-link underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-6",
        sm: "h-9 px-4",
        lg: "h-12 px-7",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
