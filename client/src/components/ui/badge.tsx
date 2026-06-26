import * as React from "react";
import { cn } from "../../lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "outline" | "success" | "destructive" | "warning" | "ghost";
}

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        {
          "border bg-primary text-primary-foreground hover:bg-primary/80": variant === "default",
          "border bg-secondary text-secondary-foreground hover:bg-secondary/80": variant === "secondary",
          "text-foreground": variant === "outline",
          "border bg-green-100 text-green-600 hover:bg-green-100": variant === "success",
          "border bg-red-100 text-red-600 hover:bg-red-100": variant === "destructive",
          "border bg-yellow-100 text-yellow-600 hover:bg-yellow-100": variant === "warning",
          "border text-gray-600": variant === "ghost",
        },
        className,
      )}
      {...props}
    />
  );
}