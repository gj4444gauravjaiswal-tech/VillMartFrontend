import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import './DropdownSelect.scss';

export interface DropdownOption {
  label: string;
  value: string;
  disabled?: boolean;
}

interface MenuPosition {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
}

export interface DropdownSelectProps {
  id?: string;
  name?: string;
  value?: string | number;
  defaultValue?: string | number;
  options: DropdownOption[];
  onValueChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
  size?: 'default' | 'compact';
}

export const DropdownSelect: React.FC<DropdownSelectProps> = ({
  id,
  name,
  value,
  defaultValue,
  options,
  onValueChange,
  onBlur,
  placeholder = 'Select an option',
  ariaLabel,
  ariaLabelledBy,
  disabled = false,
  invalid = false,
  className = '',
  size = 'default',
}) => {
  const generatedId = useId();
  const triggerId = id ?? `eco-select-${generatedId}`;
  const menuId = `${triggerId}-listbox`;
  const selectedValue = String(value ?? defaultValue ?? '');
  const selectedOption = options.find((option) => option.value === selectedValue);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const activeOptionRef = useRef<HTMLButtonElement>(null);
  const typeahead = useRef('');
  const typeaheadTimer = useRef<number | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [position, setPosition] = useState<MenuPosition | null>(null);

  const getEnabledIndex = (from: number, direction: 1 | -1) => {
    let index = from;
    while (index >= 0 && index < options.length) {
      if (!options[index].disabled) return index;
      index += direction;
    }
    return -1;
  };

  const calculatePosition = useCallback((): MenuPosition | null => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return null;

    const horizontalMargin = 12;
    const width = Math.min(Math.max(rect.width, 220), window.innerWidth - horizontalMargin * 2);
    const left = Math.max(horizontalMargin, Math.min(rect.left, window.innerWidth - width - horizontalMargin));
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const opensAbove = spaceBelow < 220 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(100, Math.min(280, opensAbove ? spaceAbove : spaceBelow));

    return {
      top: opensAbove ? Math.max(12, rect.top - maxHeight - 8) : rect.bottom + 8,
      left,
      width,
      maxHeight,
    };
  }, []);

  const openMenu = () => {
    if (disabled) return;
    setPosition(calculatePosition());
    setActiveIndex(
      getEnabledIndex(
        selectedOption ? options.indexOf(selectedOption) : 0,
        1,
      ),
    );
    setOpen(true);
  };

  const closeMenu = () => setOpen(false);

  const chooseOption = (option: DropdownOption) => {
    if (option.disabled) return;
    onValueChange(option.value);
    setOpen(false);
    onBlur?.();
    triggerRef.current?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        openMenu();
        return;
      }
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      setActiveIndex((current) => {
        const next = getEnabledIndex(current + direction, direction);
        return next === -1 ? current : next;
      });
    } else if (event.key === 'Home' && open) {
      event.preventDefault();
      setActiveIndex(getEnabledIndex(0, 1));
    } else if (event.key === 'End' && open) {
      event.preventDefault();
      setActiveIndex(getEnabledIndex(options.length - 1, -1));
    } else if ((event.key === 'Enter' || event.key === ' ') && open) {
      event.preventDefault();
      if (activeIndex >= 0) chooseOption(options[activeIndex]);
    } else if ((event.key === 'Enter' || event.key === ' ') && !open) {
      event.preventDefault();
      openMenu();
    } else if (event.key === 'Escape' && open) {
      event.preventDefault();
      closeMenu();
    } else if (event.key === 'Tab' && open) {
      closeMenu();
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      typeahead.current += event.key.toLowerCase();
      if (typeaheadTimer.current !== undefined) window.clearTimeout(typeaheadTimer.current);
      typeaheadTimer.current = window.setTimeout(() => {
        typeahead.current = '';
      }, 650);
      const start = selectedOption ? options.indexOf(selectedOption) + 1 : 0;
      const ordered = [...options.slice(start), ...options.slice(0, start)];
      const match = ordered.find(
        (option) => !option.disabled && option.label.toLowerCase().startsWith(typeahead.current),
      );
      if (match) setActiveIndex(options.indexOf(match));
      if (!open) {
        setPosition(calculatePosition());
        setOpen(true);
      }
    }
  };

  useEffect(() => {
    if (!open) return;
    const updatePosition = () => setPosition(calculatePosition());
    const dismissOutside = (event: PointerEvent) => {
      const target = event.target;
      if (
        target instanceof Node &&
        !triggerRef.current?.contains(target) &&
        !document.getElementById(menuId)?.contains(target)
      ) {
        setOpen(false);
      }
    };

    updatePosition();
    document.addEventListener('pointerdown', dismissOutside);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [calculatePosition, menuId, open]);

  useEffect(() => {
    activeOptionRef.current?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  useEffect(
    () => () => {
      if (typeaheadTimer.current !== undefined) window.clearTimeout(typeaheadTimer.current);
    },
    [],
  );

  const menu = open && position && typeof document !== 'undefined'
    ? createPortal(
        <div
          id={menuId}
          role="listbox"
          aria-labelledby={ariaLabelledBy}
          className="eco-select__menu"
          style={{
            top: position.top,
            left: position.left,
            width: position.width,
            maxHeight: position.maxHeight,
          }}
        >
          {options.map((option, index) => {
            const isSelected = option.value === selectedValue;
            return (
              <button
                key={option.value}
                id={`${menuId}-option-${index}`}
                ref={index === activeIndex ? activeOptionRef : undefined}
                type="button"
                role="option"
                tabIndex={-1}
                aria-selected={isSelected}
                disabled={option.disabled}
                className={`eco-select__option ${isSelected ? 'is-selected' : ''} ${index === activeIndex ? 'is-active' : ''}`}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => chooseOption(option)}
              >
                <span>{option.label}</span>
                {isSelected && <Check className="w-4 h-4 shrink-0" />}
              </button>
            );
          })}
        </div>,
        document.body,
      )
    : null;

  return (
    <>
      {name && <input type="hidden" name={name} value={selectedValue} />}
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-activedescendant={open && activeIndex >= 0 ? `${menuId}-option-${activeIndex}` : undefined}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        className={`eco-select__trigger ${size === 'compact' ? 'eco-select__trigger--compact' : ''} ${invalid ? 'is-invalid' : ''} ${className}`}
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={handleKeyDown}
        onBlur={(event) => {
          const relatedTarget = event.relatedTarget;
          if (!(relatedTarget instanceof Node) || !event.currentTarget.contains(relatedTarget)) onBlur?.();
        }}
      >
        <span className={`eco-select__value ${selectedOption ? '' : 'is-placeholder'}`}>
          {selectedOption?.label ?? placeholder}
        </span>
        <ChevronDown className={`eco-select__chevron ${open ? 'is-open' : ''}`} aria-hidden="true" />
      </button>
      {menu}
    </>
  );
};
