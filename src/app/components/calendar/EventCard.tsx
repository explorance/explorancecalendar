import { CalendarEvent } from '../../types/event';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { MapPin, Clock, Download, Calendar as CalendarIcon, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { format, parseISO } from 'date-fns';

interface EventCardProps {
  event: CalendarEvent;
  compact?: boolean;
}

export function EventCard({ event, compact = false }: EventCardProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Helper function to format dates for URL parameters
  const formatDateForURL = (dateStr: string, timeStr: string) => {
    const date = parseISO(dateStr);
    const [hours, minutes] = timeStr.split(':');
    date.setHours(parseInt(hours), parseInt(minutes), 0);
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  };

  // Generate Google Calendar URL
  const getGoogleCalendarUrl = () => {
    const startDate = formatDateForURL(event.date, event.startTime);
    const endDateStr = event.endDate || event.date;
    const endDate = formatDateForURL(endDateStr, event.endTime);
    
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: event.title,
      dates: `${startDate}/${endDate}`,
      details: event.description,
      location: event.location || '',
    });
    
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  };

  // Generate Outlook Web URL
  const getOutlookUrl = () => {
    const startDate = parseISO(event.date);
    const [startHours, startMinutes] = event.startTime.split(':');
    startDate.setHours(parseInt(startHours), parseInt(startMinutes));
    
    const endDateStr = event.endDate || event.date;
    const endDate = parseISO(endDateStr);
    const [endHours, endMinutes] = event.endTime.split(':');
    endDate.setHours(parseInt(endHours), parseInt(endMinutes));
    
    const params = new URLSearchParams({
      path: '/calendar/action/compose',
      rru: 'addevent',
      subject: event.title,
      body: event.description,
      startdt: startDate.toISOString(),
      enddt: endDate.toISOString(),
      location: event.location || '',
    });
    
    return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`;
  };

  // Generate Office 365 URL
  const getOffice365Url = () => {
    const startDate = parseISO(event.date);
    const [startHours, startMinutes] = event.startTime.split(':');
    startDate.setHours(parseInt(startHours), parseInt(startMinutes));
    
    const endDateStr = event.endDate || event.date;
    const endDate = parseISO(endDateStr);
    const [endHours, endMinutes] = event.endTime.split(':');
    endDate.setHours(parseInt(endHours), parseInt(endMinutes));
    
    const params = new URLSearchParams({
      path: '/calendar/action/compose',
      rru: 'addevent',
      subject: event.title,
      body: event.description,
      startdt: startDate.toISOString(),
      enddt: endDate.toISOString(),
      location: event.location || '',
    });
    
    return `https://outlook.office365.com/calendar/0/deeplink/compose?${params.toString()}`;
  };

  // Generate Yahoo Calendar URL
  const getYahooUrl = () => {
    const startDate = parseISO(event.date);
    const [startHours, startMinutes] = event.startTime.split(':');
    startDate.setHours(parseInt(startHours), parseInt(startMinutes));
    
    const endDateStr = event.endDate || event.date;
    const endDate = parseISO(endDateStr);
    const [endHours, endMinutes] = event.endTime.split(':');
    endDate.setHours(parseInt(endHours), parseInt(endMinutes));
    
    // Calculate duration in hours and minutes
    const durationMs = endDate.getTime() - startDate.getTime();
    const hours = Math.floor(durationMs / (1000 * 60 * 60));
    const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
    const duration = `${hours.toString().padStart(2, '0')}${minutes.toString().padStart(2, '0')}`;
    
    const params = new URLSearchParams({
      v: '60',
      title: event.title,
      st: formatDateForURL(event.date, event.startTime),
      dur: duration,
      desc: event.description,
      in_loc: event.location || '',
    });
    
    return `https://calendar.yahoo.com/?${params.toString()}`;
  };

  const generateICS = () => {
    const eventDate = parseISO(event.date);
    const [startHour, startMinute] = event.startTime.split(':');
    const [endHour, endMinute] = event.endTime.split(':');
    
    const startDateTime = new Date(eventDate);
    startDateTime.setHours(parseInt(startHour), parseInt(startMinute));
    
    const endDateTime = new Date(eventDate);
    endDateTime.setHours(parseInt(endHour), parseInt(endMinute));

    const formatDateForICS = (date: Date) => {
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Company Calendar//EN',
      'BEGIN:VEVENT',
      `UID:${event.id}@company-calendar`,
      `DTSTAMP:${formatDateForICS(new Date())}`,
      `DTSTART:${formatDateForICS(startDateTime)}`,
      `DTEND:${formatDateForICS(endDateTime)}`,
      `SUMMARY:${event.title}`,
      `DESCRIPTION:${event.description.replace(/\n/g, '\\n')}`,
      `LOCATION:${event.location}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${event.title.replace(/[^a-z0-9]/gi, '_')}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (compact) {
    return (
      <>
        <div
          onClick={() => setIsOpen(true)}
          className="text-xs p-1 mb-1 rounded bg-blue-100 text-blue-900 cursor-pointer hover:bg-blue-200 transition-colors truncate"
        >
          <div className="font-medium truncate">{event.startTime} {event.title}</div>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{event.title}</DialogTitle>
              <DialogDescription>
                {format(parseISO(event.date), 'EEEE, MMMM d, yyyy')}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-gray-700">{event.description}</p>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock className="w-4 h-4" />
                  <span>{format(parseISO(event.date), 'MMM d, yyyy')} • {event.startTime} - {event.endTime}</span>
                </div>
                
                {event.location && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin className="w-4 h-4" />
                    <span>{event.location}</span>
                  </div>
                )}
              </div>

              {event.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {event.tags.map((tag, idx) => (
                    <Badge key={idx} variant="secondary">{tag}</Badge>
                  ))}
                </div>
              )}

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button className="w-full">
                    <CalendarIcon className="w-4 h-4 mr-2" />
                    Add to Calendar
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56">
                  <DropdownMenuLabel>Choose your calendar</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => window.open(getGoogleCalendarUrl(), '_blank')}>
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Google Calendar
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => window.open(getOutlookUrl(), '_blank')}>
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Outlook Web
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => window.open(getOffice365Url(), '_blank')}>
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Office 365
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => window.open(getYahooUrl(), '_blank')}>
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Yahoo Calendar
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={generateICS}>
                    <Download className="w-4 h-4 mr-2" />
                    Download .ics file
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <div className="border border-gray-200 rounded-lg p-4 bg-white hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-medium text-gray-900">{event.title}</h3>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <CalendarIcon className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Add to calendar</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => window.open(getGoogleCalendarUrl(), '_blank')}>
              <ExternalLink className="w-4 h-4 mr-2" />
              Google Calendar
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => window.open(getOutlookUrl(), '_blank')}>
              <ExternalLink className="w-4 h-4 mr-2" />
              Outlook Web
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => window.open(getOffice365Url(), '_blank')}>
              <ExternalLink className="w-4 h-4 mr-2" />
              Office 365
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => window.open(getYahooUrl(), '_blank')}>
              <ExternalLink className="w-4 h-4 mr-2" />
              Yahoo Calendar
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={generateICS}>
              <Download className="w-4 h-4 mr-2" />
              Download .ics file
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      
      {event.description && (
        <p className="text-sm text-gray-600 mb-3">{event.description}</p>
      )}

      <div className="space-y-1 text-sm text-gray-600 mb-3">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4" />
          <span>{event.startTime} - {event.endTime}</span>
        </div>
        {event.location && (
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            <span>{event.location}</span>
          </div>
        )}
      </div>

      {event.tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {event.tags.map((tag, idx) => (
            <Badge key={idx} variant="secondary" className="text-xs">{tag}</Badge>
          ))}
        </div>
      )}
    </div>
  );
}