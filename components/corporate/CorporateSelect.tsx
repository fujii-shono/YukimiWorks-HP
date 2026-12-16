'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type RefCallback,
} from 'react';

type Props<T extends string> = {
  id: string;
  labelId: string;
  options: readonly { value: T; label: string }[];
  value?: T | null;
  defaultValue?: T;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  errorId?: string;
  onChange?: (value: T) => void;
  onBlur?: () => void;
};

export function CorporateSelect<T extends string>({
  id, labelId, options, value, defaultValue, placeholder = '選択してください',
  name, disabled, required, errorId, onChange, onBlur, triggerRef,
}: Props<T> & { triggerRef?: RefCallback<HTMLButtonElement> }) {
  const listId = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement | null>(null);
  const optionRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const selection = value === undefined ? internalValue : value;
  const selectedIndex = options.findIndex((option) => option.value === selection);
  const expanded = open && !disabled && options.length > 0;

  useEffect(() => {
    if (expanded) optionRefs.current[active]?.focus();
  }, [active, expanded]);

  useEffect(() => {
    if (!expanded) return;
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [expanded]);

  function show(fromEnd = false) {
    if (!options.length) return;
    setActive(selectedIndex < 0 ? (fromEnd ? options.length - 1 : 0) : selectedIndex);
    setOpen(true);
  }

  function choose(next: T) {
    setOpen(false);
    if (value === undefined) setInternalValue(next);
    onChange?.(next);
    button.current?.focus();
  }

  function navigate(event: KeyboardEvent<HTMLUListElement>) {
    switch (event.key) {
      case 'ArrowDown': setActive((i) => (i + 1) % options.length); break;
      case 'ArrowUp': setActive((i) => (i + options.length - 1) % options.length); break;
      case 'Home': setActive(0); break;
      case 'End': setActive(options.length - 1); break;
      case 'Enter':
      case ' ': {
        const option = options[active];
        if (option) choose(option.value);
        break;
      }
      case 'Escape':
        setOpen(false);
        button.current?.focus();
        break;
      case 'Tab':
        // Keep the button as the tab origin, including when Shift+Tab goes backwards.
        button.current?.focus();
        setOpen(false);
        return;
      default: return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <div
      className="corporate-select"
      ref={root}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
          onBlur?.();
        }
      }}
    >
      {name ? <input type="hidden" name={name} value={selection ?? ''} disabled={disabled} /> : null}
      <button
        id={id}
        ref={(node) => {
          button.current = node;
          triggerRef?.(node);
        }}
        type="button"
        className="corporate-select-trigger"
        aria-labelledby={labelId + ' ' + id + '-value'}
        aria-expanded={expanded}
        aria-haspopup="listbox"
        aria-controls={expanded ? listId : undefined}
        data-invalid={errorId ? 'true' : undefined}
        aria-describedby={errorId}
        disabled={disabled || !options.length}
        onClick={() => expanded ? setOpen(false) : show()}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
          event.preventDefault();
          show(event.key === 'ArrowUp');
        }}
      >
        <span id={id + '-value'} className={selectedIndex < 0 ? 'corporate-select-placeholder' : undefined}>
          {options[selectedIndex]?.label ?? placeholder}
        </span>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {expanded ? (
        <ul id={listId} className="corporate-select-options" role="listbox" aria-labelledby={labelId} aria-required={required || undefined} onKeyDown={navigate}>
          {options.map((option, i) => (
            <li
              key={option.value}
              ref={(node) => { optionRefs.current[i] = node; }}
              tabIndex={-1}
              role="option"
              aria-selected={i === selectedIndex}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(option.value)}
            >
              {option.label}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
