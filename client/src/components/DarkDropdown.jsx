import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

/**
 * Custom Dark Dropdown Component
 * Replaces native browser selects to guarantee a 100% dark, readable glassmorphic menu
 * across all operating systems (including Windows Chrome/Edge/Firefox).
 */
export default function DarkDropdown({
  options = [],
  value,
  onChange,
  placeholder = 'Select option...',
  icon: Icon,
  className = '',
  buttonClassName = '',
  menuClassName = '',
  disabled = false,
  isOpen: controlledIsOpen,
  onToggle,
  onClose,
}) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isControlled = controlledIsOpen !== undefined;
  const isOpen = isControlled ? controlledIsOpen : internalIsOpen;
  const dropdownRef = useRef(null);

  const handleToggle = () => {
    if (disabled) return;
    if (isControlled) {
      if (onToggle) onToggle();
    } else {
      setInternalIsOpen((prev) => !prev);
    }
  };

  const handleClose = () => {
    if (isControlled) {
      if (onClose) onClose();
    } else {
      setInternalIsOpen(false);
    }
  };

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        handleClose();
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Keyboard navigation (Escape to close)
  useEffect(() => {
    function handleKeyDown(e) {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        handleClose();
      }
    }
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const selectedOption = options.find((opt) =>
    typeof opt === 'object' ? opt.value === value || opt.name === value : opt === value
  );

  const displayLabel = selectedOption
    ? typeof selectedOption === 'object'
      ? selectedOption.label || selectedOption.name
      : selectedOption
    : value || placeholder;

  return (
    <div ref={dropdownRef} className={`relative inline-block text-left ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={handleToggle}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 border border-white/20 hover:border-sky/50 focus:outline-none focus:ring-2 focus:ring-sky/40 transition shadow-sm cursor-pointer select-none ${
          disabled ? 'opacity-50 cursor-not-allowed' : ''
        } ${buttonClassName}`}
      >
        <div className="flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap">
          {Icon && <Icon size={15} className="text-eco flex-shrink-0" />}
          <span className="truncate">{displayLabel}</span>
        </div>
        <ChevronDown
          size={14}
          className={`text-slate-300 transition-transform duration-200 flex-shrink-0 ${
            isOpen ? 'rotate-180 text-sky' : ''
          }`}
        />
      </button>

      {/* Dropdown Menu Popup */}
      {isOpen && (
        <div
          role="listbox"
          className={`absolute left-0 top-full mt-1.5 w-max min-w-full max-w-xs sm:max-w-md rounded-xl bg-slate-900 border border-white/20 shadow-2xl backdrop-blur-xl z-[120] py-1.5 overflow-hidden animate-in fade-in zoom-in-95 duration-150 ${menuClassName}`}
          style={{
            boxShadow: '0 20px 40px -5px rgba(0, 0, 0, 0.95), 0 0 15px rgba(56, 189, 248, 0.25)',
          }}
        >
          <div className="max-h-64 overflow-y-auto px-1 space-y-0.5">
            {options.map((option, idx) => {
              const optValue = typeof option === 'object' ? option.value || option.name : option;
              const optLabel = typeof option === 'object' ? option.label || option.name : option;
              const isSelected = optValue === value;

              return (
                <button
                  key={idx}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(optValue);
                    handleClose();
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-sky/20 text-sky font-bold border border-sky/30'
                      : 'text-slate-200 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span className="truncate">{optLabel}</span>
                  {isSelected && <Check size={14} className="text-sky flex-shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
