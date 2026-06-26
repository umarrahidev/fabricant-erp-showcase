import * as React from "react";
import { cn } from "../../lib/utils";

/* Types */
interface RadioGroupProps {
  value?: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  name?: string;
  orientation?: "horizontal" | "vertical";
}

interface RadioGroupItemProps {
  value: string;
  children?: React.ReactNode;
  className?: string;
  disabled?: boolean;
  id?: string;
}

interface RadioGroupIndicatorProps {
  className?: string;
}

/* Context */
interface RadioGroupContextValue {
  value?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  disabled?: boolean;
}

const RadioGroupContext = React.createContext<RadioGroupContextValue | null>(null);

const useRadioGroup = () => {
  const context = React.useContext(RadioGroupContext);
  if (!context) {
    throw new Error("useRadioGroup must be used within a RadioGroup");
  }
  return context;
};

/* Root */
const RadioGroup: React.FC<RadioGroupProps> = ({
  value,
  onValueChange,
  children,
  className,
  disabled = false,
  name,
  orientation = "vertical",
}) => {
  return (
    <RadioGroupContext.Provider value={{ value, onValueChange, name, disabled }}>
      <div
        role="radiogroup"
        className={cn(
          "flex gap-2",
          orientation === "vertical" ? "flex-col" : "flex-row",
          className
        )}
      >
        {children}
      </div>
    </RadioGroupContext.Provider>
  );
};

/* Item */
const RadioGroupItem: React.FC<RadioGroupItemProps> = ({
  value: itemValue,
  children,
  className,
  disabled = false,
  id,
}) => {
  const { value, onValueChange, disabled: groupDisabled } = useRadioGroup();
  const isDisabled = disabled || groupDisabled;
  const isSelected = value === itemValue;
  const itemId = id || `radio-${itemValue}-${React.useId()}`;

  const handleClick = () => {
    if (!isDisabled && onValueChange) {
      onValueChange(itemValue);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <div
      className={cn(
        "flex items-center gap-2",
        isDisabled && "opacity-50 cursor-not-allowed",
        className
      )}
    >
      <div
        role="radio"
        aria-checked={isSelected}
        aria-disabled={isDisabled}
        aria-labelledby={children ? `${itemId}-label` : undefined}
        tabIndex={isDisabled ? -1 : 0}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className={cn(
          "h-4 w-4 rounded-full border border-gray-300 bg-white",
          "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
          "data-[state=checked]:border-primary data-[state=checked]:bg-primary",
          "data-[disabled]:cursor-not-allowed",
          "cursor-pointer"
        )}
        data-state={isSelected ? "checked" : "unchecked"}
        data-disabled={isDisabled}
      >
        {isSelected && <RadioGroupIndicator />}
      </div>

      {children && (
        <label
          id={`${itemId}-label`}
          htmlFor={itemId}
          className={cn(
            "text-sm font-medium leading-none",
            isDisabled ? "cursor-not-allowed" : "cursor-pointer"
          )}
          onClick={handleClick}
        >
          {children}
        </label>
      )}
    </div>
  );
};

/* Indicator */
const RadioGroupIndicator: React.FC<RadioGroupIndicatorProps> = ({ className }) => {
  return (
    <div
      className={cn(
        "flex h-full w-full items-center justify-center",
        "after:block after:h-1.5 after:w-1.5 after:rounded-full after:bg-white",
        className
      )}
    />
  );
};

export { RadioGroup, RadioGroupItem };