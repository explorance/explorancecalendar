import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useEvents } from '../contexts/EventContext';
import { CalendarEvent } from '../types/event';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Badge } from '../components/ui/badge';
import { DateTimePicker } from '../components/ui/date-time-picker';
import { LogOut, Plus, Pencil, Trash2, Calendar, MapPin, Clock } from 'lucide-react';
import { format, parseISO } from 'date-fns';

export function AdminDashboard() {
  const { events, addEvent, updateEvent, deleteEvent, logout } = useEvents();
  const navigate = useNavigate();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);

  // Form state for date/time pickers
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [endTime, setEndTime] = useState<Date | null>(null);

  const handleLogout = () => {
    logout();
    navigate('/admin');
  };

  const resetFormDates = () => {
    setStartDate(null);
    setEndDate(null);
    setStartTime(null);
    setEndTime(null);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    if (!startDate || !startTime || !endTime) {
      alert('Please fill in all required date and time fields');
      return;
    }

    const eventData = {
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      date: format(startDate, 'yyyy-MM-dd'),
      endDate: endDate ? format(endDate, 'yyyy-MM-dd') : undefined,
      startTime: format(startTime, 'HH:mm'),
      endTime: format(endTime, 'HH:mm'),
      location: formData.get('location') as string,
      tags: (formData.get('tags') as string).split(',').map(t => t.trim()).filter(Boolean),
    };

    if (editingEvent) {
      updateEvent(editingEvent.id, eventData);
      setIsEditDialogOpen(false);
      setEditingEvent(null);
    } else {
      addEvent(eventData);
      setIsAddDialogOpen(false);
    }
    
    e.currentTarget.reset();
    resetFormDates();
  };

  const handleEditClick = (event: CalendarEvent) => {
    setEditingEvent(event);
    
    // Parse existing dates for the form
    setStartDate(parseISO(event.date));
    setEndDate(event.endDate ? parseISO(event.endDate) : null);
    
    // Parse times - create date objects with today's date but event times
    const today = new Date();
    const [startHour, startMin] = event.startTime.split(':');
    const startTimeDate = new Date(today.setHours(parseInt(startHour), parseInt(startMin)));
    setStartTime(startTimeDate);
    
    const [endHour, endMin] = event.endTime.split(':');
    const endTimeDate = new Date(today.setHours(parseInt(endHour), parseInt(endMin)));
    setEndTime(endTimeDate);
    
    setIsEditDialogOpen(true);
  };

  const handleDialogClose = (isOpen: boolean, isEditMode: boolean) => {
    if (!isOpen) {
      resetFormDates();
      if (isEditMode) {
        setEditingEvent(null);
        setIsEditDialogOpen(false);
      } else {
        setIsAddDialogOpen(false);
      }
    }
  };

  const EventForm = ({ event }: { event?: CalendarEvent }) => (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Event Title</Label>
        <Input id="title" name="title" defaultValue={event?.title} required />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" defaultValue={event?.description} rows={3} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Start Date *</Label>
          <DateTimePicker
            selected={startDate}
            onChange={(date) => setStartDate(date)}
            placeholderText="Select start date"
          />
        </div>
        
        <div className="space-y-2">
          <Label>End Date (optional)</Label>
          <DateTimePicker
            selected={endDate}
            onChange={(date) => setEndDate(date)}
            minDate={startDate || undefined}
            placeholderText="Same as start date"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Start Time *</Label>
          <DateTimePicker
            selected={startTime}
            onChange={(date) => setStartTime(date)}
            showTimeSelect
            showTimeSelectOnly
            timeIntervals={15}
            dateFormat="h:mm aa"
            placeholderText="Select start time"
          />
        </div>
        
        <div className="space-y-2">
          <Label>End Time *</Label>
          <DateTimePicker
            selected={endTime}
            onChange={(date) => setEndTime(date)}
            showTimeSelect
            showTimeSelectOnly
            timeIntervals={15}
            dateFormat="h:mm aa"
            placeholderText="Select end time"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="location">Location</Label>
        <Input id="location" name="location" defaultValue={event?.location} placeholder="Conference Room A" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="tags">Tags (comma-separated)</Label>
        <Input id="tags" name="tags" defaultValue={event?.tags.join(', ')} placeholder="meeting, team, important" />
      </div>

      <div className="flex justify-end gap-2">
        <Button type="submit">
          {event ? 'Update Event' : 'Create Event'}
        </Button>
      </div>
    </form>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Admin Dashboard</h1>
            <p className="text-sm text-gray-600">Manage calendar events</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={() => navigate('/')}>
              View Calendar
            </Button>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">All Events ({events.length})</h2>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Event
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Event</DialogTitle>
                <DialogDescription>
                  Add a new event to the calendar
                </DialogDescription>
              </DialogHeader>
              <EventForm />
            </DialogContent>
          </Dialog>
        </div>

        {/* Edit Dialog - Controlled separately */}
        <Dialog open={isEditDialogOpen} onOpenChange={(open) => handleDialogClose(open, true)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Event</DialogTitle>
              <DialogDescription>
                Update event information
              </DialogDescription>
            </DialogHeader>
            {editingEvent && <EventForm event={editingEvent} />}
          </DialogContent>
        </Dialog>

        <div className="grid gap-4">
          {events.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Calendar className="w-12 h-12 text-gray-400 mb-4" />
                <p className="text-gray-600">No events yet. Create your first event!</p>
              </CardContent>
            </Card>
          ) : (
            events
              .sort((a, b) => new Date(a.date + ' ' + a.startTime).getTime() - new Date(b.date + ' ' + b.startTime).getTime())
              .map((event) => (
                <Card key={event.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle>{event.title}</CardTitle>
                        <CardDescription className="mt-1">{event.description}</CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleEditClick(event)}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            if (confirm('Are you sure you want to delete this event?')) {
                              deleteEvent(event.id);
                            }
                          }}
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {event.endDate && event.endDate !== event.date ? (
                          <span>
                            {format(parseISO(event.date), 'MMM d')} - {format(parseISO(event.endDate), 'MMM d, yyyy')}
                          </span>
                        ) : (
                          <span>{format(parseISO(event.date), 'MMM d, yyyy')}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {event.startTime} - {event.endTime}
                      </div>
                      {event.location && (
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {event.location}
                        </div>
                      )}
                    </div>
                    {event.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {event.tags.map((tag, idx) => (
                          <Badge key={idx} variant="secondary">{tag}</Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
          )}
        </div>
      </main>
    </div>
  );
}