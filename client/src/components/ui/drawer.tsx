import * as React from "react";
import { X } from "lucide-react";
import { cn } from "../../lib/utils";

/* Types */
interface DrawerProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
  direction?: "top" | "right" | "bottom" | "left";
  shouldScaleBackground?: boolean;
}

interface DrawerTriggerProps {
  asChild?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
}

interface DrawerContentProps {
  children: React.ReactNode;
  className?: string;
  showHandle?: boolean;
  showCloseButton?: boolean;
}

interface DrawerHeaderProps {
  children: React.ReactNode;
  className?: string;
}

interface DrawerFooterProps {
  children: React.ReactNode;
  className?: string;
}

interface DrawerTitleProps {
  children: React.ReactNode;
  className?: string;
}

interface DrawerDescriptionProps {
  children: React.ReactNode;
  className?: string;
}

interface DrawerCloseProps {
  children?: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

interface DrawerOverlayProps {
  className?: string;
  onClick?: () => void;
}

/* Context */
interface DrawerContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  direction: "top" | "right" | "bottom" | "left";
  contentId: string;
  titleId: string;
  descriptionId: string;
}

const DrawerContext = React.createContext<DrawerContextValue | null>(null);

const useDrawer = () => {
  const context = React.useContext(DrawerContext);
  if (!context) {
    throw new Error("useDrawer must be used within a Drawer");
  }
  return context;
};

/* Direction styles */
const directionStyles = {
  top: {
    overlay: "items-start",
    content:
      "top-0 left-0 right-0 w-full translate-y-0 data-[state=closed]:-translate-y-full",
    animation:
      "data-[state=open]:slide-in-from-top data-[state=closed]:slide-out-to-top",
  },
  right: {
    overlay: "justify-end",
    content:
      "right-0 top-0 bottom-0 h-full translate-x-0 data-[state=closed]:translate-x-full",
    animation:
      "data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right",
  },
  bottom: {
    overlay: "items-end",
    content:
      "bottom-0 left-0 right-0 w-full translate-y-0 data-[state=closed]:translate-y-full",
    animation:
      "data-[state=open]:slide-in-from-bottom data-[state=closed]:slide-out-to-bottom",
  },
  left: {
    overlay: "justify-start",
    content:
      "left-0 top-0 bottom-0 h-full translate-x-0 data-[state=closed]:-translate-x-full",
    animation:
      "data-[state=open]:slide-in-from-left data-[state=closed]:slide-out-to-left",
  },
};

/* Overlay */
const DrawerOverlay: React.FC<DrawerOverlayProps> = ({
  className,
  onClick,
}) => {
  const { direction } = useDrawer();

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex",
        directionStyles[direction].overlay,
        "data-[state=open]:animate-in data-[state=closed]:animate-out",
        "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
        className,
      )}
      data-state="open"
      onClick={onClick}
    />
  );
};

/* Root */
const Drawer: React.FC<DrawerProps> = ({
  children,
  open: controlledOpen,
  onOpenChange,
  direction = "bottom",
  shouldScaleBackground = true,
}) => {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);

  const open = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen;

  const setOpen = (value: boolean) => {
    if (controlledOpen === undefined) {
      setUncontrolledOpen(value);
    }
    onOpenChange?.(value);
  };

  const contentId = React.useId();
  const titleId = React.useId();
  const descriptionId = React.useId();

  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";

      if (shouldScaleBackground) {
        document.body.style.transform = "scale(0.98)";
        document.body.style.transition = "transform 0.2s";
      }
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";

      if (shouldScaleBackground) {
        document.body.style.transform = "scale(1)";
      }
    };
  }, [open, shouldScaleBackground]);

  return (
    <DrawerContext.Provider
      value={{
        open,
        setOpen,
        direction,
        contentId,
        titleId,
        descriptionId,
      }}
    >
      {children}
    </DrawerContext.Provider>
  );
};

/* Trigger */
const DrawerTrigger: React.FC<DrawerTriggerProps> = ({
  children,
  asChild,
  onClick,
  ...props
}) => {
  const { setOpen } = useDrawer();

  const handleClick = () => {
    setOpen(true);
    onClick?.();
  };

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<any>, {
      onClick: handleClick,
      ...props,
    });
  }

  return (
    <button type="button" onClick={handleClick} {...props}>
      {children}
    </button>
  );
};

/* Content */
const DrawerContent: React.FC<DrawerContentProps> = ({
  className,
  children,
  showHandle = true,
  showCloseButton = true,
}) => {
  const { open, setOpen, direction, contentId, titleId, descriptionId } =
    useDrawer();
  const contentRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (open && contentRef.current) {
      contentRef.current.focus();
    }
  }, [open]);

  const handleClose = () => {
    setOpen(false);
  };

  if (!open) return null;

  return (
    <>
      <DrawerOverlay onClick={() => setOpen(false)} />
      <div
        ref={contentRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        id={contentId}
        tabIndex={-1}
        className={cn(
          "fixed z-50 bg-white shadow-lg",
          "data-[state=open]:animate-in data-[state=closed]:animate-out",
          directionStyles[direction].content,
          directionStyles[direction].animation,
          "duration-300",
          className,
        )}
        data-state={open ? "open" : "closed"}
      >
        {showHandle && direction === "bottom" && (
          <div className="absolute left-1/2 top-3 h-1.5 w-12 -translate-x-1/2 rounded-full bg-gray-300" />
        )}

        <div className="relative h-full">
          {children}

          {showCloseButton && (
            <DrawerClose
              onClick={handleClose}
              className="absolute right-4 top-4"
            />
          )}
        </div>
      </div>
    </>
  );
};

/* Header */
const DrawerHeader: React.FC<DrawerHeaderProps> = ({ className, children }) => {
  const { direction } = useDrawer();

  return (
    <div
      className={cn(
        "grid gap-1.5 p-4",
        direction === "bottom" && "text-center",
        className,
      )}
    >
      {children}
    </div>
  );
};

/* Footer */
const DrawerFooter: React.FC<DrawerFooterProps> = ({ className, children }) => {
  const { direction } = useDrawer();

  return (
    <div
      className={cn(
        "flex gap-2 p-4 pt-0",
        direction === "bottom" && "justify-center",
        className,
      )}
    >
      {children}
    </div>
  );
};

/* Title */
const DrawerTitle: React.FC<DrawerTitleProps> = ({ className, children }) => {
  const { titleId } = useDrawer();

  return (
    <h2
      id={titleId}
      className={cn(
        "text-lg font-semibold leading-none tracking-tight",
        className,
      )}
    >
      {children}
    </h2>
  );
};

/* Description */
const DrawerDescription: React.FC<DrawerDescriptionProps> = ({
  className,
  children,
}) => {
  const { descriptionId } = useDrawer();

  return (
    <p id={descriptionId} className={cn("text-sm text-gray-500", className)}>
      {children}
    </p>
  );
};

/* Close Button */
const DrawerClose: React.FC<DrawerCloseProps> = ({
  className,
  onClick,
  children,
}) => {
  const { setOpen } = useDrawer();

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
        "rounded-sm opacity-70 ring-offset-white transition-opacity",
        "hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
        "disabled:pointer-events-none",
        className,
      )}
    >
      <X className="h-4 w-4" />
      <span className="sr-only">Close</span>
    </button>
  );
};

export {
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
  DrawerClose,
};
