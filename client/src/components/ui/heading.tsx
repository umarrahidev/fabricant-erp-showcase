import React from "react";
import { cn } from "../../lib/utils";

interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  level?: 1 | 2 | 3 | 4 | 5 | 6;
}

export const Heading: React.FC<HeadingProps> = ({
  className,
  level = 2,
  children,
  ...props
}) => {
  const Component = `h${level}` as any;

  return (
    <Component
      className={cn(
        "font-bold tracking-tight text-foreground",
        {
          "text-4xl md:text-5xl lg:text-6xl": level === 1,
          "text-xl md:text-2xl": level === 2,
          "text-lg md:text-xl": level === 3,
          "text-md md:text-lg": level === 4,
        },
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  );
};
