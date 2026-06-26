import * as React from "react";
import { cn } from "../../lib/utils";

/* Types */
interface ResizableProps {
  children: React.ReactNode;
  className?: string;
  direction?: "horizontal" | "vertical";
  minWidth?: number;
  minHeight?: number;
  maxWidth?: number;
  maxHeight?: number;
  defaultSize?: number | { width: number; height: number };
  onResize?: (size: { width: number; height: number }) => void;
  handleClassName?: string;
  handleActiveClassName?: string;
}

interface ResizablePanelProps {
  children: React.ReactNode;
  className?: string;
  defaultSize?: number;
  minSize?: number;
  maxSize?: number;
  order?: number;
}

interface ResizableHandleProps {
  className?: string;
  withHandle?: boolean;
  disabled?: boolean;
}

/* Context */
interface ResizableContextValue {
  direction: "horizontal" | "vertical";
  sizes: number[];
  setSizes: (sizes: number[]) => void;
  containerRef: React.RefObject<HTMLDivElement | null>;
  minSizes: number[];
  maxSizes: number[];
  registerPanel: (order: number, minSize?: number, maxSize?: number) => void;
  isDragging: boolean;
  setIsDragging: (dragging: boolean) => void;
}

const ResizableContext = React.createContext<ResizableContextValue | null>(
  null,
);

const useResizable = () => {
  const context = React.useContext(ResizableContext);
  if (!context) {
    throw new Error("useResizable must be used within a Resizable");
  }
  return context;
};

/* Root */
const Resizable: React.FC<ResizableProps> = ({
  children,
  className,
  direction = "horizontal",
  minWidth = 100,
  minHeight = 100,
  maxWidth = Infinity,
  maxHeight = Infinity,
  defaultSize,
  onResize,
  handleClassName,
  handleActiveClassName,
}) => {
  const [sizes, setSizes] = React.useState<number[]>([]);
  const [isDragging, setIsDragging] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const panelRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const minSizes = React.useRef<number[]>([]);
  const maxSizes = React.useRef<number[]>([]);
  const panelCount = React.useRef(0);

  const registerPanel = React.useCallback(
    (order: number, minSize?: number, maxSize?: number) => {
      minSizes.current[order] =
        minSize || (direction === "horizontal" ? minWidth : minHeight);
      maxSizes.current[order] =
        maxSize || (direction === "horizontal" ? maxWidth : maxHeight);
      panelCount.current = Math.max(panelCount.current, order + 1);
    },
    [direction, minWidth, minHeight, maxWidth, maxHeight],
  );

  React.useEffect(() => {
    // Initialize sizes
    const newSizes = new Array(panelCount.current).fill(0);

    if (defaultSize) {
      if (typeof defaultSize === "number") {
        // Equal distribution with default size as base
        const remaining =
          direction === "horizontal" ? defaultSize : defaultSize;
        const eachSize = remaining / panelCount.current;
        newSizes.fill(eachSize);
      } else {
        // Custom sizes
        if (direction === "horizontal") {
          newSizes[0] = defaultSize.width;
          newSizes[1] = defaultSize.height;
        } else {
          newSizes[0] = defaultSize.height;
          newSizes[1] = defaultSize.width;
        }
      }
    } else {
      // Equal distribution
      const total =
        direction === "horizontal"
          ? containerRef.current?.offsetWidth || 800
          : containerRef.current?.offsetHeight || 600;
      const eachSize = total / panelCount.current;
      newSizes.fill(eachSize);
    }

    setSizes(newSizes);
  }, [direction, defaultSize]);

  const handleResize = (index: number, delta: number) => {
    const newSizes = [...sizes];
    const panel1Size = newSizes[index] + delta;
    const panel2Size = newSizes[index + 1] - delta;

    // Check min/max constraints
    if (
      panel1Size >= minSizes.current[index] &&
      panel1Size <= maxSizes.current[index] &&
      panel2Size >= minSizes.current[index + 1] &&
      panel2Size <= maxSizes.current[index + 1]
    ) {
      newSizes[index] = panel1Size;
      newSizes[index + 1] = panel2Size;
      setSizes(newSizes);

      if (direction === "horizontal") {
        onResize?.({ width: panel1Size, height: 0 });
      } else {
        onResize?.({ width: 0, height: panel1Size });
      }
    }
  };

  return (
    <ResizableContext.Provider
      value={{
        direction,
        sizes,
        setSizes,
        containerRef,
        minSizes: minSizes.current,
        maxSizes: maxSizes.current,
        registerPanel,
        isDragging,
        setIsDragging,
      }}
    >
      <div
        ref={containerRef}
        className={cn(
          "relative flex",
          direction === "horizontal" ? "flex-row" : "flex-col",
          className,
        )}
        style={{
          width: direction === "horizontal" ? "100%" : undefined,
          height: direction === "vertical" ? "100%" : undefined,
        }}
      >
        {React.Children.map(children, (child, index) => {
          if (React.isValidElement(child)) {
            if (child.type === ResizablePanel) {
              return React.cloneElement(child as React.ReactElement<any>, {
                ref: (el: HTMLDivElement) => {
                  panelRefs.current[index] = el;
                },
                order: index,
              });
            }
            if (child.type === ResizableHandle) {
              return React.cloneElement(child as React.ReactElement<any>, {
                index: index - 0.5,
                onResize: (delta: number) =>
                  handleResize(Math.floor(index - 0.5), delta),
                className: cn(
                  handleClassName,
                  isDragging && handleActiveClassName,
                ),
              });
            }
          }
          return child;
        })}
      </div>
    </ResizableContext.Provider>
  );
};

/* Panel */
const ResizablePanel = React.forwardRef<HTMLDivElement, ResizablePanelProps>(
  ({ children, className, minSize, maxSize, order = 0 }, ref) => {
    const { direction, sizes, registerPanel } = useResizable();

    React.useEffect(() => {
      registerPanel(order, minSize, maxSize);
    }, [order, minSize, maxSize, registerPanel]);

    const size = sizes[order] || 0;

    return (
      <div
        ref={ref}
        className={cn(
          "overflow-auto",
          direction === "horizontal" ? "h-full" : "w-full",
          className,
        )}
        style={{
          [direction === "horizontal" ? "width" : "height"]: size,
          flexShrink: 0,
        }}
      >
        {children}
      </div>
    );
  },
);
ResizablePanel.displayName = "ResizablePanel";

/* Handle */
const ResizableHandle: React.FC<
  ResizableHandleProps & {
    index?: number;
    onResize?: (delta: number) => void;
  }
> = ({
  className,
  withHandle = false,
  disabled = false,

  onResize,
}) => {
  const { direction, setIsDragging } = useResizable();
  const handleRef = React.useRef<HTMLDivElement>(null);
  const startPos = React.useRef({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    if (disabled) return;

    e.preventDefault();
    startPos.current = { x: e.clientX, y: e.clientY };
    setIsDragging(true);

    const handleMouseMove = (e: MouseEvent) => {
      const delta =
        direction === "horizontal"
          ? e.clientX - startPos.current.x
          : e.clientY - startPos.current.y;

      onResize?.(delta);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  return (
    <div
      ref={handleRef}
      onMouseDown={handleMouseDown}
      className={cn(
        "relative z-10",
        direction === "horizontal"
          ? "cursor-col-resize w-1 hover:w-1.5"
          : "cursor-row-resize h-1 hover:h-1.5",
        "bg-transparent hover:bg-primary/20 transition-all",
        "flex items-center justify-center",
        disabled && "pointer-events-none opacity-50",
        className,
      )}
    >
      {withHandle && (
        <div
          className={cn(
            "rounded-full bg-gray-300",
            direction === "horizontal" ? "h-8 w-0.5" : "w-8 h-0.5",
          )}
        />
      )}
    </div>
  );
};

export { Resizable, ResizablePanel, ResizableHandle };
