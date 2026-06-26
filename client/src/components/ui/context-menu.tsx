import * as React from "react";
import { Check, ChevronRight } from "lucide-react";
import { cn } from "../../lib/utils";

/* Types */
interface ContextMenuProps {
  children: React.ReactNode;
  onOpenChange?: (open: boolean) => void;
}

interface ContextMenuTriggerProps {
  children: React.ReactNode;
  className?: string;
  asChild?: boolean;
}

interface ContextMenuContentProps {
  children: React.ReactNode;
  className?: string;
  align?: "start" | "center" | "end";
}

interface ContextMenuItemProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  inset?: boolean;
}

interface ContextMenuSeparatorProps {
  className?: string;
}

interface ContextMenuCheckboxItemProps {
  children: React.ReactNode;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  className?: string;
  disabled?: boolean;
}

interface ContextMenuRadioItemProps {
  children: React.ReactNode;
  value: string;
  className?: string;
  disabled?: boolean;
}

interface ContextMenuRadioGroupProps {
  value?: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
}

interface ContextMenuSubProps {
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface ContextMenuSubTriggerProps {
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

interface ContextMenuSubContentProps {
  children: React.ReactNode;
  className?: string;
}

/* Context */
interface ContextMenuContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  position: { x: number; y: number } | null;
  setPosition: (pos: { x: number; y: number } | null) => void;
}

interface ContextMenuSubContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
}

interface ContextMenuRadioGroupContextValue {
  value?: string;
  onValueChange?: (value: string) => void;
}

const ContextMenuContext = React.createContext<ContextMenuContextValue | null>(
  null,
);
const ContextMenuSubContext =
  React.createContext<ContextMenuSubContextValue | null>(null);
const ContextMenuRadioGroupContext =
  React.createContext<ContextMenuRadioGroupContextValue | null>(null);

const useContextMenu = () => {
  const context = React.useContext(ContextMenuContext);
  if (!context) {
    throw new Error("useContextMenu must be used within a ContextMenu");
  }
  return context;
};

const useContextMenuSub = () => {
  const context = React.useContext(ContextMenuSubContext);
  if (!context) {
    throw new Error("useContextMenuSub must be used within a ContextMenuSub");
  }
  return context;
};

/* Root */
const ContextMenu: React.FC<ContextMenuProps> = ({
  children,
  onOpenChange,
}) => {
  const [open, setOpen] = React.useState(false);
  const [position, setPosition] = React.useState<{
    x: number;
    y: number;
  } | null>(null);

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    onOpenChange?.(newOpen);
    if (!newOpen) {
      setPosition(null);
    }
  };

  React.useEffect(() => {
    const handleClickOutside = () => handleOpenChange(false);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleOpenChange(false);
    };

    if (open) {
      document.addEventListener("click", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("click", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <ContextMenuContext.Provider
      value={{ open, setOpen: handleOpenChange, position, setPosition }}
    >
      {children}
    </ContextMenuContext.Provider>
  );
};

/* Trigger */
const ContextMenuTrigger: React.FC<ContextMenuTriggerProps> = ({
  children,
  className,
  asChild = false,
}) => {
  const { setOpen, setPosition } = useContextMenu();

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setPosition({ x: e.clientX, y: e.clientY });
    setOpen(true);
  };

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<any>, {
      onContextMenu: handleContextMenu,
      className: cn(
        (children as React.ReactElement<any>).props.className,
        className,
      ),
    });
  }

  return (
    <div onContextMenu={handleContextMenu} className={className}>
      {children}
    </div>
  );
};

/* Content */
const ContextMenuContent: React.FC<ContextMenuContentProps> = ({
  children,
  className,
}) => {
  const { open, position } = useContextMenu();
  const contentRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (open && contentRef.current && position) {
      const rect = contentRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      let x = position.x;
      let y = position.y;

      if (x + rect.width > viewportWidth) {
        x = viewportWidth - rect.width;
      }
      if (y + rect.height > viewportHeight) {
        y = viewportHeight - rect.height;
      }

      contentRef.current.style.left = `${x}px`;
      contentRef.current.style.top = `${y}px`;
    }
  }, [open, position]);

  if (!open || !position) return null;

  return (
    <div
      ref={contentRef}
      className={cn(
        "fixed z-50 min-w-[8rem] overflow-hidden rounded-md border border-gray-200 bg-white p-1 shadow-md",
        "animate-in fade-in-0 zoom-in-95",
        className,
      )}
    >
      {children}
    </div>
  );
};

/* Item */
const ContextMenuItem: React.FC<ContextMenuItemProps> = ({
  children,
  className,
  onClick,
  disabled,
  inset = false,
}) => {
  const { setOpen } = useContextMenu();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (disabled) return;

    onClick?.();
    setOpen(false);
  };

  return (
    <div
      role="menuitem"
      onClick={handleClick}
      className={cn(
        "relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none",
        "hover:bg-gray-100 focus:bg-gray-100",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        inset && "pl-8",
        className,
      )}
      data-disabled={disabled}
    >
      {children}
    </div>
  );
};

/* Separator */
const ContextMenuSeparator: React.FC<ContextMenuSeparatorProps> = ({
  className,
}) => {
  return <div className={cn("my-1 h-px bg-gray-200", className)} />;
};

/* Checkbox Item */
const ContextMenuCheckboxItem: React.FC<ContextMenuCheckboxItemProps> = ({
  children,
  checked = false,
  onCheckedChange,
  className,
  disabled,
}) => {
  const {} = useContextMenu();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (disabled) return;

    onCheckedChange?.(!checked);
  };

  return (
    <div
      role="menuitemcheckbox"
      onClick={handleClick}
      aria-checked={checked}
      className={cn(
        "relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none",
        "hover:bg-gray-100 focus:bg-gray-100",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
      data-disabled={disabled}
    >
      <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
        {checked && <Check className="h-4 w-4" />}
      </span>
      {children}
    </div>
  );
};

/* Radio Group */
const ContextMenuRadioGroup: React.FC<ContextMenuRadioGroupProps> = ({
  value,
  onValueChange,
  children,
}) => {
  return (
    <ContextMenuRadioGroupContext.Provider value={{ value, onValueChange }}>
      {children}
    </ContextMenuRadioGroupContext.Provider>
  );
};

/* Radio Item */
const ContextMenuRadioItem: React.FC<ContextMenuRadioItemProps> = ({
  children,
  value,
  className,
  disabled,
}) => {
  const context = React.useContext(ContextMenuRadioGroupContext);
  const {} = useContextMenu();

  const checked = context?.value === value;

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (disabled) return;

    context?.onValueChange?.(value);
  };

  return (
    <div
      role="menuitemradio"
      onClick={handleClick}
      aria-checked={checked}
      className={cn(
        "relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none",
        "hover:bg-gray-100 focus:bg-gray-100",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
      data-disabled={disabled}
    >
      <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
        {checked && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      </span>
      {children}
    </div>
  );
};

/* Sub Menu */
const ContextMenuSub: React.FC<ContextMenuSubProps> = ({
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
    <ContextMenuSubContext.Provider value={{ open, setOpen }}>
      {children}
    </ContextMenuSubContext.Provider>
  );
};

/* Sub Trigger */
const ContextMenuSubTrigger: React.FC<ContextMenuSubTriggerProps> = ({
  children,
  className,
  disabled,
}) => {
  const { setOpen } = useContextMenuSub();
  const [isHovered, setIsHovered] = React.useState(false);

  React.useEffect(() => {
    if (isHovered) {
      const timer = setTimeout(() => setOpen(true), 300);
      return () => clearTimeout(timer);
    }
  }, [isHovered]);

  return (
    <div
      role="menuitem"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none",
        "hover:bg-gray-100",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
      data-disabled={disabled}
    >
      {children}
      <ChevronRight className="ml-auto h-4 w-4" />
    </div>
  );
};

/* Sub Content */
const ContextMenuSubContent: React.FC<ContextMenuSubContentProps> = ({
  children,
  className,
}) => {
  const { open } = useContextMenuSub();

  if (!open) return null;

  return (
    <div
      className={cn(
        "absolute left-full top-0 z-50 min-w-[8rem] overflow-hidden rounded-md border border-gray-200 bg-white p-1 shadow-md",
        "animate-in fade-in-0 zoom-in-95",
        className,
      )}
    >
      {children}
    </div>
  );
};

export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuCheckboxItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSub,
  ContextMenuSubTrigger,
  ContextMenuSubContent,
};
