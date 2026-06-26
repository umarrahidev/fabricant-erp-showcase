import * as React from "react";
import { cn } from "../../lib/utils";

/* Types */
interface AspectRatioProps {
  ratio?: number;
  children: React.ReactNode;
  className?: string;
}

const AspectRatio: React.FC<AspectRatioProps> = ({ 
  ratio = 16 / 9, 
  children, 
  className 
}) => {
  return (
    <div className={cn("relative w-full", className)} style={{ paddingBottom: `${100 / ratio}%` }}>
      <div className="absolute inset-0">
        {children}
      </div>
    </div>
  );
};

export { AspectRatio };