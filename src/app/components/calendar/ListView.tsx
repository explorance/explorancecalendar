import { useEvents } from '../../contexts/EventContext';
import { CalendarEvent } from '../../types/event';
import { EventCard } from './EventCard';
import { format, parseISO, isFuture, isPast, isToday } from 'date-fns';
import { Calendar } from 'lucide-react';

interface ListViewProps {
  selectedTags: string[];
}

export function ListView({ selectedTags }: ListViewProps) {
  const { events } = useEvents();

  const filteredEvents = events.filter(event => {
    const matchesTags = selectedTags.length === 0 || event.tags.some(tag => selectedTags.includes(tag));
    return matchesTags;
  });

  // Group events by time period
  const todayEvents = filteredEvents.filter(event => isToday(parseISO(event.date)));
  const upcomingEvents = filteredEvents.filter(event => isFuture(parseISO(event.date)));
  const pastEvents = filteredEvents.filter(event => isPast(parseISO(event.date)) && !isToday(parseISO(event.date)));

  // Sort all groups by date and time
  const sortEvents = (a: CalendarEvent, b: CalendarEvent) => {
    const dateCompare = new Date(a.date + ' ' + a.startTime).getTime() - new Date(b.date + ' ' + b.startTime).getTime();
    return dateCompare;
  };

  todayEvents.sort(sortEvents);
  upcomingEvents.sort(sortEvents);
  pastEvents.sort(sortEvents);

  const EventSection = ({ title, events, emptyMessage }: { title: string; events: CalendarEvent[]; emptyMessage: string }) => (
    <div className="mb-8">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      {events.length === 0 ? (
        <p className="text-gray-500 text-sm italic">{emptyMessage}</p>
      ) : (
        <div className="space-y-4">
          {events.map(event => (
            <div key={event.id} className="flex items-start gap-4">
              <div className="flex-shrink-0 w-20 text-right">
                <div className="text-sm font-medium text-gray-900">
                  {format(parseISO(event.date), 'MMM d')}
                </div>
                <div className="text-xs text-gray-500">
                  {format(parseISO(event.date), 'yyyy')}
                </div>
              </div>
              <div className="flex-1">
                <EventCard event={event} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  if (filteredEvents.length === 0) {
    return (
      <div className="text-center py-12">
        <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No events found</h3>
        <p className="text-gray-600">
          {selectedTags.length > 0
            ? 'Try adjusting your filters to see more events.'
            : 'No events have been added yet.'}
        </p>
      </div>
    );
  }

  return (
    <div>
      {todayEvents.length > 0 && (
        <EventSection
          title="Today"
          events={todayEvents}
          emptyMessage="No events today"
        />
      )}

      <EventSection
        title="Upcoming Events"
        events={upcomingEvents}
        emptyMessage="No upcoming events"
      />

      {pastEvents.length > 0 && (
        <EventSection
          title="Past Events"
          events={pastEvents}
          emptyMessage="No past events"
        />
      )}
    </div>
  );
}
