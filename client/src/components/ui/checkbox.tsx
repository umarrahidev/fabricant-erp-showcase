import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "../../lib/utils";

/* Types */
interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  indeterminate?: boolean;
  className?: string;
}

const Checkbox: React.FC<CheckboxProps> = ({
  className,
  checked,
  onCheckedChange,
  indeterminate = false,
  disabled,
  ...props
}) => {
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onCheckedChange?.(e.target.checked);
  };

  return (
    <div className="relative inline-flex">
      <input
        type="checkbox"
        ref={inputRef}
        checked={checked}
        onChange={handleChange}
        disabled={disabled}
        className="peer absolute opacity-0 w-full h-full cursor-pointer disabled:cursor-not-allowed"
        {...props}
      />
      <div
        className={cn(
          "h-5 w-5 rounded border border-gray-300 bg-white",
          "flex items-center justify-center",
          "peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary peer-focus:ring-offset-2",
          "peer-disabled:opacity-50 peer-disabled:cursor-not-allowed",
          checked && !indeterminate && "bg-primary border-primary",
          indeterminate && "bg-primary border-primary",
          className
        )}
      >
        {checked && !indeterminate && (
          <Check className="h-3.5 w-3.5 text-white" />
        )}
        {indeterminate && (
          <div className="h-2 w-2 bg-white rounded-sm" />
        )}
      </div>
    </div>
  );
};

export { Checkbox };