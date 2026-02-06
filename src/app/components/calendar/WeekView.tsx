import { useEvents } from '../../contexts/EventContext';
import { CalendarEvent } from '../../types/event';
import { EventCard } from './EventCard';
import { startOfWeek, addDays, format, isSameDay, isToday } from 'date-fns';

interface WeekViewProps {
  currentDate: Date;
  selectedTags: string[];
}

export function WeekView({ currentDate, selectedTags }: WeekViewProps) {
  const { events } = useEvents();

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 0 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const getEventsForDay = (date: Date): CalendarEvent[] => {
    return events.filter(event => {
      const eventDate = new Date(event.date);
      const matchesDate = isSameDay(eventDate, date);
      const matchesTags = selectedTags.length === 0 || event.tags.some(tag => selectedTags.includes(tag));
      return matchesDate && matchesTags;
    }).sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  const hours = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[800px]">
        {/* Header with days */}
        <div className="grid grid-cols-8 gap-px bg-gray-200 border border-gray-200 rounded-t-lg overflow-hidden">
          <div className="bg-gray-50 p-2"></div>
          {weekDays.map((day, idx) => {
            const isTodayDate = isToday(day);
            return (
              <div key={idx} className="bg-gray-50 p-2 text-center">
                <div className={`text-sm font-medium ${isTodayDate ? 'text-blue-600' : 'text-gray-700'}`}>
                  {format(day, 'EEE')}
                </div>
                <div
                  className={`text-xl mt-1 ${
                    isTodayDate
                      ? 'bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center mx-auto font-medium'
                      : 'text-gray-900'
                  }`}
                >
                  {format(day, 'd')}
                </div>
              </div>
            );
          })}
        </div>

        {/* Time grid */}
        <div className="grid grid-cols-8 gap-px bg-gray-200 border-x border-b border-gray-200 rounded-b-lg overflow-hidden">
          {hours.map(hour => (
            <div key={`row-${hour}`} className="contents">
              <div className="bg-white p-2 text-right text-xs text-gray-500 border-b border-gray-100">
                {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
              </div>
              {weekDays.map((day, dayIdx) => {
                const dayEvents = getEventsForDay(day);
                const hourEvents = dayEvents.filter(event => {
                  const [startHour] = event.startTime.split(':').map(Number);
                  return startHour === hour;
                });

                return (
                  <div key={`${hour}-${dayIdx}`} className="bg-white p-1 min-h-[60px] border-b border-gray-100">
                    {hourEvents.map(event => (
                      <EventCard key={event.id} event={event} compact />
                    ))}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
