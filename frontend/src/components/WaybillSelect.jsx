import { useEffect, useRef, useState } from 'react';

export default function WaybillSelect({
  id,
  value,
  options,
  onChange,
  placeholder = 'Select an option',
  disabled = false,
  compact = false,
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleEscape(e) {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  function handleSelect(nextValue) {
    onChange(nextValue);
    setOpen(false);
  }

  return (
    <div className="waybill-dropdown" ref={rootRef}>
      <button
        id={id}
        type="button"
        className={`waybill-dropdown-trigger ${compact ? 'compact' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="waybill-dropdown-label">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <span className="waybill-dropdown-caret" aria-hidden="true">
          {open ? '▲' : '▼'}
        </span>
      </button>

      {open && (
        <ul className="waybill-dropdown-menu" role="listbox" aria-labelledby={id}>
          {options.length === 0 ? (
            <li className="waybill-dropdown-empty">No options available</li>
          ) : (
            options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <li key={opt.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    className={`waybill-dropdown-item ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleSelect(opt.value)}
                  >
                    <span>{opt.label}</span>
                    {opt.tag && <span className="waybill-dropdown-tag">{opt.tag}</span>}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
