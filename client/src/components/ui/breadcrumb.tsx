import * as React from "react";
import { ChevronRight, MoreHorizontal } from "lucide-react";
import { cn } from "../../lib/utils";

/* Types */
interface BreadcrumbProps {
  children: React.ReactNode;

  className?: string;
}

interface BreadcrumbListProps {
  children: React.ReactNode;
  className?: string;
}

interface BreadcrumbItemProps {
  children: React.ReactNode;
  className?: string;
}

interface BreadcrumbLinkProps {
  href?: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

interface BreadcrumbPageProps {
  children: React.ReactNode;
  className?: string;
}

interface BreadcrumbSeparatorProps {
  children?: React.ReactNode;
  className?: string;
}

interface BreadcrumbEllipsisProps {
  className?: string;
}

/* Root */
const Breadcrumb: React.FC<BreadcrumbProps> = ({ children, className }) => {
  const childrenArray = React.Children.toArray(children);
  const items = childrenArray.filter(
    (child) => React.isValidElement(child) && child.type === BreadcrumbList,
  );

  return (
    <nav className={cn("relative", className)} aria-label="breadcrumb">
      {items}
    </nav>
  );
};

/* List */
const BreadcrumbList: React.FC<BreadcrumbListProps> = ({
  className,
  children,
}) => {
  const childrenArray = React.Children.toArray(children);
  const items = childrenArray.filter(
    (child) => React.isValidElement(child) && child.type === BreadcrumbItem,
  );

  return (
    <ol
      className={cn(
        "flex flex-wrap items-center gap-1.5 break-words text-sm text-gray-500",
        className,
      )}
    >
      {items.map((item, index) => (
        <React.Fragment key={index}>
          {index > 0 && <BreadcrumbSeparator />}
          {item}
        </React.Fragment>
      ))}
    </ol>
  );
};

/* Item */
const BreadcrumbItem: React.FC<BreadcrumbItemProps> = ({
  className,
  children,
}) => {
  return (
    <li className={cn("inline-flex items-center gap-1.5", className)}>
      {children}
    </li>
  );
};

/* Link */
const BreadcrumbLink: React.FC<BreadcrumbLinkProps> = ({
  href,
  children,
  className,
  onClick,
}) => {
  const Comp = href ? "a" : "span";

  return (
    <Comp
      href={href}
      className={cn(
        "transition-colors hover:text-gray-700",
        href && "cursor-pointer",
        !href && "text-gray-900 font-medium",
        className,
      )}
      onClick={onClick}
    >
      {children}
    </Comp>
  );
};

/* Page */
const BreadcrumbPage: React.FC<BreadcrumbPageProps> = ({
  className,
  children,
}) => {
  return (
    <span
      className={cn("text-gray-900 font-medium", className)}
      aria-current="page"
    >
      {children}
    </span>
  );
};

/* Separator */
const BreadcrumbSeparator: React.FC<BreadcrumbSeparatorProps> = ({
  children,
  className,
}) => {
  return (
    <li className={cn("[&>svg]:size-3.5", className)} aria-hidden="true">
      {children || <ChevronRight className="h-4 w-4" />}
    </li>
  );
};

/* Ellipsis */
const BreadcrumbEllipsis: React.FC<BreadcrumbEllipsisProps> = ({
  className,
}) => {
  return (
    <span
      className={cn("flex h-9 w-9 items-center justify-center", className)}
      aria-label="More"
    >
      <MoreHorizontal className="h-4 w-4" />
    </span>
  );
};

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
};
