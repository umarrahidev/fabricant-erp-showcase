import * as React from "react";
import { User } from "lucide-react";
import { cn } from "../../lib/utils";

/* Types */
interface AvatarProps {
  src?: string;
  alt?: string;
  fallback?: React.ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg";
}

interface AvatarImageProps {
  src: string;
  alt?: string;
  onError?: () => void;
  className?: string;
}

interface AvatarFallbackProps {
  children?: React.ReactNode;
  className?: string;
}

/* Context */
const AvatarContext = React.createContext<{
  hasError: boolean;
  setHasError: (error: boolean) => void;
}>({
  hasError: false,
  setHasError: () => {},
});

const sizeClasses = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-12 w-12",
};

/* Root */
const Avatar: React.FC<AvatarProps> = ({ 
  src, 
  alt, 
  fallback, 
  className, 
  size = "md" 
}) => {
  const [hasError, setHasError] = React.useState(false);

  return (
    <AvatarContext.Provider value={{ hasError, setHasError }}>
      <div className={cn("relative flex shrink-0 overflow-hidden rounded-full", sizeClasses[size], className)}>
        {src && !hasError ? (
          <AvatarImage src={src} alt={alt} />
        ) : (
          <AvatarFallback>{fallback || <User className="h-4 w-4" />}</AvatarFallback>
        )}
      </div>
    </AvatarContext.Provider>
  );
};

/* Image */
const AvatarImage: React.FC<AvatarImageProps> = ({ src, alt, onError, className }) => {
  const ctx = React.useContext(AvatarContext);
  const imgRef = React.useRef<HTMLImageElement>(null);

  React.useEffect(() => {
    if (!imgRef.current) return;
    
    const handleError = () => {
      ctx.setHasError(true);
      onError?.();
    };

    imgRef.current.addEventListener("error", handleError);
    return () => imgRef.current?.removeEventListener("error", handleError);
  }, [src]);

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      className={cn("aspect-square h-full w-full object-cover", className)}
    />
  );
};

/* Fallback */
const AvatarFallback: React.FC<AvatarFallbackProps> = ({ children, className }) => {
  return (
    <div className={cn("flex h-full w-full items-center justify-center rounded-full bg-gray-100 text-gray-600", className)}>
      {children}
    </div>
  );
};

export { Avatar, AvatarImage, AvatarFallback };