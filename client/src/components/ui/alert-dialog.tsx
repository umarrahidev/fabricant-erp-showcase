import * as React from "react";
import { cn } from "../../lib/utils";

/* Types */
interface AlertDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

interface AlertDialogTriggerProps {
  asChild?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
}

interface AlertDialogContentProps {
  children: React.ReactNode;
  className?: string;
}

interface AlertDialogHeaderProps {
  children: React.ReactNode;
  className?: string;
}

interface AlertDialogFooterProps {
  children: React.ReactNode;
  className?: string;
}

interface AlertDialogTitleProps {
  children: React.ReactNode;
  className?: string;
}

interface AlertDialogDescriptionProps {
  children: React.ReactNode;
  className?: string;
}

interface AlertDialogActionProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

interface AlertDialogCancelProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

/* Context */
const AlertDialogContext = React.createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
}>({
  open: false,
  setOpen: () => {},
});

/* Root */
const AlertDialog: React.FC<AlertDialogProps> = ({
  children,
  open,
  onOpenChange,
}) => {
  const [internalOpen, setInternalOpen] = React.useState(open || false);

  React.useEffect(() => {
    if (open !== undefined) {
      setInternalOpen(open);
    }
  }, [open]);

  const setOpen = (value: boolean) => {
    setInternalOpen(value);
    onOpenChange?.(value);
  };

  return (
    <AlertDialogContext.Provider value={{ open: internalOpen, setOpen }}>
      {children}
    </AlertDialogContext.Provider>
  );
};

/* Trigger */
const AlertDialogTrigger: React.FC<AlertDialogTriggerProps> = ({
  children,
  asChild,
  onClick,
  ...props
}) => {
  const ctx = React.useContext(AlertDialogContext);

  const handleClick = (_e: React.MouseEvent) => {
    ctx.setOpen(true);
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
const AlertDialogContent: React.FC<AlertDialogContentProps> = ({
  className,
  children,
}) => {
  const ctx = React.useContext(AlertDialogContext);
  const overlayRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") ctx.setOpen(false);
    };

    if (ctx.open) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [ctx.open]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current) {
      ctx.setOpen(false);
    }
  };

  if (!ctx.open) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center"
      onClick={handleOverlayClick}
    >
      <div
        ref={contentRef}
        className={cn(
          "relative w-full max-w-lg rounded-lg bg-white shadow-lg p-6",
          "animate-in fade-in-0 zoom-in-95 duration-200",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
};

/* Header */
const AlertDialogHeader: React.FC<AlertDialogHeaderProps> = ({
  className,
  children,
}) => {
  return (
    <div
      className={cn(
        "flex flex-col space-y-2 text-center sm:text-left",
        className,
      )}
    >
      {children}
    </div>
  );
};

/* Footer */
const AlertDialogFooter: React.FC<AlertDialogFooterProps> = ({
  className,
  children,
}) => {
  return (
    <div
      className={cn(
        "flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 mt-6",
        className,
      )}
    >
      {children}
    </div>
  );
};

/* Title */
const AlertDialogTitle: React.FC<AlertDialogTitleProps> = ({
  className,
  children,
}) => {
  return <h2 className={cn("text-lg font-semibold", className)}>{children}</h2>;
};

/* Description */
const AlertDialogDescription: React.FC<AlertDialogDescriptionProps> = ({
  className,
  children,
}) => {
  return <p className={cn("text-sm text-gray-500", className)}>{children}</p>;
};

/* Action */
const AlertDialogAction: React.FC<AlertDialogActionProps> = ({
  className,
  children,
  onClick,
}) => {
  const ctx = React.useContext(AlertDialogContext);

  const handleClick = () => {
    ctx.setOpen(false);
    onClick?.();
  };

  return (
    <button
      onClick={handleClick}
      className={cn(
        "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium",
        "bg-primary text-white hover:bg-primary/90",
        "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
        className,
      )}
    >
      {children}
    </button>
  );
};

/* Cancel */
const AlertDialogCancel: React.FC<AlertDialogCancelProps> = ({
  className,
  children,
  onClick,
}) => {
  const ctx = React.useContext(AlertDialogContext);

  const handleClick = () => {
    ctx.setOpen(false);
    onClick?.();
  };

  return (
    <button
      onClick={handleClick}
      className={cn(
        "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium",
        "border border-gray-300 bg-white hover:bg-gray-100",
        "focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2",
        className,
      )}
    >
      {children}
    </button>
  );
};

export {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
};
