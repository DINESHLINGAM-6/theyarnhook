import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full font-pop font-bold tracking-tight transition-all duration-200 ease-smooth active:translate-y-px disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none",
  {
    variants: {
      variant: {
        primary: "border-2 border-espresso bg-[#F2C879] text-espresso shadow-[3px_3px_0px_#1E1712] hover:bg-ball-coral hover:text-white",
        accent: "border-2 border-espresso bg-ball-coral text-white shadow-[3px_3px_0px_#1E1712] hover:bg-crimson",
        outline: "border-2 border-espresso bg-paper text-espresso hover:bg-espresso hover:text-ivory",
        ghost: "bg-transparent text-ink hover:bg-espresso/5",
        light: "border-2 border-espresso bg-paper text-ink shadow-[2px_2px_0px_#1E1712] hover:bg-[#F2C879]",
        dark: "border-2 border-espresso bg-espresso text-ivory shadow-[3px_3px_0px_#D96977] hover:bg-crimson",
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
