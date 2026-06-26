import * as React from "react";
import { cn } from "../../lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "glow" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold rounded-lg transition-all duration-300 ease-in-out disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
          {
            "bg-primary text-primary-foreground hover:bg-primary/90":
              variant === "primary",
            "bg-secondary text-secondary-foreground hover:bg-secondary/80":
              variant === "secondary",
            "border border-input bg-background hover:bg-muted hover:text-muted-foreground":
              variant === "outline",
            "bg-primary text-primary-foreground shadow-[0_4px_20px_hsl(86_60%_50%_/_0.35)] hover:shadow-[0_8px_32px_hsl(86_60%_50%_/_0.5)] hover:-translate-y-0.5":
              variant === "glow",
            "hover:bg-muted hover:text-muted-foreground": variant === "ghost",
            "bg-red-500 text-white hover:bg-red-600": variant === "danger",
            "h-9 px-4 text-sm": size === "sm",
            "h-11 px-4 py-2": size === "md",
            "h-11 px-8 text-lg": size === "lg",
            "h-8 w-8 p-0": size === "icon",
          },
          className,
        )}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button };
