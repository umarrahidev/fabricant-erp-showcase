import * as React from "react";
import { cn } from "../../lib/utils";

/* Types */
interface ScrollAreaProps {
  children: React.ReactNode;
  className?: string;
  viewportClassName?: string;
  scrollbarClassName?: string;
  thumbClassName?: string;
  orientation?: "vertical" | "horizontal" | "both";
  type?: "auto" | "always" | "scroll" | "hover";
  scrollHideDelay?: number;
  onScroll?: (event: React.UIEvent<HTMLDivElement>) => void;
}

interface ScrollBarProps {
  orientation: "vertical" | "horizontal";
  className?: string;
  thumbClassName?: string;
  type?: ScrollAreaProps["type"];
  scrollHideDelay?: number;
}

interface ScrollAreaViewportProps {
  children: React.ReactNode;
  className?: string;
  onScroll?: (event: React.UIEvent<HTMLDivElement>) => void;
}

/* Context */
interface ScrollAreaContextValue {
  viewportRef: React.RefObject<HTMLDivElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
  verticalBarRef: React.RefObject<HTMLDivElement | null>;
  horizontalBarRef: React.RefObject<HTMLDivElement | null>;
  isScrolling: boolean;
  setIsScrolling: (scrolling: boolean) => void;
}

const ScrollAreaContext = React.createContext<ScrollAreaContextValue | null>(
  null,
);

const useScrollArea = () => {
  const context = React.useContext(ScrollAreaContext);
  if (!context) {
    throw new Error("useScrollArea must be used within a ScrollArea");
  }
  return context;
};

/* Root */
const ScrollArea: React.FC<ScrollAreaProps> = ({
  children,
  className,
  viewportClassName,
  scrollbarClassName,
  thumbClassName,
  orientation = "both",
  type = "auto",
  scrollHideDelay = 600,
  onScroll,
}) => {
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const verticalBarRef = React.useRef<HTMLDivElement>(null);
  const horizontalBarRef = React.useRef<HTMLDivElement>(null);
  const [isScrolling, setIsScrolling] = React.useState(false);

  return (
    <ScrollAreaContext.Provider
      value={{
        viewportRef,
        contentRef,
        verticalBarRef,
        horizontalBarRef,
        isScrolling,
        setIsScrolling,
      }}
    >
      <div
        className={cn("relative overflow-hidden", className)}
        style={{
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        <ScrollAreaViewport className={viewportClassName} onScroll={onScroll}>
          {children}
        </ScrollAreaViewport>

        {orientation !== "horizontal" && (
          <ScrollBar
            orientation="vertical"
            className={scrollbarClassName}
            thumbClassName={thumbClassName}
            type={type}
            scrollHideDelay={scrollHideDelay}
          />
        )}

        {orientation !== "vertical" && (
          <ScrollBar
            orientation="horizontal"
            className={scrollbarClassName}
            thumbClassName={thumbClassName}
            type={type}
            scrollHideDelay={scrollHideDelay}
          />
        )}
      </div>
    </ScrollAreaContext.Provider>
  );
};

/* Viewport */
const ScrollAreaViewport: React.FC<ScrollAreaViewportProps> = ({
  children,
  className,
  onScroll,
}) => {
  const { viewportRef, contentRef, setIsScrolling } = useScrollArea();
  const scrollTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setIsScrolling(true);

    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    scrollTimeoutRef.current = setTimeout(() => {
      setIsScrolling(false);
    }, 150);

    onScroll?.(e);
  };

  return (
    <div
      ref={viewportRef}
      onScroll={handleScroll}
      className={cn(
        "h-full w-full overflow-auto",
        "[&::-webkit-scrollbar]:hidden",
        className,
      )}
      style={{
        scrollbarWidth: "none",
        msOverflowStyle: "none",
      }}
    >
      <div ref={contentRef} className="min-w-fit min-h-fit">
        {children}
      </div>
    </div>
  );
};

/* ScrollBar */
const ScrollBar: React.FC<ScrollBarProps> = ({
  orientation,
  className,
  thumbClassName,
  type = "auto",
  scrollHideDelay = 600,
}) => {
  const { viewportRef, contentRef, isScrolling } = useScrollArea();
  const [thumbSize, setThumbSize] = React.useState(0);
  const [thumbPosition, setThumbPosition] = React.useState(0);
  const [isVisible, setIsVisible] = React.useState(type === "always");
  const [isDragging, setIsDragging] = React.useState(false);
  const hideTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const thumbRef = React.useRef<HTMLDivElement>(null);
  const barRef = React.useRef<HTMLDivElement>(null);

  const isVertical = orientation === "vertical";

  React.useEffect(() => {
    const updateThumb = () => {
      if (!viewportRef.current || !contentRef.current) return;

      const viewport = viewportRef.current;
      const content = contentRef.current;

      if (isVertical) {
        const viewportHeight = viewport.clientHeight;
        const contentHeight = content.scrollHeight;
        const scrollTop = viewport.scrollTop;

        if (contentHeight > viewportHeight) {
          const thumbHeight = (viewportHeight / contentHeight) * viewportHeight;
          const maxScroll = contentHeight - viewportHeight;
          const thumbTop =
            (scrollTop / maxScroll) * (viewportHeight - thumbHeight);

          setThumbSize(thumbHeight);
          setThumbPosition(thumbTop);
          setIsVisible(true);
        } else {
          setThumbSize(0);
          setIsVisible(false);
        }
      } else {
        const viewportWidth = viewport.clientWidth;
        const contentWidth = content.scrollWidth;
        const scrollLeft = viewport.scrollLeft;

        if (contentWidth > viewportWidth) {
          const thumbWidth = (viewportWidth / contentWidth) * viewportWidth;
          const maxScroll = contentWidth - viewportWidth;
          const thumbLeft =
            (scrollLeft / maxScroll) * (viewportWidth - thumbWidth);

          setThumbSize(thumbWidth);
          setThumbPosition(thumbLeft);
          setIsVisible(true);
        } else {
          setThumbSize(0);
          setIsVisible(false);
        }
      }
    };

    updateThumb();

    const viewport = viewportRef.current;
    if (viewport) {
      viewport.addEventListener("scroll", updateThumb);
      window.addEventListener("resize", updateThumb);

      const observer = new ResizeObserver(updateThumb);
      observer.observe(viewport);
      if (contentRef.current) {
        observer.observe(contentRef.current);
      }

      return () => {
        viewport.removeEventListener("scroll", updateThumb);
        window.removeEventListener("resize", updateThumb);
        observer.disconnect();
      };
    }
  }, [isVertical, viewportRef, contentRef]);

  React.useEffect(() => {
    if (type === "auto") {
      if (isScrolling) {
        setIsVisible(true);

        if (hideTimeoutRef.current) {
          clearTimeout(hideTimeoutRef.current);
        }

        hideTimeoutRef.current = setTimeout(() => {
          setIsVisible(false);
        }, scrollHideDelay);
      }
    }
  }, [isScrolling, type, scrollHideDelay]);

  React.useEffect(() => {
    if (type === "hover") {
      const bar = barRef.current;

      const handleMouseEnter = () => setIsVisible(true);
      const handleMouseLeave = () => setIsVisible(false);

      bar?.addEventListener("mouseenter", handleMouseEnter);
      bar?.addEventListener("mouseleave", handleMouseLeave);

      return () => {
        bar?.removeEventListener("mouseenter", handleMouseEnter);
        bar?.removeEventListener("mouseleave", handleMouseLeave);
      };
    }
  }, [type]);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);

    const startPos = isVertical ? e.clientY : e.clientX;
    const startThumbPos = thumbPosition;

    const handleMouseMove = (e: MouseEvent) => {
      if (!viewportRef.current || !contentRef.current) return;

      const currentPos = isVertical ? e.clientY : e.clientX;
      const delta = currentPos - startPos;

      const viewportSize = isVertical
        ? viewportRef.current.clientHeight
        : viewportRef.current.clientWidth;
      const contentSize = isVertical
        ? contentRef.current.scrollHeight
        : contentRef.current.scrollWidth;
      const scrollSize = contentSize - viewportSize;
      const thumbTrackSize = viewportSize - thumbSize;

      const newThumbPosition = Math.min(
        Math.max(0, startThumbPos + delta),
        thumbTrackSize,
      );

      const scrollPosition = (newThumbPosition / thumbTrackSize) * scrollSize;

      if (isVertical) {
        viewportRef.current.scrollTop = scrollPosition;
      } else {
        viewportRef.current.scrollLeft = scrollPosition;
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  if (!isVisible) return null;

  return (
    <div
      ref={barRef}
      className={cn(
        "absolute rounded-full bg-gray-200/50",
        isVertical
          ? "right-1 top-1 bottom-1 w-2"
          : "bottom-1 left-1 right-1 h-2",
        isDragging && "bg-gray-300/50",
        className,
      )}
    >
      <div
        ref={thumbRef}
        onMouseDown={handleMouseDown}
        className={cn(
          "relative rounded-full bg-gray-400/50 hover:bg-gray-500/50",
          "cursor-pointer transition-all",
          isDragging && "bg-gray-500/50",
          thumbClassName,
        )}
        style={{
          [isVertical ? "height" : "width"]: thumbSize,
          [isVertical ? "top" : "left"]: thumbPosition,
          position: "absolute",
        }}
      />
    </div>
  );
};

export { ScrollArea, ScrollAreaViewport, ScrollBar };
