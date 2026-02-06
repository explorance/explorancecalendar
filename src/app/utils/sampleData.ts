import { CalendarEvent } from '../types/event';

export const generateSampleEvents = (): Omit<CalendarEvent, 'id'>[] => {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);
  
  const nextMonth = new Date(today);
  nextMonth.setMonth(nextMonth.getMonth() + 1);

  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  return [
    {
      title: 'Team Standup Meeting',
      description: 'Daily team sync to discuss progress and blockers',
      date: formatDate(today),
      startTime: '09:00',
      endTime: '09:30',
      location: 'Conference Room A',
      tags: ['meeting', 'team', 'daily']
    },
    {
      title: 'Project Planning Session',
      description: 'Q1 2026 project roadmap planning and resource allocation',
      date: formatDate(tomorrow),
      startTime: '14:00',
      endTime: '16:00',
      location: 'Main Office - Room 301',
      tags: ['meeting', 'planning', 'important']
    },
    {
      title: 'Client Presentation',
      description: 'Present new product features to key stakeholders',
      date: formatDate(nextWeek),
      startTime: '10:00',
      endTime: '11:30',
      location: 'Virtual - Zoom',
      tags: ['meeting', 'client', 'presentation']
    },
    {
      title: 'Team Lunch',
      description: 'Monthly team lunch outing',
      date: formatDate(nextWeek),
      startTime: '12:00',
      endTime: '13:30',
      location: 'Local Restaurant',
      tags: ['social', 'team']
    },
    {
      title: 'Training Workshop: New Tools',
      description: 'Introduction to new project management tools and workflows',
      date: formatDate(nextMonth),
      startTime: '09:00',
      endTime: '12:00',
      location: 'Training Room B',
      tags: ['training', 'workshop', 'team']
    },
  ];
};
