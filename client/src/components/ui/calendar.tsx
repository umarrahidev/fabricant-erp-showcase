import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../lib/utils";

/* Types */
interface CalendarProps {
  mode?: "single" | "range" | "multiple";
  selected?: Date | Date[] | { from: Date; to: Date } | null;
  onSelect?: (date: Date | Date[] | { from: Date; to: Date } | null) => void;
  month?: Date;
  onMonthChange?: (date: Date) => void;
  disabled?: (date: Date) => boolean;
  className?: string;
  classNames?: {
    day?: string;
    selected?: string;
    today?: string;
    outside?: string;
    disabled?: string;
  };
}

interface CalendarDayProps {
  date: Date;
  isSelected: boolean;
  isToday: boolean;
  isOutside: boolean;
  isDisabled: boolean;
  onClick: () => void;
  classNames?: CalendarProps["classNames"];
}

/* Utilities */
const getDaysInMonth = (date: Date) => {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
};

const getFirstDayOfMonth = (date: Date) => {
  return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
};

const isSameDay = (date1: Date, date2: Date) => {
  return date1.toDateString() === date2.toDateString();
};

const isToday = (date: Date) => {
  return isSameDay(date, new Date());
};

const formatMonth = (date: Date) => {
  return date.toLocaleString('default', { month: 'long', year: 'numeric' });
};

/* Day Component */
const CalendarDay: React.FC<CalendarDayProps> = ({
  date,
  isSelected,
  isToday,
  isOutside,
  isDisabled,
  onClick,
  classNames = {},
}) => {
  return (
    <button
      onClick={onClick}
      disabled={isDisabled}
      className={cn(
        "h-9 w-9 p-0 font-normal aria-selected:opacity-100",
        "rounded-md text-sm transition-colors",
        "hover:bg-primary/10 hover:text-primary",
        "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
        isSelected && (classNames.selected || "bg-primary text-white hover:bg-primary hover:text-white"),
        isToday && !isSelected && (classNames.today || "bg-accent text-accent-foreground"),
        isOutside && (classNames.outside || "text-gray-400 opacity-50"),
        isDisabled && (classNames.disabled || "text-gray-400 opacity-50 cursor-not-allowed hover:bg-transparent"),
        classNames.day
      )}
      aria-selected={isSelected}
      aria-disabled={isDisabled}
    >
      {date.getDate()}
    </button>
  );
};

/* Root */
const Calendar: React.FC<CalendarProps> = ({
  mode = "single",
  selected,
  onSelect,
  month: controlledMonth,
  onMonthChange,
  disabled,
  className,
  classNames,
}) => {
  const [internalMonth, setInternalMonth] = React.useState(controlledMonth || new Date());
  
  const month = controlledMonth || internalMonth;
  
  const handleMonthChange = (newMonth: Date) => {
    setInternalMonth(newMonth);
    onMonthChange?.(newMonth);
  };

  const goToPreviousMonth = () => {
    handleMonthChange(new Date(month.getFullYear(), month.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    handleMonthChange(new Date(month.getFullYear(), month.getMonth() + 1, 1));
  };

  const handleDayClick = (date: Date) => {
    if (disabled?.(date)) return;

    if (mode === "single") {
      onSelect?.(date);
    } else if (mode === "multiple") {
      const currentSelected = (selected as Date[]) || [];
      const isAlreadySelected = currentSelected.some(d => isSameDay(d, date));
      
      if (isAlreadySelected) {
        onSelect?.(currentSelected.filter(d => !isSameDay(d, date)));
      } else {
        onSelect?.([...currentSelected, date]);
      }
    } else if (mode === "range") {
      const range = selected as { from: Date; to: Date } | null;
      
      if (!range || range.from && range.to) {
        onSelect?.({ from: date, to: date });
      } else if (range.from && !range.to) {
        if (date < range.from) {
          onSelect?.({ from: date, to: range.from });
        } else {
          onSelect?.({ from: range.from, to: date });
        }
      }
    }
  };

  const isDateSelected = (date: Date) => {
    if (!selected) return false;
    
    if (mode === "single") {
      return isSameDay(date, selected as Date);
    } else if (mode === "multiple") {
      return (selected as Date[]).some(d => isSameDay(d, date));
    } else if (mode === "range") {
      const range = selected as { from: Date; to: Date };
      if (!range) return false;
      return date >= range.from && date <= range.to;
    }
    
    return false;
  };

  const renderDays = () => {
    const daysInMonth = getDaysInMonth(month);
    const firstDay = getFirstDayOfMonth(month);
    const days = [];

    // Previous month days
    const prevMonth = new Date(month.getFullYear(), month.getMonth() - 1, 1);
    const daysInPrevMonth = getDaysInMonth(prevMonth);
    
    for (let i = firstDay - 1; i >= 0; i--) {
      const date = new Date(prevMonth.getFullYear(), prevMonth.getMonth(), daysInPrevMonth - i);
      days.push(
        <CalendarDay
          key={`prev-${i}`}
          date={date}
          isSelected={isDateSelected(date)}
          isToday={isToday(date)}
          isOutside={true}
          isDisabled={disabled?.(date) || false}
          onClick={() => handleDayClick(date)}
          classNames={classNames}
        />
      );
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(month.getFullYear(), month.getMonth(), i);
      days.push(
        <CalendarDay
          key={`current-${i}`}
          date={date}
          isSelected={isDateSelected(date)}
          isToday={isToday(date)}
          isOutside={false}
          isDisabled={disabled?.(date) || false}
          onClick={() => handleDayClick(date)}
          classNames={classNames}
        />
      );
    }

    // Next month days
    const totalDaysShown = 42; // 6 weeks
    const remainingDays = totalDaysShown - days.length;
    const nextMonth = new Date(month.getFullYear(), month.getMonth() + 1, 1);
    
    for (let i = 1; i <= remainingDays; i++) {
      const date = new Date(nextMonth.getFullYear(), nextMonth.getMonth(), i);
      days.push(
        <CalendarDay
          key={`next-${i}`}
          date={date}
          isSelected={isDateSelected(date)}
          isToday={isToday(date)}
          isOutside={true}
          isDisabled={disabled?.(date) || false}
          onClick={() => handleDayClick(date)}
          classNames={classNames}
        />
      );
    }

    return days;
  };

  const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  return (
    <div className={cn("w-full max-w-[280px]", className)}>
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={goToPreviousMonth}
          className="inline-flex items-center justify-center h-8 w-8 rounded-md hover:bg-gray-100 transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-sm font-medium">{formatMonth(month)}</span>
        <button
          onClick={goToNextMonth}
          className="inline-flex items-center justify-center h-8 w-8 rounded-md hover:bg-gray-100 transition-colors"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      
      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekdays.map(day => (
          <div key={day} className="h-8 w-9 text-xs font-medium text-gray-500 flex items-center justify-center">
            {day}
          </div>
        ))}
      </div>
      
      <div className="grid grid-cols-7 gap-1">
        {renderDays()}
      </div>
    </div>
  );
};

export { Calendar };