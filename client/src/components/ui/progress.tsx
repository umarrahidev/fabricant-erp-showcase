import * as React from "react";
import { cn } from "../../lib/utils";

/* Types */
interface ProgressProps {
  value?: number;
  max?: number;
  className?: string;
  indicatorClassName?: string;
  showValue?: boolean;
  valuePosition?: "inside" | "outside" | "none";
  size?: "sm" | "md" | "lg";
  variant?: "default" | "success" | "warning" | "danger" | "info";
  animated?: boolean;
  indeterminate?: boolean;
}

interface ProgressIndicatorProps {
  value: number;
  max: number;
  className?: string;
  variant: NonNullable<ProgressProps["variant"]>;
  animated?: boolean;
  indeterminate?: boolean;
}

const sizeStyles = {
  sm: "h-1",
  md: "h-2",
  lg: "h-4",
};

const variantStyles = {
  default: "bg-primary",
  success: "bg-green-500",
  warning: "bg-yellow-500",
  danger: "bg-red-500",
  info: "bg-blue-500",
};

const valueSizes = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-base",
};

/* Root */
const Progress: React.FC<ProgressProps> = ({
  value = 0,
  max = 100,
  className,
  indicatorClassName,
  showValue = false,
  valuePosition = "none",
  size = "md",
  variant = "default",
  animated = true,
  indeterminate = false,
}) => {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className="w-full">
      {showValue && valuePosition === "outside" && (
        <div className="flex justify-between mb-1">
          <span className={cn("text-gray-600", valueSizes[size])}>Progress</span>
          <span className={cn("font-medium text-gray-900", valueSizes[size])}>
            {Math.round(percentage)}%
          </span>
        </div>
      )}

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : value}
        aria-valuetext={indeterminate ? "Loading..." : `${percentage}%`}
        className={cn(
          "relative w-full overflow-hidden rounded-full bg-gray-200",
          sizeStyles[size],
          className
        )}
      >
        <ProgressIndicator
          value={value}
          max={max}
          className={indicatorClassName}
          variant={variant}
          animated={animated}
          indeterminate={indeterminate}
        />
      </div>

      {showValue && valuePosition === "inside" && size !== "sm" && (
        <div className="relative -top-5 text-center">
          <span className={cn("text-white font-medium", valueSizes[size])}>
            {Math.round(percentage)}%
          </span>
        </div>
      )}
    </div>
  );
};

/* Indicator */
const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  value,
  max,
  className,
  variant,
  animated,
  indeterminate,
}) => {
  const percentage = (value / max) * 100;

  return (
    <div
      className={cn(
        "h-full w-full flex-1 transition-all",
        variantStyles[variant],
        animated && !indeterminate && "transition-all duration-300 ease-in-out",
        indeterminate && "absolute inset-0 progress-indeterminate",
        className
      )}
      style={{
        width: indeterminate ? "100%" : `${percentage}%`,
      }}
    >
      {indeterminate && (
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-progress" />
      )}
    </div>
  );
};

// Add CSS for indeterminate animation
const style = document.createElement('style');
style.textContent = `
  @keyframes progress-indeterminate {
    0% {
      transform: translateX(-100%);
    }
    100% {
      transform: translateX(100%);
    }
  }
  
  .progress-indeterminate {
    animation: progress-indeterminate 1.5s ease-in-out infinite;
  }
`;
document.head.appendChild(style);

export { Progress };