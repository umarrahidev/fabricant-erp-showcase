import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/utils";

/* Types */
interface CollapsibleProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

interface CollapsibleTriggerProps {
  children: React.ReactNode;
  className?: string;
  asChild?: boolean;
}

interface CollapsibleContentProps {
  children: React.ReactNode;
  className?: string;
}

/* Context */
interface CollapsibleContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  disabled?: boolean;
}

const CollapsibleContext = React.createContext<CollapsibleContextValue | null>(
  null,
);

const useCollapsible = () => {
  const context = React.useContext(CollapsibleContext);
  if (!context) {
    throw new Error("useCollapsible must be used within a Collapsible");
  }
  return context;
};

/* Root */
const Collapsible: React.FC<CollapsibleProps> = ({
  open: controlledOpen,
  onOpenChange,
  children,
  className,
  disabled = false,
}) => {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);

  const open = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen;

  const setOpen = (value: boolean) => {
    if (disabled) return;

    if (controlledOpen === undefined) {
      setUncontrolledOpen(value);
    }
    onOpenChange?.(value);
  };

  return (
    <CollapsibleContext.Provider value={{ open, setOpen, disabled }}>
      <div className={cn("w-full", className)}>{children}</div>
    </CollapsibleContext.Provider>
  );
};

/* Trigger */
const CollapsibleTrigger: React.FC<CollapsibleTriggerProps> = ({
  children,
  className,
  asChild = false,
}) => {
  const { open, setOpen, disabled } = useCollapsible();

  const handleClick = () => {
    setOpen(!open);
  };

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<any>, {
      onClick: handleClick,
      disabled,
      "aria-expanded": open,
      className: cn(
        (children as React.ReactElement<any>).props.className,
        className,
      ),
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      aria-expanded={open}
      className={cn(
        "flex w-full items-center justify-between",
        "px-4 py-3 text-left",
        "bg-white hover:bg-gray-50",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        className,
      )}
    >
      {children}
      <ChevronDown
        className={cn(
          "h-4 w-4 transition-transform duration-200",
          open && "rotate-180",
        )}
      />
    </button>
  );
};

/* Content */
const CollapsibleContent: React.FC<CollapsibleContentProps> = ({
  children,
  className,
}) => {
  const { open } = useCollapsible();
  const contentRef = React.useRef<HTMLDivElement>(null);
  const [height, setHeight] = React.useState<number | undefined>(
    open ? undefined : 0,
  );

  React.useEffect(() => {
    if (!contentRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      setHeight(open ? entry.contentRect.height : 0);
    });

    resizeObserver.observe(contentRef.current);

    return () => resizeObserver.disconnect();
  }, [open]);

  return (
    <div
      style={{ height: height !== undefined ? height : "auto" }}
      className={cn(
        "overflow-hidden transition-all duration-300 ease-in-out",
        className,
      )}
    >
      <div ref={contentRef}>{children}</div>
    </div>
  );
};

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
