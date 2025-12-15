
import { addDays, eachDayOfInterval, endOfMonth, endOfWeek, format, startOfMonth, startOfWeek } from "date-fns";
import CalendarDay from "./CalendarDay";

interface CalendarMonthProps {
  month: Date;
}

const CalendarMonth = ({ month }: CalendarMonthProps) => {
  // Get days for the calendar month (including days from prev/next months to fill the grid)
  const days = getCalendarDays(month);

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between px-2 pt-2">
        <div className="font-medium">{format(month, 'MMMM yyyy')}</div>
      </div>
      <div className="mt-2 grid grid-cols-7 text-center text-xs leading-6 text-muted-foreground">
        <div>Su</div>
        <div>Mo</div>
        <div>Tu</div>
        <div>We</div>
        <div>Th</div>
        <div>Fr</div>
        <div>Sa</div>
      </div>
      <div className="mt-1 grid grid-cols-7">
        {days.map((day, dayIdx) => (
          <CalendarDay 
            key={day.toISOString()} 
            date={day} 
            displayMonth={month}
          />
        ))}
      </div>
    </div>
  );
};

// Helper function to get all days needed for the calendar grid
const getCalendarDays = (month: Date): Date[] => {
  const monthStart = startOfMonth(month);
  const monthEnd = endOfMonth(month);
  const weekStart = startOfWeek(monthStart);
  const weekEnd = endOfWeek(monthEnd);

  return eachDayOfInterval({ start: weekStart, end: weekEnd });
};

export default CalendarMonth;
