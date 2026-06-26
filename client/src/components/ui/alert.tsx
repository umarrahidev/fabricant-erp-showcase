import * as React from "react";
import { AlertCircle, CheckCircle, Info, XCircle } from "lucide-react";
import { cn } from "../../lib/utils";

/* Types */
interface AlertProps {
  variant?: "default" | "destructive" | "success" | "warning";
  children: React.ReactNode;
  className?: string;
}

interface AlertTitleProps {
  children: React.ReactNode;
  className?: string;
}

interface AlertDescriptionProps {
  children: React.ReactNode;
  className?: string;
}

/* Icons mapping */
const variantIcons = {
  default: Info,
  destructive: XCircle,
  success: CheckCircle,
  warning: AlertCircle,
};

const variantStyles = {
  default: "bg-blue-50 text-blue-800 border-blue-200",
  destructive: "bg-red-50 text-red-800 border-red-200",
  success: "bg-green-50 text-green-800 border-green-200",
  warning: "bg-yellow-50 text-yellow-800 border-yellow-200",
};

/* Root */
const Alert: React.FC<AlertProps> = ({ variant = "default", children, className }) => {
  const Icon = variantIcons[variant];
  
  return (
    <div
      className={cn(
        "relative w-full rounded-lg border p-4 flex gap-3",
        variantStyles[variant],
        className
      )}
    >
      <Icon className="h-5 w-5 shrink-0" />
      <div className="flex-1">{children}</div>
    </div>
  );
};

/* Title */
const AlertTitle: React.FC<AlertTitleProps> = ({ className, children }) => {
  return (
    <h5 className={cn("font-medium leading-none tracking-tight mb-1", className)}>
      {children}
    </h5>
  );
};

/* Description */
const AlertDescription: React.FC<AlertDescriptionProps> = ({ className, children }) => {
  return (
    <div className={cn("text-sm [&_p]:leading-relaxed", className)}>
      {children}
    </div>
  );
};

export { Alert, AlertTitle, AlertDescription };