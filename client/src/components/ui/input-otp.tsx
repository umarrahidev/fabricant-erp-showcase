import * as React from "react";
import { cn } from "../../lib/utils";

/* Types */
interface InputOTPProps {
  value?: string;
  onChange?: (value: string) => void;
  maxLength?: number;
  disabled?: boolean;
  className?: string;
  inputClassName?: string;
  autoFocus?: boolean;
  onComplete?: (value: string) => void;
  renderSeparator?: ((index: number) => React.ReactNode) | React.ReactNode;
  pattern?: RegExp;
  type?: "text" | "number" | "password";
}

interface InputOTPGroupProps {
  children: React.ReactNode;
  className?: string;
}

interface InputOTPSlotProps {
  index: number;
  className?: string;
  activeClassName?: string;
}

interface InputOTPSeparatorProps {
  className?: string;
}

/* Context */
interface InputOTPContextValue {
  value: string[];
  setValue: (index: number, char: string) => void;
  handleKeyDown: (e: React.KeyboardEvent<HTMLInputElement>, index: number) => void;
  handlePaste: (e: React.ClipboardEvent<HTMLInputElement>) => void;
  inputRefs: React.MutableRefObject<(HTMLInputElement | null)[]>;
  maxLength: number;
  disabled?: boolean;
  pattern?: RegExp;
  type?: "text" | "number" | "password";
  focusedIndex: number | null;
  setFocusedIndex: (index: number | null) => void;
}

const InputOTPContext = React.createContext<InputOTPContextValue | null>(null);

const useInputOTP = () => {
  const context = React.useContext(InputOTPContext);
  if (!context) {
    throw new Error("useInputOTP must be used within an InputOTP");
  }
  return context;
};

/* Root */
const InputOTP: React.FC<InputOTPProps> = ({
  value = "",
  onChange,
  maxLength = 6,
  disabled = false,
  className,
  inputClassName,
  autoFocus = false,
  onComplete,
  renderSeparator,
  pattern = /^[0-9a-zA-Z]$/,
  type = "text",
}) => {
  const [otpValue, setOtpValue] = React.useState<string[]>(
    value.split("").slice(0, maxLength).concat(Array(maxLength).fill("")).slice(0, maxLength)
  );
  const [focusedIndex, setFocusedIndex] = React.useState<number | null>(autoFocus ? 0 : null);
  const inputRefs = React.useRef<(HTMLInputElement | null)[]>([]);

  React.useEffect(() => {
    if (value) {
      const newValue = value.split("").slice(0, maxLength);
      while (newValue.length < maxLength) {
        newValue.push("");
      }
      setOtpValue(newValue);
    }
  }, [value, maxLength]);

  React.useEffect(() => {
    const completeValue = otpValue.join("");
    onChange?.(completeValue);
    
    if (completeValue.length === maxLength && !completeValue.includes("")) {
      onComplete?.(completeValue);
    }
  }, [otpValue, maxLength, onChange, onComplete]);

  React.useEffect(() => {
    if (autoFocus && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [autoFocus]);

  const setValue = (index: number, char: string) => {
    if (disabled) return;
    
    const newValue = [...otpValue];
    newValue[index] = char;
    setOtpValue(newValue);
    
    // Move to next input if current is filled
    if (char && index < maxLength - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (disabled) return;

    // Handle backspace
    if (e.key === "Backspace") {
      e.preventDefault();
      
      if (otpValue[index]) {
        // Clear current
        setValue(index, "");
      } else if (index > 0) {
        // Move to previous and clear it
        const newValue = [...otpValue];
        newValue[index - 1] = "";
        setOtpValue(newValue);
        inputRefs.current[index - 1]?.focus();
      }
    }
    
    // Handle arrow keys
    if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    }
    
    if (e.key === "ArrowRight" && index < maxLength - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
    
    // Handle delete
    if (e.key === "Delete" && index < maxLength - 1) {
      e.preventDefault();
      
      // Shift all values left
      const newValue = [...otpValue];
      for (let i = index; i < maxLength - 1; i++) {
        newValue[i] = newValue[i + 1];
      }
      newValue[maxLength - 1] = "";
      setOtpValue(newValue);
      
      // Keep focus on current index
      inputRefs.current[index]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (disabled) return;

    const pastedText = e.clipboardData.getData("text");
    const pastedChars = pastedText.split("").filter(char => pattern.test(char)).slice(0, maxLength);
    
    if (pastedChars.length === 0) return;

    const newValue = [...otpValue];
    let startIndex = focusedIndex || 0;
    
    pastedChars.forEach((char, i) => {
      if (startIndex + i < maxLength) {
        newValue[startIndex + i] = char;
      }
    });
    
    setOtpValue(newValue);
    
    // Focus the next empty slot or the last filled
    const nextEmptyIndex = newValue.findIndex((val, i) => i >= startIndex && !val);
    if (nextEmptyIndex !== -1) {
      inputRefs.current[nextEmptyIndex]?.focus();
    } else if (startIndex + pastedChars.length < maxLength) {
      inputRefs.current[startIndex + pastedChars.length]?.focus();
    }
  };

  return (
    <InputOTPContext.Provider
      value={{
        value: otpValue,
        setValue,
        handleKeyDown,
        handlePaste,
        inputRefs,
        maxLength,
        disabled,
        pattern,
        type,
        focusedIndex,
        setFocusedIndex,
      }}
    >
      <div className={cn("flex items-center gap-2", className)}>
        {Array.from({ length: maxLength }).map((_, index) => (
          <React.Fragment key={index}>
            <InputOTPSlot 
              index={index}
              className={inputClassName}
            />
            {renderSeparator && index < maxLength - 1 && (
              typeof renderSeparator === "function" 
                ? renderSeparator(index)
                : renderSeparator
            )}
          </React.Fragment>
        ))}
      </div>
    </InputOTPContext.Provider>
  );
};

/* Slot */
const InputOTPSlot: React.FC<InputOTPSlotProps> = ({ 
  index, 
  className,
  activeClassName,
}) => {
  const {
    value,
    setValue,
    handleKeyDown,
    handlePaste,
    inputRefs,
    maxLength,
    disabled,
    pattern,
    type,
    focusedIndex,
    setFocusedIndex,
  } = useInputOTP();

  const isFocused = focusedIndex === index;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newChar = e.target.value.slice(-1); // Take last character
    
    if (newChar === "") return;
    
    // Validate against pattern
    if (pattern && !pattern.test(newChar)) return;
    
    setValue(index, newChar);
  };

  const handleFocus = () => {
    setFocusedIndex(index);
  };

  const handleBlur = () => {
    setFocusedIndex(null);
  };

  return (
    <div className="relative">
      <input
        ref={(el) => {
          inputRefs.current[index] = el;
        }}
        type={type === "password" ? "password" : "text"}
        inputMode={type === "number" ? "numeric" : "text"}
        value={value[index]}
        onChange={handleChange}
        onKeyDown={(e) => handleKeyDown(e, index)}
        onPaste={handlePaste}
        onFocus={handleFocus}
        onBlur={handleBlur}
        disabled={disabled}
        maxLength={1}
        className={cn(
          "flex h-12 w-12 items-center justify-center text-center text-lg",
          "rounded-md border border-gray-300 bg-white",
          "focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          isFocused && cn("ring-2 ring-primary border-transparent", activeClassName),
          className
        )}
        aria-label={`Character ${index + 1} of ${maxLength}`}
      />
      
      {/* Cursor animation for focused input */}
      {isFocused && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="h-5 w-0.5 bg-primary animate-pulse" />
        </div>
      )}
    </div>
  );
};

/* Group */
const InputOTPGroup: React.FC<InputOTPGroupProps> = ({ className, children }) => {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      {children}
    </div>
  );
};

/* Separator */
const InputOTPSeparator: React.FC<InputOTPSeparatorProps> = ({ className }) => {
  return (
    <div className={cn("text-gray-400 font-medium", className)}>
      <span>-</span>
    </div>
  );
};

export {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator,
};