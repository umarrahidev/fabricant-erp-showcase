import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "../../lib/utils";

/* Types */
interface PopoverProps {
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface PopoverTriggerProps {
  asChild?: boolean;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

interface PopoverContentProps {
  children: React.ReactNode;
  className?: string;
  align?: "start" | "center" | "end";
  side?: "top" | "right" | "bottom" | "left";
  sideOffset?: number;
  alignOffset?: number;
  collisionPadding?: number;
  sticky?: boolean;
  hideWhenDetached?: boolean;
}

interface PopoverAnchorProps {
  children: React.ReactNode;
  className?: string;
}

interface PopoverArrowProps {
  className?: string;
  width?: number;
  height?: number;
}

interface PopoverCloseProps {
  children?: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

/* Context */
interface PopoverContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  triggerId: string;
  contentId: string;
  anchorRef: React.RefObject<HTMLElement | null>;
}

const PopoverContext = React.createContext<PopoverContextValue | null>(null);

const usePopover = () => {
  const context = React.useContext(PopoverContext);
  if (!context) {
    throw new Error("usePopover must be used within a Popover");
  }
  return context;
};

/* Root */
const Popover: React.FC<PopoverProps> = ({
  children,
  open: controlledOpen,
  onOpenChange,
}) => {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);
  const anchorRef = React.useRef<HTMLElement>(null);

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
    <PopoverContext.Provider
      value={{ open, setOpen, triggerId, contentId, anchorRef }}
    >
      {children}
    </PopoverContext.Provider>
  );
};

/* Anchor */
const PopoverAnchor: React.FC<PopoverAnchorProps> = ({
  children,
  className,
}) => {
  const { anchorRef } = usePopover();

  return (
    <div
      ref={anchorRef as React.RefObject<HTMLDivElement>}
      className={className}
    >
      {children}
    </div>
  );
};

/* Trigger */
const PopoverTrigger: React.FC<PopoverTriggerProps> = ({
  children,
  asChild = false,
  className,
  onClick,
  ...props
}) => {
  const { open, setOpen, triggerId, anchorRef } = usePopover();

  const handleClick = () => {
    setOpen(!open);
    onClick?.();
  };

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<any>, {
      ref: anchorRef,
      id: triggerId,
      "aria-haspopup": "dialog",
      "aria-expanded": open,
      "aria-controls": open ? triggerId : undefined,
      onClick: handleClick,
      className: cn(
        (children as React.ReactElement<any>).props.className,
        className,
      ),
      ...props,
    });
  }

  return (
    <button
      ref={anchorRef as React.RefObject<HTMLButtonElement>}
      type="button"
      id={triggerId}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={open ? triggerId : undefined}
      onClick={handleClick}
      className={className}
      {...props}
    >
      {children}
    </button>
  );
};

/* Content */
const PopoverContent: React.FC<PopoverContentProps> = ({
  children,
  className,
  align = "center",
  side = "bottom",
  sideOffset = 8,
  alignOffset = 0,
  collisionPadding = 8,
  sticky = false,
  hideWhenDetached = false,
}) => {
  const { open, setOpen, contentId, anchorRef } = usePopover();
  const contentRef = React.useRef<HTMLDivElement>(null);
  const [position, setPosition] = React.useState({ top: 0, left: 0 });
  const [arrowPosition, setArrowPosition] = React.useState({ top: 0, left: 0 });

  React.useEffect(() => {
    if (!open || !contentRef.current || !anchorRef.current) return;

    const updatePosition = () => {
      const anchor = anchorRef.current;
      const content = contentRef.current;
      if (!anchor || !content) return;

      const anchorRect = anchor.getBoundingClientRect();
      const contentRect = content.getBoundingClientRect();

      let top = 0;
      let left = 0;

      // Calculate position based on side
      switch (side) {
        case "top":
          top = anchorRect.top - contentRect.height - sideOffset;
          left = anchorRect.left + (anchorRect.width - contentRect.width) / 2;
          break;
        case "right":
          top = anchorRect.top + (anchorRect.height - contentRect.height) / 2;
          left = anchorRect.right + sideOffset;
          break;
        case "bottom":
          top = anchorRect.bottom + sideOffset;
          left = anchorRect.left + (anchorRect.width - contentRect.width) / 2;
          break;
        case "left":
          top = anchorRect.top + (anchorRect.height - contentRect.height) / 2;
          left = anchorRect.left - contentRect.width - sideOffset;
          break;
      }

      // Apply alignment offset
      switch (align) {
        case "start":
          if (side === "top" || side === "bottom") {
            left = anchorRect.left + alignOffset;
          } else {
            top = anchorRect.top + alignOffset;
          }
          break;
        case "center":
          if (side === "top" || side === "bottom") {
            left += alignOffset;
          } else {
            top += alignOffset;
          }
          break;
        case "end":
          if (side === "top" || side === "bottom") {
            left = anchorRect.right - contentRect.width - alignOffset;
          } else {
            top = anchorRect.bottom - contentRect.height - alignOffset;
          }
          break;
      }

      // Check boundaries
      if (left < collisionPadding) {
        left = collisionPadding;
      }
      if (left + contentRect.width > window.innerWidth - collisionPadding) {
        left = window.innerWidth - contentRect.width - collisionPadding;
      }
      if (top < collisionPadding) {
        top = collisionPadding;
      }
      if (top + contentRect.height > window.innerHeight - collisionPadding) {
        top = window.innerHeight - contentRect.height - collisionPadding;
      }

      // Check if detached
      if (hideWhenDetached) {
        const isDetached =
          top + contentRect.height < anchorRect.top ||
          top > anchorRect.bottom ||
          left + contentRect.width < anchorRect.left ||
          left > anchorRect.right;

        if (isDetached) {
          // Hide content if detached
          return;
        }
      }

      setPosition({ top, left });

      // Calculate arrow position
      let arrowTop = 0;
      let arrowLeft = 0;

      switch (side) {
        case "top":
          arrowTop = contentRect.height;
          arrowLeft = anchorRect.left + anchorRect.width / 2 - left;
          break;
        case "right":
          arrowTop = anchorRect.top + anchorRect.height / 2 - top;
          arrowLeft = -8;
          break;
        case "bottom":
          arrowTop = -8;
          arrowLeft = anchorRect.left + anchorRect.width / 2 - left;
          break;
        case "left":
          arrowTop = anchorRect.top + anchorRect.height / 2 - top;
          arrowLeft = contentRect.width;
          break;
      }

      setArrowPosition({ top: arrowTop, left: arrowLeft });
    };

    updatePosition();

    if (sticky) {
      window.addEventListener("scroll", updatePosition);
      window.addEventListener("resize", updatePosition);
      return () => {
        window.removeEventListener("scroll", updatePosition);
        window.removeEventListener("resize", updatePosition);
      };
    }
  }, [
    open,
    side,
    align,
    sideOffset,
    alignOffset,
    collisionPadding,
    sticky,
    hideWhenDetached,
  ]);

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        contentRef.current &&
        !contentRef.current.contains(e.target as Node) &&
        anchorRef.current &&
        !anchorRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      ref={contentRef}
      id={contentId}
      role="dialog"
      aria-modal="false"
      className={cn(
        "fixed z-50 min-w-[8rem] overflow-hidden rounded-md border border-gray-200 bg-white p-4 shadow-md",
        "data-[state=open]:animate-in data-[state=closed]:animate-out",
        "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
        "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
        "duration-200",
        className,
      )}
      style={{
        top: position.top,
        left: position.left,
      }}
      data-state={open ? "open" : "closed"}
    >
      <PopoverArrow
        style={{ top: arrowPosition.top, left: arrowPosition.left }}
      />
      {children}
    </div>,
    document.body
  );
};

/* Arrow */
const PopoverArrow: React.FC<
  PopoverArrowProps & { style?: React.CSSProperties }
> = ({ className, width = 10, height = 5, style }) => {
  return (
    <div className={cn("absolute", className)} style={style}>
      <svg
        width={width}
        height={height}
        viewBox="0 0 10 5"
        className="fill-white"
      >
        <path d="M0 0L5 5L10 0H0Z" />
      </svg>
    </div>
  );
};

/* Close */
const PopoverClose: React.FC<PopoverCloseProps> = ({
  children,
  className,
  onClick,
}) => {
  const { setOpen } = usePopover();

  const handleClick = () => {
    setOpen(false);
    onClick?.();
  };

  if (children) {
    return (
      <button onClick={handleClick} className={className}>
        {children}
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      className={cn(
        "absolute right-2 top-2 rounded-sm opacity-70 ring-offset-white transition-opacity",
        "hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
        className,
      )}
    >
      <span className="sr-only">Close</span>
      <svg
        width="15"
        height="15"
        viewBox="0 0 15 15"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-4 w-4"
      >
        <path
          d="M11.7816 4.03157C12.0062 3.80702 12.0062 3.44295 11.7816 3.2184C11.5571 2.99385 11.193 2.99385 10.9685 3.2184L7.50005 6.68682L4.03164 3.2184C3.80709 2.99385 3.44302 2.99385 3.21847 3.2184C2.99392 3.44295 2.99392 3.80702 3.21847 4.03157L6.68688 7.49999L3.21847 10.9684C2.99392 11.193 2.99392 11.557 3.21847 11.7816C3.44302 12.0061 3.80709 12.0061 4.03164 11.7816L7.50005 8.31316L10.9685 11.7816C11.193 12.0061 11.5571 12.0061 11.7816 11.7816C12.0062 11.557 12.0062 11.193 11.7816 10.9684L8.31322 7.49999L11.7816 4.03157Z"
          fill="currentColor"
          fillRule="evenodd"
          clipRule="evenodd"
        />
      </svg>
    </button>
  );
};

export {
  Popover,
  PopoverAnchor,
  PopoverTrigger,
  PopoverContent,
  PopoverArrow,
  PopoverClose,
};
