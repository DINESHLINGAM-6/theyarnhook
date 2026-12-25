import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full font-sans font-semibold tracking-tight transition-all duration-200 ease-smooth active:scale-[0.985] disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none",
  {
    variants: {
      variant: {
        primary: "bg-espresso text-ivory shadow-soft hover:bg-crimson hover:shadow-card",
        accent: "bg-crimson text-white shadow-soft hover:bg-[#7d1b2b]",
        outline: "border border-line bg-paper text-espresso hover:border-espresso hover:bg-oat/60",
        ghost: "bg-transparent text-ink hover:bg-espresso/5",
        light: "border border-line bg-paper text-ink shadow-soft hover:border-espresso/40 hover:bg-ivory",
        dark: "bg-espresso text-ivory shadow-soft hover:bg-crimson",
        plum: "bg-plush-solid text-plush-on shadow-soft hover:bg-[#4a2a5a] hover:shadow-lift",
        desire: "bg-desire-solid text-desire-on shadow-soft hover:bg-[#5f1830]",
        souffle: "bg-souffle-solid text-souffle-on shadow-soft hover:bg-[#7f3c11]",
      },
      size: {
        sm: "h-9 px-4 text-xs",
        md: "h-11 px-5 text-sm",
        lg: "h-12 px-7 text-[0.95rem]",
        icon: "h-11 w-11 p-0",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  ),
);
Button.displayName = "Button";
