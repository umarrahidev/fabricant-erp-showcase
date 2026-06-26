import * as React from "react"
import { Check, ChevronDown } from "lucide-react"
import { cn } from "../../lib/utils"

/* Types */

interface SelectProps {
  children: React.ReactNode
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  className?: string
}

interface SelectContextType {
  value?: string
  setValue: (value: string) => void
  open: boolean
  setOpen: (val: boolean) => void
  activeLabel?: React.ReactNode
}

const SelectContext = React.createContext<SelectContextType | null>(null)

function getLabelFromChildren(children: React.ReactNode, value: string): React.ReactNode | null {
  if (!value) return null;
  let label: React.ReactNode | null = null;

  const search = (nodes: React.ReactNode) => {
    React.Children.forEach(nodes, (node) => {
      if (label) return;
      if (!React.isValidElement(node)) return;
      
      const child = node as React.ReactElement<any>;
      const type = child.type as any;
      if ((type === SelectItem || type?.displayName === "SelectItem") && child.props.value === value) {
        label = child.props.children;
        return;
      }
      
      if (child.props.children) {
        search(child.props.children);
      }
    });
  };

  search(children);
  return label;
}

/* Root */

const Select: React.FC<SelectProps> = ({
  children,
  value,
  defaultValue,
  onValueChange,
  className
}) => {
  const [open, setOpen] = React.useState(false)
  const [internalValue, setInternalValue] = React.useState(defaultValue)

  const ref = React.useRef<HTMLDivElement>(null)

  const selectedValue = value ?? internalValue
  const activeLabel = React.useMemo(() => getLabelFromChildren(children, selectedValue || ""), [children, selectedValue])

  const setValue = (val: string) => {
    if (value === undefined) {
      setInternalValue(val)
    }
    onValueChange?.(val)
    setOpen(false)
  }

  /* Close on outside click */

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <SelectContext.Provider value={{ value: selectedValue, setValue, open, setOpen, activeLabel }}>
      <div ref={ref} className={cn("relative w-full", className)}>
        {children}
      </div>
    </SelectContext.Provider>
  )
}

/* Trigger */

const SelectTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, children, ...props }, ref) => {
  const ctx = React.useContext(SelectContext)!

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => ctx.setOpen(!ctx.open)}
      className={cn(
        "flex w-full h-11 items-center justify-between rounded-lg border border-border bg-gray-50 px-3 py-2 text-sm",
        "focus:outline-none focus:ring-2 focus:ring-primary",
        className,
      )}
      {...props}
    >
      {children}

      <ChevronDown
        className={cn(
          "h-4 w-4 opacity-70 transition-transform",
          ctx.open && "rotate-180",
        )}
      />
    </button>
  );
})

SelectTrigger.displayName = "SelectTrigger"

/* Value */

interface SelectValueProps {
  placeholder?: string
}

const SelectValue: React.FC<SelectValueProps> = ({ placeholder = "Select option" }) => {
  const ctx = React.useContext(SelectContext)!

  const hasValue = ctx.value !== undefined && ctx.value !== null && ctx.value !== "" && ctx.value !== "null"
  const displayValue = hasValue ? (ctx.activeLabel ?? ctx.value) : undefined

  return (
    <span className={cn(!displayValue && "text-muted-foreground", "block truncate")}>
      {displayValue ?? placeholder}
    </span>
  )
}

SelectValue.displayName = "SelectValue"

/* Content */

const SelectContent: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const ctx = React.useContext(SelectContext)!

  if (!ctx.open) return null

  return (
    <div className="absolute z-[100] mt-2 w-full rounded-lg border border-border bg-background shadow-md animate-in fade-in zoom-in-95">
      <ul className="max-h-60 overflow-auto py-1">{children}</ul>
    </div>
  )
}

SelectContent.displayName = "SelectContent"

/* Item */

interface SelectItemProps {
  value: string
  children: React.ReactNode
}

const SelectItem: React.FC<SelectItemProps> = ({ value, children }) => {
  const ctx = React.useContext(SelectContext)!
  const selected = ctx.value === value

  return (
    <li
      onClick={() => ctx.setValue(value)}
      className={cn(
        "flex cursor-pointer items-center justify-between px-3 py-2 text-sm",
        "hover:bg-muted",
        selected && "bg-primary/10 text-primary"
      )}
    >
      {children}

      {selected && <Check className="h-4 w-4" />}
    </li>
  )
}

SelectItem.displayName = "SelectItem"

/* Export */

export {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
}