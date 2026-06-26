import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../lib/utils";

/* Types */
interface CarouselProps {
  children: React.ReactNode;
  className?: string;
  opts?: {
    startIndex?: number;
    loop?: boolean;
    autoplay?: boolean;
    autoplayInterval?: number;
  };
}

interface CarouselContentProps {
  children: React.ReactNode;
  className?: string;
}

interface CarouselItemProps {
  children: React.ReactNode;
  className?: string;
}

interface CarouselPreviousProps {
  className?: string;
}

interface CarouselNextProps {
  className?: string;
}

interface CarouselDotsProps {
  className?: string;
}

/* Context */
interface CarouselContextValue {
  currentIndex: number;
  totalItems: number;
  scrollTo: (index: number) => void;
  scrollPrev: () => void;
  scrollNext: () => void;
  canScrollPrev: boolean;
  canScrollNext: boolean;
}

const CarouselContext = React.createContext<CarouselContextValue | null>(null);

const useCarousel = () => {
  const context = React.useContext(CarouselContext);
  if (!context) {
    throw new Error("useCarousel must be used within a Carousel");
  }
  return context;
};

/* Root */
const Carousel: React.FC<CarouselProps> = ({ 
  children, 
  className, 
  opts = {} 
}) => {
  const { 
    startIndex = 0, 
    loop = false, 
    autoplay = false, 
    autoplayInterval = 3000 
  } = opts;

  const [currentIndex, setCurrentIndex] = React.useState(startIndex);
  const totalItems = React.Children.count(children);
  const contentRef = React.useRef<HTMLDivElement>(null);

  const canScrollPrev = loop ? true : currentIndex > 0;
  const canScrollNext = loop ? true : currentIndex < totalItems - 1;

  const scrollTo = (index: number) => {
    if (index < 0 || index >= totalItems) return;
    setCurrentIndex(index);
    
    if (contentRef.current) {
      const scrollAmount = index * contentRef.current.offsetWidth;
      contentRef.current.scrollTo({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const scrollPrev = () => {
    if (canScrollPrev) {
      const newIndex = loop && currentIndex === 0 ? totalItems - 1 : currentIndex - 1;
      scrollTo(newIndex);
    }
  };

  const scrollNext = () => {
    if (canScrollNext) {
      const newIndex = loop && currentIndex === totalItems - 1 ? 0 : currentIndex + 1;
      scrollTo(newIndex);
    }
  };

  React.useEffect(() => {
    if (!autoplay) return;

    const interval = setInterval(() => {
      scrollNext();
    }, autoplayInterval);

    return () => clearInterval(interval);
  }, [autoplay, autoplayInterval, currentIndex]);

  return (
    <CarouselContext.Provider value={{
      currentIndex,
      totalItems,
      scrollTo,
      scrollPrev,
      scrollNext,
      canScrollPrev,
      canScrollNext,
    }}>
      <div className={cn("relative", className)}>
        {children}
      </div>
    </CarouselContext.Provider>
  );
};

/* Content */
const CarouselContent: React.FC<CarouselContentProps> = ({ className, children }) => {
  const { currentIndex } = useCarousel();
  const contentRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (contentRef.current) {
      const scrollAmount = currentIndex * contentRef.current.offsetWidth;
      contentRef.current.scrollTo({ left: scrollAmount, behavior: 'smooth' });
    }
  }, [currentIndex]);

  return (
    <div 
      ref={contentRef}
      className={cn("overflow-hidden", className)}
    >
      <div className="flex -ml-4">
        {React.Children.map(children, (child) => (
          <div className="pl-4 min-w-0 flex-[0_0_100%]">
            {child}
          </div>
        ))}
      </div>
    </div>
  );
};

/* Item */
const CarouselItem: React.FC<CarouselItemProps> = ({ className, children }) => {
  return (
    <div className={cn("", className)}>
      {children}
    </div>
  );
};

/* Previous Button */
const CarouselPrevious: React.FC<CarouselPreviousProps> = ({ className }) => {
  const { scrollPrev, canScrollPrev } = useCarousel();

  return (
    <button
      onClick={scrollPrev}
      disabled={!canScrollPrev}
      className={cn(
        "absolute left-2 top-1/2 -translate-y-1/2",
        "h-8 w-8 rounded-full border border-gray-300 bg-white shadow-sm",
        "flex items-center justify-center",
        "hover:bg-gray-100 transition-colors",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        className
      )}
    >
      <ChevronLeft className="h-4 w-4" />
      <span className="sr-only">Previous slide</span>
    </button>
  );
};

/* Next Button */
const CarouselNext: React.FC<CarouselNextProps> = ({ className }) => {
  const { scrollNext, canScrollNext } = useCarousel();

  return (
    <button
      onClick={scrollNext}
      disabled={!canScrollNext}
      className={cn(
        "absolute right-2 top-1/2 -translate-y-1/2",
        "h-8 w-8 rounded-full border border-gray-300 bg-white shadow-sm",
        "flex items-center justify-center",
        "hover:bg-gray-100 transition-colors",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        className
      )}
    >
      <ChevronRight className="h-4 w-4" />
      <span className="sr-only">Next slide</span>
    </button>
  );
};

/* Dots Navigation */
const CarouselDots: React.FC<CarouselDotsProps> = ({ className }) => {
  const { currentIndex, totalItems, scrollTo } = useCarousel();

  return (
    <div className={cn("absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2", className)}>
      {Array.from({ length: totalItems }).map((_, index) => (
        <button
          key={index}
          onClick={() => scrollTo(index)}
          className={cn(
            "h-2 w-2 rounded-full transition-all",
            index === currentIndex 
              ? "bg-primary w-4" 
              : "bg-gray-300 hover:bg-gray-400"
          )}
          aria-label={`Go to slide ${index + 1}`}
        />
      ))}
    </div>
  );
};

export {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  CarouselDots,
};