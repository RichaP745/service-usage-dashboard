// Controlled date inputs; selecting bounds updates the query filters in App.
import { CalendarDays, RotateCcw } from 'lucide-react';

interface DateRangeFilterProps {
  startDate: string;
  endDate: string;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
  onClear: () => void;
}

export function DateRangeFilter({ startDate, endDate, onStartDateChange, onEndDateChange, onClear }: DateRangeFilterProps) {
  return (
    <div className="date-range-filter" aria-label="Filter by date range">
      <CalendarDays size={15} aria-hidden="true" />
      <label className="date-field">
        <span>From</span>
        {/* Native min/max prevent the user from selecting a reversed interval. */}
        <input aria-label="Start date" max={endDate || undefined} type="date" value={startDate} onChange={(event) => onStartDateChange(event.target.value)} />
      </label>
      <span className="date-range-separator">to</span>
      <label className="date-field">
        <span className="visually-hidden">To</span>
        <input aria-label="End date" min={startDate || undefined} type="date" value={endDate} onChange={(event) => onEndDateChange(event.target.value)} />
      </label>
      {(startDate || endDate) && <button aria-label="Clear date range" className="clear-date-range" onClick={onClear} type="button"><RotateCcw size={13} /></button>}
    </div>
  );
}
