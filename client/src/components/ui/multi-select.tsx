// // client/src/components/ui/multi-select.tsx
// import * as React from "react"
// import { X, ChevronDown } from "lucide-react"
// import { cn } from "../../lib/utils"

// interface Option {
//   label: string
//   value: string
// }

// interface MultiSelectProps {
//   options: Option[]
//   value?: string[]
//   onChange?: (value: string[]) => void
// }

// export default function MultiSelect({
//   options,
//   value = [],
//   onChange
// }: MultiSelectProps) {

//   const [open, setOpen] = React.useState(false)

//   const toggle = (val: string) => {

//     let updated = [...value]

//     if (value.includes(val)) {
//       updated = updated.filter(v => v !== val)
//     } else {
//       updated.push(val)
//     }

//     onChange?.(updated)
//   }

//   return (
//     <div className="relative w-full">

//       <div
//         onClick={()=>setOpen(!open)}
//         className="flex flex-wrap items-center gap-2 border border-border rounded-lg px-3 py-2 bg-gray-50 cursor-pointer"
//       >

//         {value.map(v => {
//           const opt = options.find(o=>o.value===v)
//           if(!opt) return null

//           return (
//             <span
//               key={v}
//               className="flex items-center gap-1 bg-primary/10 text-primary px-2 py-1 rounded text-xs"
//             >
//               {opt.label}

//               <X
//                 className="h-3 w-3 cursor-pointer"
//                 onClick={(e)=>{
//                   e.stopPropagation()
//                   toggle(v)
//                 }}
//               />
//             </span>
//           )
//         })}

//         <ChevronDown className="ml-auto h-4 w-4" />

//       </div>

//       {open && (
//         <ul className="absolute z-50 mt-2 w-full border border-border rounded-lg bg-background shadow-md">

//           {options.map(opt => {

//             const active = value.includes(opt.value)

//             return (
//               <li
//                 key={opt.value}
//                 onClick={()=>toggle(opt.value)}
//                 className={cn(
//                   "px-3 py-2 text-sm cursor-pointer hover:bg-muted",
//                   active && "bg-primary/10 text-primary"
//                 )}
//               >
//                 {opt.label}
//               </li>
//             )
//           })}

//         </ul>
//       )}
//     </div>
//   )
// }

// client/src/components/ui/multi-select.tsx
import * as React from "react";
import { X, ChevronDown, Search, Check } from "lucide-react";
import { cn } from "../../lib/utils";

/* Types */

interface Option {
  label: string;
  value: string;
}

interface MultiSelectProps {
  options: Option[];
  value?: string[];
  defaultValue?: string[];
  placeholder?: string;
  onChange?: (value: string[]) => void;
  className?: string;
}

/* MultiSelect Component */

export default function MultiSelect({
  options,
  value,
  defaultValue,
  placeholder = "Select options",
  onChange,
  className,
}: MultiSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [internalValue, setInternalValue] = React.useState<string[]>(defaultValue || []);
  const ref = React.useRef<HTMLDivElement>(null);

  const selectedValues = value ?? internalValue;

  const filteredOptions = options.filter(opt =>
    opt.label.toLowerCase().includes(search.toLowerCase())
  );

  const toggleOption = (optionValue: string) => {
    let updated: string[];
    
    if (selectedValues.includes(optionValue)) {
      updated = selectedValues.filter(v => v !== optionValue);
    } else {
      updated = [...selectedValues, optionValue];
    }
    
    if (value === undefined) {
      setInternalValue(updated);
    }
    onChange?.(updated);
  };

  const removeOption = (optionValue: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = selectedValues.filter(v => v !== optionValue);
    
    if (value === undefined) {
      setInternalValue(updated);
    }
    onChange?.(updated);
  };

  const getSelectedLabels = () => {
    return selectedValues
      .map(v => options.find(opt => opt.value === v)?.label)
      .filter(Boolean);
  };

  /* Close on outside click */
  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={ref} className={cn("relative w-full", className)}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          "flex w-full min-h-11 items-center justify-between rounded-lg border border-input bg-gray-50 px-3 py-2 text-sm",
          "focus:outline-none focus:ring-2 focus:ring-primary",
          "transition-all duration-200",
          "cursor-pointer"
        )}
      >
        <div className="flex flex-wrap gap-1.5 flex-1">
          {selectedValues.length === 0 ? (
            <span className="text-muted-foreground">{placeholder}</span>
          ) : (
            getSelectedLabels().map((label, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 bg-primary/10 text-primary px-2 py-0.5 rounded text-xs font-medium"
              >
                {label}
                <X
                  className="h-3 w-3 cursor-pointer hover:text-red-500 transition-colors"
                  onClick={(e) => removeOption(selectedValues[idx], e)}
                />
              </span>
            ))
          )}
        </div>
        
        <ChevronDown
          className={cn(
            "h-4 w-4 opacity-70 transition-transform duration-200 ml-2 flex-shrink-0",
            open && "rotate-180"
          )}
        />
      </button>

      {/* Dropdown Content */}
      {open && (
        <div className="absolute z-[100] mt-2 w-full rounded-lg border border-border bg-background shadow-md animate-in fade-in zoom-in-95">
          {/* Search Input */}
          <div className="flex items-center gap-2 border-b border-border px-3 py-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              placeholder="Search options..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
          </div>

          {/* Options List */}
          <ul className="max-h-60 overflow-auto py-1">
            {filteredOptions.length === 0 && (
              <li className="px-3 py-2 text-sm text-muted-foreground text-center">
                No results found
              </li>
            )}

            {filteredOptions.map((option) => {
              const isSelected = selectedValues.includes(option.value);

              return (
                <li
                  key={option.value}
                  onClick={() => toggleOption(option.value)}
                  className={cn(
                    "flex cursor-pointer items-center justify-between px-3 py-2 text-sm",
                    "hover:bg-muted transition-colors duration-150",
                    isSelected && "bg-primary/10 text-primary"
                  )}
                >
                  <span className="flex-1">{option.label}</span>
                  {isSelected && <Check className="h-4 w-4 ml-2" />}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}