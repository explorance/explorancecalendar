import { useEvents } from '../../contexts/EventContext';
import { CalendarEvent } from '../../types/event';
import { EventCard } from './EventCard';
import { format, isSameDay } from 'date-fns';

interface DayViewProps {
  currentDate: Date;
  selectedTags: string[];
}

export function DayView({ currentDate, selectedTags }: DayViewProps) {
  const { events } = useEvents();

  const getEventsForDay = (): CalendarEvent[] => {
    return events.filter(event => {
      const eventDate = new Date(event.date);
      const matchesDate = isSameDay(eventDate, currentDate);
      const matchesTags = selectedTags.length === 0 || event.tags.some(tag => selectedTags.includes(tag));
      return matchesDate && matchesTags;
    }).sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  const dayEvents = getEventsForDay();
  const hours = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">
          {format(currentDate, 'EEEE, MMMM d, yyyy')}
        </h2>
        {dayEvents.length > 0 && (
          <p className="text-sm text-gray-600 mt-1">
            {dayEvents.length} {dayEvents.length === 1 ? 'event' : 'events'} scheduled
          </p>
        )}
      </div>

      {dayEvents.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-gray-600">No events scheduled for this day</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* All-day and timed events */}
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-2 space-y-16">
              {hours.map(hour => (
                <div key={hour} className="text-right text-sm text-gray-500 -mt-2">
                  {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
                </div>
              ))}
            </div>

            <div className="col-span-10 relative">
              <div className="space-y-16">
                {hours.map(hour => {
                  const hourEvents = dayEvents.filter(event => {
                    const [startHour] = event.startTime.split(':').map(Number);
                    return startHour === hour;
                  });

                  return (
                    <div key={hour} className="min-h-[60px] border-t border-gray-200 pt-2">
                      <div className="space-y-2">
                        {hourEvents.map(event => (
                          <EventCard key={event.id} event={event} />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
