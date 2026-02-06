import { useState } from 'react';
import { useEvents } from '../contexts/EventContext';
import { ViewMode } from '../types/event';
import { Button } from '../components/ui/button';
import { MonthView } from '../components/calendar/MonthView';
import { WeekView } from '../components/calendar/WeekView';
import { DayView } from '../components/calendar/DayView';
import { ListView } from '../components/calendar/ListView';
import { FilterBar } from '../components/calendar/FilterBar';
import { BulkExport } from '../components/calendar/BulkExport';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Lock, List } from 'lucide-react';
import { useNavigate } from 'react-router';
import { addMonths, addWeeks, addDays, format, startOfMonth, startOfWeek, startOfDay } from 'date-fns';

export function CalendarView() {
  const { isAdmin } = useEvents();
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showListView, setShowListView] = useState(false);

  const handlePrevious = () => {
    if (viewMode === 'month') {
      setCurrentDate(addMonths(currentDate, -1));
    } else if (viewMode === 'week') {
      setCurrentDate(addWeeks(currentDate, -1));
    } else {
      setCurrentDate(addDays(currentDate, -1));
    }
  };

  const handleNext = () => {
    if (viewMode === 'month') {
      setCurrentDate(addMonths(currentDate, 1));
    } else if (viewMode === 'week') {
      setCurrentDate(addWeeks(currentDate, 1));
    } else {
      setCurrentDate(addDays(currentDate, 1));
    }
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const getDateRangeText = () => {
    if (viewMode === 'month') {
      return format(currentDate, 'MMMM yyyy');
    } else if (viewMode === 'week') {
      const start = startOfWeek(currentDate, { weekStartsOn: 0 });
      const end = addDays(start, 6);
      return `${format(start, 'MMM d')} - ${format(end, 'MMM d, yyyy')}`;
    } else {
      return format(currentDate, 'EEEE, MMMM d, yyyy');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Company Calendar</h1>
              <p className="text-sm text-gray-600">View and export upcoming events</p>
            </div>
            <Button 
              variant="outline" 
              onClick={() => navigate(isAdmin ? '/admin/dashboard' : '/admin')}
            >
              <Lock className="w-4 h-4 mr-2" />
              {isAdmin ? 'Admin Panel' : 'Admin Login'}
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <FilterBar 
          selectedTags={selectedTags} 
          onTagsChange={setSelectedTags}
        />

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mt-6">
          <div className="border-b border-gray-200 px-6 py-4">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Button variant="outline" size="sm" onClick={handlePrevious}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={handleNext}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={handleToday}>
                  Today
                </Button>
                <h2 className="text-lg font-semibold text-gray-900 ml-2">
                  {getDateRangeText()}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <BulkExport />
                
                <div className="flex items-center gap-1 border border-gray-200 rounded-md p-1">
                  <Button
                    variant={viewMode === 'day' && !showListView ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => {
                      setViewMode('day');
                      setShowListView(false);
                    }}
                  >
                    Day
                  </Button>
                  <Button
                    variant={viewMode === 'week' && !showListView ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => {
                      setViewMode('week');
                      setShowListView(false);
                    }}
                  >
                    Week
                  </Button>
                  <Button
                    variant={viewMode === 'month' && !showListView ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => {
                      setViewMode('month');
                      setShowListView(false);
                    }}
                  >
                    Month
                  </Button>
                  <Button
                    variant={showListView ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setShowListView(!showListView)}
                  >
                    <List className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6">
            {showListView ? (
              <ListView selectedTags={selectedTags} />
            ) : (
              <>
                {viewMode === 'month' && <MonthView currentDate={currentDate} selectedTags={selectedTags} />}
                {viewMode === 'week' && <WeekView currentDate={currentDate} selectedTags={selectedTags} />}
                {viewMode === 'day' && <DayView currentDate={currentDate} selectedTags={selectedTags} />}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}