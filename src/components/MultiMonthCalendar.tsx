
import { useState } from 'react';
import { addMonths, subMonths } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import CalendarMonth from './calendar/CalendarMonth';
import CalendarLegend from './calendar/CalendarLegend';

const MultiMonthCalendar = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  
  const months = [
    currentMonth,
    addMonths(currentMonth, 1),
    addMonths(currentMonth, 2)
  ];

  const prevMonth = () => {
    setCurrentMonth(prevState => subMonths(prevState, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(prevState => addMonths(prevState, 1));
  };

  return (
    <div className="mt-0">
      <Card>
        <CardContent>
          <div className="p-4 flex items-center justify-between border-b">
            <h2 className="text-lg font-medium">Booking Calendar</h2>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={prevMonth}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={nextMonth}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 divide-x">
            {months.map((month) => (
              <CalendarMonth key={month.toString()} month={month} />
            ))}
          </div>
          
          <CalendarLegend />
        </CardContent>
      </Card>
    </div>
  );
};

export default MultiMonthCalendar;
