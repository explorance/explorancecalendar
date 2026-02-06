import { useEvents } from '../../contexts/EventContext';
import { Button } from '../ui/button';
import { Download } from 'lucide-react';
import { parseISO } from 'date-fns';

export function BulkExport() {
  const { events } = useEvents();

  const exportAllEvents = () => {
    if (events.length === 0) {
      alert('No events to export');
      return;
    }

    const formatDateForICS = (date: Date) => {
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    const icsEvents = events.map(event => {
      const eventDate = parseISO(event.date);
      const [startHour, startMinute] = event.startTime.split(':');
      const [endHour, endMinute] = event.endTime.split(':');
      
      const startDateTime = new Date(eventDate);
      startDateTime.setHours(parseInt(startHour), parseInt(startMinute));
      
      const endDateTime = new Date(eventDate);
      endDateTime.setHours(parseInt(endHour), parseInt(endMinute));

      return [
        'BEGIN:VEVENT',
        `UID:${event.id}@company-calendar`,
        `DTSTAMP:${formatDateForICS(new Date())}`,
        `DTSTART:${formatDateForICS(startDateTime)}`,
        `DTEND:${formatDateForICS(endDateTime)}`,
        `SUMMARY:${event.title}`,
        `DESCRIPTION:${event.description.replace(/\n/g, '\\n')}`,
        `LOCATION:${event.location}`,
        'END:VEVENT'
      ].join('\r\n');
    });

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Company Calendar//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'X-WR-CALNAME:Company Calendar',
      'X-WR-TIMEZONE:UTC',
      ...icsEvents,
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `company-calendar-all-events.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (events.length === 0) {
    return null;
  }

  return (
    <Button variant="outline" onClick={exportAllEvents}>
      <Download className="w-4 h-4 mr-2" />
      Export All Events
    </Button>
  );
}
