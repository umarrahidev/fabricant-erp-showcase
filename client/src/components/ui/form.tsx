import * as React from "react";
import { cn } from "../../lib/utils";

/* Types */
interface FormProps extends React.FormHTMLAttributes<HTMLFormElement> {
  children: React.ReactNode;
  onSubmit?: (event: React.FormEvent<HTMLFormElement>) => void;
}

interface FormFieldProps {
  name: string;
  children: React.ReactNode;
  className?: string;
}

interface FormItemProps {
  children: React.ReactNode;
  className?: string;
}

interface FormLabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  children: React.ReactNode;
  required?: boolean;
}

interface FormControlProps {
  children: React.ReactNode;
  className?: string;
}

interface FormDescriptionProps {
  children: React.ReactNode;
  className?: string;
}

interface FormMessageProps {
  children?: React.ReactNode;
  className?: string;
}

interface FormSubmitProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

/* Context */
interface FormContextValue {
  name: string;
  errors?: Record<string, string>;
  touched?: Record<string, boolean>;
  onFieldChange?: (name: string, value: any) => void;
}

interface FormFieldContextValue {
  name: string;
  isDirty: boolean;
  isTouched: boolean;
  error?: string;
}

const FormContext = React.createContext<FormContextValue | null>(null);
const FormFieldContext = React.createContext<FormFieldContextValue | null>(
  null,
);

const useFormField = () => {
  const fieldContext = React.useContext(FormFieldContext);
  const formContext = React.useContext(FormContext);

  if (!fieldContext) {
    throw new Error("useFormField must be used within a FormField");
  }

  return {
    ...fieldContext,
    form: formContext,
  };
};

/* Root */
const Form: React.FC<FormProps> = ({ className, children, ...props }) => {
  const [errors] = React.useState<Record<string, string>>({});
  const [touched] = React.useState<Record<string, boolean>>({});

  const handleFieldChange = (name: string, value: any) => {
    // Form validation logic can be added here
    console.log(`Field ${name} changed to:`, value);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    props.onSubmit?.(e);
  };

  return (
    <FormContext.Provider
      value={{
        name: "form",
        errors,
        touched,
        onFieldChange: handleFieldChange,
      }}
    >
      <form
        className={cn("space-y-6", className)}
        {...props}
        onSubmit={handleSubmit}
      >
        {children}
      </form>
    </FormContext.Provider>
  );
};

/* Field */
const FormField: React.FC<FormFieldProps> = ({ name, children, className }) => {
  const [isDirty] = React.useState(false);
  const [isTouched] = React.useState(false);

  return (
    <FormFieldContext.Provider value={{ name, isDirty, isTouched }}>
      <div className={cn("space-y-2", className)}>{children}</div>
    </FormFieldContext.Provider>
  );
};

/* Item */
const FormItem: React.FC<FormItemProps> = ({ className, children }) => {
  return <div className={cn("space-y-2", className)}>{children}</div>;
};

/* Label */
const FormLabel: React.FC<FormLabelProps> = ({
  className,
  children,
  required = false,
  ...props
}) => {
  return (
    <label
      className={cn(
        "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
        className,
      )}
      {...props}
    >
      {children}
      {required && <span className="ml-1 text-red-500">*</span>}
    </label>
  );
};

/* Control */
const FormControl: React.FC<FormControlProps> = ({ className, children }) => {
  const { error } = useFormField();

  return (
    <div className={cn("relative", error && "text-red-500", className)}>
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(
            child as React.ReactElement<{ className?: string }>,
            {
              className: cn(
                (child as React.ReactElement<{ className?: string }>).props
                  .className,
                error && "border-red-500 focus:ring-red-500",
              ),
            },
          );
        }
        return child;
      })}
    </div>
  );
};

/* Description */
const FormDescription: React.FC<FormDescriptionProps> = ({
  className,
  children,
}) => {
  return <p className={cn("text-sm text-gray-500", className)}>{children}</p>;
};

/* Message */
const FormMessage: React.FC<FormMessageProps> = ({ className, children }) => {
  const { error } = useFormField();

  if (!error && !children) return null;

  return (
    <p className={cn("text-sm font-medium text-red-500", className)}>
      {children || error}
    </p>
  );
};

/* Submit */
const FormSubmit: React.FC<FormSubmitProps> = ({
  className,
  children,
  ...props
}) => {
  return (
    <button
      type="submit"
      className={cn(
        "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white",
        "hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
};

export {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  FormSubmit,
};
