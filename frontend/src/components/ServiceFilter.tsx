// Custom service menu for consistent option spacing across browsers.
import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface ServiceFilterProps {
  services: string[];
  value: string;
  onChange: (service: string) => void;
}

export function ServiceFilter({ services, value, onChange }: ServiceFilterProps) {
  const [open, setOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Close the popover when a click lands outside the filter.
    function closeOnOutsideClick(event: MouseEvent) {
      if (!filterRef.current?.contains(event.target as Node)) setOpen(false);
    }

    document.addEventListener('mousedown', closeOnOutsideClick);
    return () => document.removeEventListener('mousedown', closeOnOutsideClick);
  }, []);

  const selectedService = value === 'all' ? 'All services' : value;

  return (
    <div className="filter-wrap" ref={filterRef}>
      <span>Service</span>
      <button
        aria-expanded={open}
        aria-haspopup="listbox"
        className="filter-trigger"
        onClick={() => setOpen((isOpen) => !isOpen)}
        type="button"
      >
        <span className="selected-service">{selectedService}</span>
        <ChevronDown className={open ? 'chevron-open' : ''} size={16} />
      </button>
      {open && (
        <div
          aria-label="Filter by service"
          className="service-options"
          onKeyDown={(event) => { if (event.key === 'Escape') setOpen(false); }}
          role="listbox"
        >
          {[['all', 'All services'], ...services.map((service) => [service, service])].map(([serviceValue, label]) => (
            <button
              aria-selected={value === serviceValue}
              className={`service-option${value === serviceValue ? ' selected' : ''}`}
              key={serviceValue}
              onClick={() => { onChange(serviceValue); setOpen(false); }}
              role="option"
              type="button"
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
