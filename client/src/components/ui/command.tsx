import * as React from "react";
import { Search } from "lucide-react";
import { cn } from "../../lib/utils";

/* Types */
interface CommandProps {
  children: React.ReactNode;
  className?: string;
  filter?: (value: string, search: string) => number;
  label?: string;
  shouldFilter?: boolean;
}

interface CommandInputProps {
  placeholder?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
}

interface CommandListProps {
  children: React.ReactNode;
  className?: string;
}

interface CommandEmptyProps {
  children: React.ReactNode;
  className?: string;
}

interface CommandGroupProps {
  children: React.ReactNode;
  heading?: string;
  className?: string;
}

interface CommandItemProps {
  children: React.ReactNode;
  value?: string;
  onSelect?: () => void;
  disabled?: boolean;
  className?: string;
  keywords?: string[];
}

interface CommandSeparatorProps {
  className?: string;
}

/* Context */
interface CommandContextValue {
  search: string;
  setSearch: (value: string) => void;
  filter?: (value: string, search: string) => number;
  shouldFilter?: boolean;
}

const CommandContext = React.createContext<CommandContextValue | null>(null);

const useCommand = () => {
  const context = React.useContext(CommandContext);
  if (!context) {
    throw new Error("useCommand must be used within a Command");
  }
  return context;
};

/* Root */
const Command: React.FC<CommandProps> = ({
  children,
  className,
  filter,
  label = "Command Menu",
  shouldFilter = true,
}) => {
  const [search, setSearch] = React.useState("");

  return (
    <CommandContext.Provider
      value={{ search, setSearch, filter, shouldFilter }}
    >
      <div
        className={cn(
          "flex h-full w-full flex-col overflow-hidden rounded-md bg-white text-gray-900",
          className,
        )}
        aria-label={label}
      >
        {children}
      </div>
    </CommandContext.Provider>
  );
};

/* Input */
const CommandInput = React.forwardRef<HTMLInputElement, CommandInputProps>(
  (
    {
      className,
      placeholder = "Type a command or search...",
      value,
      onValueChange,
    },
    ref,
  ) => {
    const { setSearch } = useCommand();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;
      setSearch(newValue);
      onValueChange?.(newValue);
    };

    return (
      <div
        className="flex items-center border-b border-gray-200 px-3"
        cmdk-input-wrapper=""
      >
        <Search className="mr-2 h-4 w-4 shrink-0 text-gray-400" />
        <input
          ref={ref}
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          className={cn(
            "flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-none",
            "placeholder:text-gray-400",
            "disabled:cursor-not-allowed disabled:opacity-50",
            className,
          )}
        />
      </div>
    );
  },
);
CommandInput.displayName = "CommandInput";

/* List */
const CommandList: React.FC<CommandListProps> = ({ className, children }) => {
  return (
    <div
      className={cn(
        "max-h-[300px] overflow-y-auto overflow-x-hidden",
        className,
      )}
    >
      {children}
    </div>
  );
};

/* Empty */
const CommandEmpty: React.FC<CommandEmptyProps> = ({ className, children }) => {
  const { search, shouldFilter } = useCommand();

  if (!shouldFilter || search.length === 0) return null;

  return (
    <div className={cn("py-6 text-center text-sm text-gray-500", className)}>
      {children || "No results found."}
    </div>
  );
};

/* Group */
const CommandGroup: React.FC<CommandGroupProps> = ({
  children,
  heading,
  className,
}) => {
  return (
    <div
      className={cn(
        "overflow-hidden p-1 text-gray-700",
        "[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-gray-500",
        className,
      )}
    >
      {heading && <div cmdk-group-heading="">{heading}</div>}
      {children}
    </div>
  );
};

/* Item */
const CommandItem: React.FC<CommandItemProps> = ({
  children,
  value,
  onSelect,
  disabled = false,
  className,
  keywords = [],
}) => {
  const { search, filter, shouldFilter } = useCommand();
  const [isSelected] = React.useState(false);
  const itemRef = React.useRef<HTMLDivElement>(null);

  const matchesSearch = React.useMemo(() => {
    if (!shouldFilter || !search) return true;

    const searchLower = search.toLowerCase();
    const valueLower = value?.toLowerCase() || "";

    if (filter) {
      return filter(valueLower, searchLower) > 0;
    }

    // Default filtering
    const matchesValue = valueLower.includes(searchLower);
    const matchesKeywords = keywords.some((keyword) =>
      keyword.toLowerCase().includes(searchLower),
    );

    return matchesValue || matchesKeywords;
  }, [search, value, keywords, filter, shouldFilter]);

  const handleClick = () => {
    if (disabled || !matchesSearch) return;
    onSelect?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleClick();
    }
  };

  if (!matchesSearch) return null;

  return (
    <div
      ref={itemRef}
      role="option"
      aria-selected={isSelected}
      data-disabled={disabled}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      tabIndex={disabled ? -1 : 0}
      className={cn(
        "relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none",
        "hover:bg-gray-100 focus:bg-gray-100",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        "aria-selected:bg-gray-100",
        className,
      )}
    >
      {children}
    </div>
  );
};

/* Separator */
const CommandSeparator: React.FC<CommandSeparatorProps> = ({ className }) => {
  return <div className={cn("my-1 h-px bg-gray-200", className)} />;
};

export {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
};
