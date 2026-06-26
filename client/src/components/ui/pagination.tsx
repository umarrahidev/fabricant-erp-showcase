import * as React from "react";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { cn } from "../../lib/utils";

/* Types */
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
  siblingCount?: number;
  showFirstLast?: boolean;
  showPrevNext?: boolean;
  showEdges?: boolean;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "outline" | "ghost";
}

interface PaginationContentProps {
  children: React.ReactNode;
  className?: string;
}

interface PaginationItemProps {
  children: React.ReactNode;
  className?: string;
  active?: boolean;
}

interface PaginationLinkProps {
  children?: React.ReactNode;
  className?: string;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  active?: boolean;
  "aria-current"?: React.AriaAttributes["aria-current"];
}

interface PaginationEllipsisProps {
  className?: string;
}

interface PaginationPreviousProps {
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
}

interface PaginationNextProps {
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
}

interface PaginationFirstProps {
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
}

interface PaginationLastProps {
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
}

/* Size styles */
const sizeStyles = {
  sm: "h-8 w-8 text-sm",
  md: "h-10 w-10 text-base",
  lg: "h-12 w-12 text-lg",
};

const variantStyles = {
  default: "border border-gray-300 bg-white hover:bg-gray-100",
  outline: "border border-gray-300 bg-transparent hover:bg-gray-100",
  ghost: "border-transparent hover:bg-gray-100",
};

/* Utility function to generate page numbers */
const generatePagination = (
  currentPage: number,
  totalPages: number,
  siblingCount: number = 1,
) => {
  const totalNumbers = siblingCount * 2 + 3; // siblings + current + first + last
  const totalBlocks = totalNumbers + 2; // +2 for ellipsis blocks

  if (totalPages <= totalBlocks) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const leftSiblingIndex = Math.max(currentPage - siblingCount, 1);
  const rightSiblingIndex = Math.min(currentPage + siblingCount, totalPages);

  const shouldShowLeftEllipsis = leftSiblingIndex > 2;
  const shouldShowRightEllipsis = rightSiblingIndex < totalPages - 1;

  if (!shouldShowLeftEllipsis && shouldShowRightEllipsis) {
    const leftRange = Array.from(
      { length: 3 + 2 * siblingCount },
      (_, i) => i + 1,
    );
    return [...leftRange, "ellipsis", totalPages];
  }

  if (shouldShowLeftEllipsis && !shouldShowRightEllipsis) {
    const rightRange = Array.from(
      { length: 3 + 2 * siblingCount },
      (_, i) => totalPages - (3 + 2 * siblingCount) + i + 1,
    );
    return [1, "ellipsis", ...rightRange];
  }

  if (shouldShowLeftEllipsis && shouldShowRightEllipsis) {
    const middleRange = Array.from(
      { length: rightSiblingIndex - leftSiblingIndex + 1 },
      (_, i) => leftSiblingIndex + i,
    );
    return [1, "ellipsis", ...middleRange, "ellipsis", totalPages];
  }

  return [];
};

/* Root */
const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  className,
  siblingCount = 1,
  showFirstLast = true,
  showPrevNext = true,

  size = "md",
  variant = "default",
}) => {
  const pages = generatePagination(currentPage, totalPages, siblingCount);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      onPageChange(page);
    }
  };

  return (
    <nav
      role="navigation"
      aria-label="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
    >
      <PaginationContent>
        {showFirstLast && (
          <PaginationItem>
            <PaginationFirst
              onClick={() => handlePageChange(1)}
              disabled={currentPage === 1}
              size={size}
              variant={variant}
            />
          </PaginationItem>
        )}

        {showPrevNext && (
          <PaginationItem>
            <PaginationPrevious
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              size={size}
              variant={variant}
            />
          </PaginationItem>
        )}

        {pages.map((page, index) => {
          if (page === "ellipsis") {
            return (
              <PaginationItem key={`ellipsis-${index}`}>
                <PaginationEllipsis />
              </PaginationItem>
            );
          }

          return (
            <PaginationItem key={page} active={page === currentPage}>
              <PaginationLink
                onClick={() => handlePageChange(page as number)}
                active={page === currentPage}
                size={size}
                variant={variant}
              >
                {page}
              </PaginationLink>
            </PaginationItem>
          );
        })}

        {showPrevNext && (
          <PaginationItem>
            <PaginationNext
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              size={size}
              variant={variant}
            />
          </PaginationItem>
        )}

        {showFirstLast && (
          <PaginationItem>
            <PaginationLast
              onClick={() => handlePageChange(totalPages)}
              disabled={currentPage === totalPages}
              size={size}
              variant={variant}
            />
          </PaginationItem>
        )}
      </PaginationContent>
    </nav>
  );
};

/* Content */
const PaginationContent: React.FC<PaginationContentProps> = ({
  className,
  children,
}) => {
  return (
    <ul className={cn("flex flex-row items-center gap-1", className)}>
      {children}
    </ul>
  );
};

/* Item */
const PaginationItem: React.FC<PaginationItemProps> = ({
  className,
  children,
  active = false,
}) => {
  return (
    <li className={cn("", className)} data-active={active}>
      {children}
    </li>
  );
};

/* Link */
const PaginationLink: React.FC<
  PaginationLinkProps & {
    size?: "sm" | "md" | "lg";
    variant?: "default" | "outline" | "ghost";
  }
> = ({
  className,
  children,
  href,
  onClick,
  disabled = false,
  active = false,
  size = "md",
  variant = "default",
  ...props
}) => {
  const Comp = href && !disabled ? "a" : "button";

  return (
    <Comp
      href={disabled ? undefined : href}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors",
        sizeStyles[size],
        variantStyles[variant],
        active && "bg-primary text-white hover:bg-primary/90 border-primary",
        disabled && "pointer-events-none opacity-50",
        className,
      )}
      aria-current={active ? "page" : undefined}
      aria-disabled={disabled}
      {...props}
    >
      {children}
    </Comp>
  );
};

/* Ellipsis */
const PaginationEllipsis: React.FC<PaginationEllipsisProps> = ({
  className,
}) => {
  return (
    <span
      aria-hidden
      className={cn(
        "flex h-10 w-10 items-center justify-center rounded-md text-sm",
        className,
      )}
    >
      <MoreHorizontal className="h-4 w-4" />
      <span className="sr-only">More pages</span>
    </span>
  );
};

/* Previous */
const PaginationPrevious: React.FC<
  PaginationPreviousProps & {
    size?: "sm" | "md" | "lg";
    variant?: "default" | "outline" | "ghost";
  }
> = ({
  className,
  onClick,
  disabled = false,
  size = "md",
  variant = "default",
}) => {
  return (
    <PaginationLink
      onClick={onClick}
      disabled={disabled}
      size={size}
      variant={variant}
      className={cn("gap-1 pl-2.5", className)}
      aria-label="Go to previous page"
    >
      <ChevronLeft className="h-4 w-4" />
      <span>Previous</span>
    </PaginationLink>
  );
};

/* Next */
const PaginationNext: React.FC<
  PaginationNextProps & {
    size?: "sm" | "md" | "lg";
    variant?: "default" | "outline" | "ghost";
  }
> = ({
  className,
  onClick,
  disabled = false,
  size = "md",
  variant = "default",
}) => {
  return (
    <PaginationLink
      onClick={onClick}
      disabled={disabled}
      size={size}
      variant={variant}
      className={cn("gap-1 pr-2.5", className)}
      aria-label="Go to next page"
    >
      <span>Next</span>
      <ChevronRight className="h-4 w-4" />
    </PaginationLink>
  );
};

/* First */
const PaginationFirst: React.FC<
  PaginationFirstProps & {
    size?: "sm" | "md" | "lg";
    variant?: "default" | "outline" | "ghost";
  }
> = ({
  className,
  onClick,
  disabled = false,
  size = "md",
  variant = "default",
}) => {
  return (
    <PaginationLink
      onClick={onClick}
      disabled={disabled}
      size={size}
      variant={variant}
      className={cn("gap-1 pl-2.5", className)}
      aria-label="Go to first page"
    >
      <ChevronLeft className="h-4 w-4" />
      <ChevronLeft className="h-4 w-4 -ml-2" />
      <span className="sr-only">First</span>
    </PaginationLink>
  );
};

/* Last */
const PaginationLast: React.FC<
  PaginationLastProps & {
    size?: "sm" | "md" | "lg";
    variant?: "default" | "outline" | "ghost";
  }
> = ({
  className,
  onClick,
  disabled = false,
  size = "md",
  variant = "default",
}) => {
  return (
    <PaginationLink
      onClick={onClick}
      disabled={disabled}
      size={size}
      variant={variant}
      className={cn("gap-1 pr-2.5", className)}
      aria-label="Go to last page"
    >
      <ChevronRight className="h-4 w-4" />
      <ChevronRight className="h-4 w-4 -ml-2" />
      <span className="sr-only">Last</span>
    </PaginationLink>
  );
};

export {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationEllipsis,
  PaginationPrevious,
  PaginationNext,
  PaginationFirst,
  PaginationLast,
};
