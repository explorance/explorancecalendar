import { forwardRef } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { Calendar, Clock } from 'lucide-react';
import { cn } from './utils';

interface DateTimePickerProps {
  selected?: Date | null;
  onChange: (date: Date | null) => void;
  showTimeSelect?: boolean;
  showTimeSelectOnly?: boolean;
  timeIntervals?: number;
  dateFormat?: string;
  placeholderText?: string;
  minDate?: Date;
  className?: string;
}

export const DateTimePicker = forwardRef<HTMLInputElement, DateTimePickerProps>(
  (
    {
      selected,
      onChange,
      showTimeSelect = false,
      showTimeSelectOnly = false,
      timeIntervals = 15,
      dateFormat = 'MMMM d, yyyy',
      placeholderText,
      minDate,
      className,
    },
    ref
  ) => {
    const CustomInput = forwardRef<HTMLInputElement, any>(({ value, onClick }, ref) => (
      <button
        type="button"
        onClick={onClick}
        ref={ref}
        className={cn(
          'flex h-10 w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-gray-500 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-950 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
      >
        <span className={value ? 'text-gray-900' : 'text-gray-500'}>
          {value || placeholderText}
        </span>
        {showTimeSelectOnly ? (
          <Clock className="h-4 w-4 text-gray-500" />
        ) : (
          <Calendar className="h-4 w-4 text-gray-500" />
        )}
      </button>
    ));
    CustomInput.displayName = 'CustomInput';

    return (
      <DatePicker
        selected={selected}
        onChange={onChange}
        showTimeSelect={showTimeSelect}
        showTimeSelectOnly={showTimeSelectOnly}
        timeIntervals={timeIntervals}
        dateFormat={dateFormat}
        placeholderText={placeholderText}
        minDate={minDate}
        customInput={<CustomInput />}
        calendarClassName="!font-sans"
        timeCaption="Time"
        popperClassName="!z-50"
        wrapperClassName="w-full"
      />
    );
  }
);

DateTimePicker.displayName = 'DateTimePicker';
