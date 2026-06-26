// client/src/components/ui/search-select.tsx
import * as React from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { cn } from "../../lib/utils";

/* Types */

interface SearchSelectProps {
  options: Array<{ label: string; value: string }>;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  onChange?: (value: string) => void;
  className?: string;
}

/* SearchSelect Component */

export default function SearchSelect({
  options,
  value,
  defaultValue,
  placeholder = "Select option",
  onChange,
  className,
}: SearchSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const ref = React.useRef<HTMLDivElement>(null);

  const selectedValue = value ?? internalValue;
  const selectedOption = options.find(opt => opt.value === selectedValue);

  const filteredOptions = options.filter(opt =>
    opt.label.toLowerCase().includes(search.toLowerCase())
  );

  const setValue = (val: string) => {
    if (value === undefined) {
      setInternalValue(val);
    }
    onChange?.(val);
    setOpen(false);
    setSearch("");
  };

  /* Close on outside click */
  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={ref} className={cn("relative w-full", className)}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          "flex w-full h-11 items-center justify-between rounded-lg border border-input bg-gray-50 px-3 py-2 text-sm",
          "focus:outline-none focus:ring-2 focus:ring-primary",
          "transition-all duration-200"
        )}
      >
        <span className={cn(
          "block truncate",
          !selectedOption && "text-muted-foreground"
        )}>
          {selectedOption?.label || placeholder}
        </span>

        <ChevronDown
          className={cn(
            "h-4 w-4 opacity-70 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>

      {/* Dropdown Content */}
      {open && (
        <div className="absolute z-[100] mt-2 w-full rounded-lg border border-border bg-background shadow-md animate-in fade-in zoom-in-95">
          {/* Search Input */}
          <div className="flex items-center gap-2 border-b border-border px-3 py-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
          </div>

          {/* Options List */}
          <ul className="max-h-60 overflow-auto py-1">
            {filteredOptions.length === 0 && (
              <li className="px-3 py-2 text-sm text-muted-foreground text-center">
                No results found
              </li>
            )}

            {filteredOptions.map((option) => {
              const isSelected = option.value === selectedValue;

              return (
                <li
                  key={option.value}
                  onClick={() => setValue(option.value)}
                  className={cn(
                    "flex cursor-pointer items-center justify-between px-3 py-2 text-sm",
                    "hover:bg-muted transition-colors duration-150",
                    isSelected && "bg-primary/10 text-primary"
                  )}
                >
                  {option.label}
                  {isSelected && <Check className="h-4 w-4" />}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}