// client\src\components\ui\dropdown-menu.tsx
import * as React from "react";
import { createPortal } from "react-dom";
import { Check, ChevronRight, Circle } from "lucide-react";
import { cn } from "../../lib/utils";

/* Types */
interface DropdownMenuProps {
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface DropdownMenuTriggerProps {
  asChild?: boolean;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

interface DropdownMenuContentProps {
  children: React.ReactNode;
  className?: string;
  align?: "start" | "center" | "end";
  sideOffset?: number;
}

interface DropdownMenuItemProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  inset?: boolean;
}

interface DropdownMenuSeparatorProps {
  className?: string;
}

interface DropdownMenuLabelProps {
  children: React.ReactNode;
  className?: string;
  inset?: boolean;
}

interface DropdownMenuCheckboxItemProps {
  children: React.ReactNode;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  className?: string;
  disabled?: boolean;
}

interface DropdownMenuRadioItemProps {
  children: React.ReactNode;
  value: string;
  className?: string;
  disabled?: boolean;
}

interface DropdownMenuRadioGroupProps {
  value?: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
}

interface DropdownMenuSubProps {
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface DropdownMenuSubTriggerProps {
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  inset?: boolean;
}

interface DropdownMenuSubContentProps {
  children: React.ReactNode;
  className?: string;
}

/* Context */
interface DropdownMenuContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  triggerId: string;
  contentId: string;
  triggerRef: React.RefObject<HTMLButtonElement>; // Remove | null
}

interface DropdownMenuSubContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
}

interface DropdownMenuRadioGroupContextValue {
  value?: string;
  onValueChange?: (value: string) => void;
}

const DropdownMenuContext =
  React.createContext<DropdownMenuContextValue | null>(null);
const DropdownMenuSubContext =
  React.createContext<DropdownMenuSubContextValue | null>(null);
const DropdownMenuRadioGroupContext =
  React.createContext<DropdownMenuRadioGroupContextValue | null>(null);

const useDropdownMenu = () => {
  const context = React.useContext(DropdownMenuContext);
  if (!context) {
    throw new Error("useDropdownMenu must be used within a DropdownMenu");
  }
  return context;
};

const useDropdownMenuSub = () => {
  const context = React.useContext(DropdownMenuSubContext);
  if (!context) {
    throw new Error("useDropdownMenuSub must be used within a DropdownMenuSub");
  }
  return context;
};

/* Root */
const DropdownMenu: React.FC<DropdownMenuProps> = ({
  children,
  open: controlledOpen,
  onOpenChange,
}) => {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);
  // ✅ FIX: triggerRef lives in context so Content can reference it for outside-click detection
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  const open = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen;

  const setOpen = (value: boolean) => {
    if (controlledOpen === undefined) {
      setUncontrolledOpen(value);
    }
    onOpenChange?.(value);
  };

  const triggerId = React.useId();
  const contentId = React.useId();

  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <DropdownMenuContext.Provider
      value={{ open, setOpen, triggerId, contentId, triggerRef: triggerRef as React.RefObject<HTMLButtonElement> }}
    >
      {children}
    </DropdownMenuContext.Provider>
  );
};

/* Trigger */
const DropdownMenuTrigger: React.FC<DropdownMenuTriggerProps> = ({
  children,
  asChild,
  className,
  onClick,
  ...props
}) => {
  const { open, setOpen, triggerId, triggerRef } = useDropdownMenu();

  const handleClick = () => {
    setOpen(!open);
    onClick?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
    }
  };

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<any>, {
      ref: triggerRef,
      id: triggerId,
      "aria-haspopup": "menu",
      "aria-expanded": open,
      "aria-controls": open ? triggerId : undefined,
      onClick: handleClick,
      onKeyDown: handleKeyDown,
      className: cn(
        (children as React.ReactElement<{ className?: string }>).props
          .className,
        className,
      ),
      ...props,
    });
  }

  return (
    <button
      ref={triggerRef}
      type="button"
      id={triggerId}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-controls={open ? triggerId : undefined}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={className}
      {...props}
    >
      {children}
    </button>
  );
};

/* Content */
const DropdownMenuContent: React.FC<DropdownMenuContentProps> = ({
  children,
  className,
  align = "start",
  sideOffset = 8,
}) => {
  const { open, setOpen, triggerId, contentId, triggerRef } = useDropdownMenu();
  const contentRef = React.useRef<HTMLDivElement>(null);
  // ✅ FIX: Start with null position so we can render invisible first, measure, then show
  const [position, setPosition] = React.useState<{ top: number; left: number } | null>(null);

  // ✅ FIX: Calculate position AFTER content is rendered (so we have real dimensions)
  React.useLayoutEffect(() => {
    if (!open || !contentRef.current) {
      setPosition(null);
      return;
    }

    const trigger = document.getElementById(triggerId);
    if (!trigger) return;

    const triggerRect = trigger.getBoundingClientRect();
    const contentRect = contentRef.current.getBoundingClientRect();

    let top = triggerRect.bottom + sideOffset;
    let left = triggerRect.left;

    if (align === "center") {
      left = triggerRect.left + (triggerRect.width - contentRect.width) / 2;
    } else if (align === "end") {
      left = triggerRect.right - contentRect.width;
    }

    // Keep within viewport
    if (left + contentRect.width > window.innerWidth) {
      left = window.innerWidth - contentRect.width - 8;
    }
    if (left < 0) left = 8;
    if (top + contentRect.height > window.innerHeight) {
      top = triggerRect.top - contentRect.height - sideOffset;
    }

    setPosition({ top, left });
  }, [open, align, sideOffset, triggerId]);

  // ✅ FIX: Use pointerdown and skip closing when the click is on the trigger itself
  React.useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      // If clicking the trigger, let the trigger's own onClick handle toggle
      if (triggerRef.current?.contains(target)) return;
      if (contentRef.current && !contentRef.current.contains(target)) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener("pointerdown", handlePointerDown);
    }

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open, setOpen, triggerRef]);

  if (!open) return null;

  return createPortal(
    <div
      ref={contentRef}
      id={contentId}
      role="menu"
      aria-labelledby={triggerId}
      className={cn(
        "fixed z-50 min-w-[8rem] overflow-hidden rounded-xl border border-gray-200 bg-white p-1 shadow-md",
        "duration-200",
        className,
      )}
      style={
        position
          ? { top: position.top, left: position.left, visibility: "visible" }
          : // ✅ FIX: Render off-screen invisibly first so we can measure real dimensions
            { top: -9999, left: -9999, visibility: "hidden" }
      }
      data-state={open ? "open" : "closed"}
    >
      {children}
    </div>,
    document.body
  );
};

/* Item */
const DropdownMenuItem: React.FC<DropdownMenuItemProps> = ({
  children,
  className,
  onClick,
  disabled = false,
  inset = false,
}) => {
  const { setOpen } = useDropdownMenu();

  const handleClick = () => {
    if (disabled) return;
    onClick?.();
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (disabled) return;
      onClick?.();
      setOpen(false);
    }
  };

  return (
    <div
      role="menuitem"
      tabIndex={disabled ? -1 : 0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={cn(
        "relative flex cursor-default select-none items-center rounded-lg px-2 py-1.5 text-sm outline-none",
        "hover:bg-gray-100 hover:text-gray-900",
        "focus:bg-gray-100 focus:text-gray-900",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        inset && "pl-8",
        className,
      )}
      data-disabled={disabled || undefined}
    >
      {children}
    </div>
  );
};

/* Separator */
const DropdownMenuSeparator: React.FC<DropdownMenuSeparatorProps> = ({
  className,
}) => {
  return <div className={cn("my-1 h-px bg-gray-200", className)} />;
};

/* Label */
const DropdownMenuLabel: React.FC<DropdownMenuLabelProps> = ({
  children,
  className,
  inset = false,
}) => {
  return (
    <div
      className={cn(
        "px-2 py-1.5 text-sm font-semibold text-gray-900",
        inset && "pl-8",
        className,
      )}
    >
      {children}
    </div>
  );
};

/* Checkbox Item */
const DropdownMenuCheckboxItem: React.FC<DropdownMenuCheckboxItemProps> = ({
  children,
  checked = false,
  onCheckedChange,
  className,
  disabled = false,
}) => {
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (disabled) return;
    onCheckedChange?.(!checked);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onCheckedChange?.(!checked);
    }
  };

  return (
    <div
      role="menuitemcheckbox"
      aria-checked={checked}
      tabIndex={disabled ? -1 : 0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={cn(
        "relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none",
        "focus:bg-gray-100 focus:text-gray-900",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
      data-disabled={disabled || undefined}
    >
      <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
        {checked && <Check className="h-4 w-4" />}
      </span>
      {children}
    </div>
  );
};

/* Radio Group */
const DropdownMenuRadioGroup: React.FC<DropdownMenuRadioGroupProps> = ({
  value,
  onValueChange,
  children,
}) => {
  return (
    <DropdownMenuRadioGroupContext.Provider value={{ value, onValueChange }}>
      {children}
    </DropdownMenuRadioGroupContext.Provider>
  );
};

/* Radio Item */
const DropdownMenuRadioItem: React.FC<DropdownMenuRadioItemProps> = ({
  children,
  value,
  className,
  disabled = false,
}) => {
  const context = React.useContext(DropdownMenuRadioGroupContext);

  const checked = context?.value === value;

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (disabled) return;
    context?.onValueChange?.(value);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      context?.onValueChange?.(value);
    }
  };

  return (
    <div
      role="menuitemradio"
      aria-checked={checked}
      tabIndex={disabled ? -1 : 0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={cn(
        "relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none",
        "focus:bg-gray-100 focus:text-gray-900",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
      data-disabled={disabled || undefined}
    >
      <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
        {checked && <Circle className="h-2 w-2 fill-current" />}
      </span>
      {children}
    </div>
  );
};

/* Sub Menu */
const DropdownMenuSub: React.FC<DropdownMenuSubProps> = ({
  children,
  open: controlledOpen,
  onOpenChange,
}) => {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);

  const open = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen;

  const setOpen = (value: boolean) => {
    if (controlledOpen === undefined) {
      setUncontrolledOpen(value);
    }
    onOpenChange?.(value);
  };

  return (
    <DropdownMenuSubContext.Provider value={{ open, setOpen }}>
      {children}
    </DropdownMenuSubContext.Provider>
  );
};

/* Sub Trigger */
const DropdownMenuSubTrigger: React.FC<DropdownMenuSubTriggerProps> = ({
  children,
  className,
  disabled = false,
  inset = false,
}) => {
  const { open, setOpen } = useDropdownMenuSub();
  const [isHovered, setIsHovered] = React.useState(false);
  const triggerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (isHovered) {
      const timer = setTimeout(() => setOpen(true), 300);
      return () => clearTimeout(timer);
    }
  }, [isHovered, setOpen]);

  React.useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, setOpen]);

  return (
    <div
      ref={triggerRef}
      role="menuitem"
      aria-haspopup="menu"
      aria-expanded={open}
      tabIndex={disabled ? -1 : 0}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none",
        "focus:bg-gray-100 focus:text-gray-900",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        inset && "pl-8",
        className,
      )}
      data-disabled={disabled || undefined}
    >
      {children}
      <ChevronRight className="ml-auto h-4 w-4" />
    </div>
  );
};

/* Sub Content */
const DropdownMenuSubContent: React.FC<DropdownMenuSubContentProps> = ({
  children,
  className,
}) => {
  const { open } = useDropdownMenuSub();
  const subContentRef = React.useRef<HTMLDivElement>(null);
  const [position, setPosition] = React.useState<{ top: number; left: number } | null>(null);

  React.useLayoutEffect(() => {
    if (!open || !subContentRef.current) {
      setPosition(null);
      return;
    }

    const trigger = subContentRef.current.parentElement?.previousElementSibling;
    if (!trigger) return;

    const triggerRect = trigger.getBoundingClientRect();
    const contentRect = subContentRef.current.getBoundingClientRect();

    let top = triggerRect.top;
    let left = triggerRect.right + 4;

    if (left + contentRect.width > window.innerWidth) {
      left = triggerRect.left - contentRect.width - 4;
    }

    if (top + contentRect.height > window.innerHeight) {
      top = window.innerHeight - contentRect.height - 4;
    }

    setPosition({ top, left });
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      ref={subContentRef}
      role="menu"
      className={cn(
        "fixed z-50 min-w-[8rem] overflow-hidden rounded-md border border-gray-200 bg-white p-1 shadow-md",
        "duration-200",
        className,
      )}
      style={
        position
          ? { top: position.top, left: position.left, visibility: "visible" }
          : { top: -9999, left: -9999, visibility: "hidden" }
      }
      data-state={open ? "open" : "closed"}
    >
      {children}
    </div>,
    document.body
  );
};

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
};