import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronsUpDown } from 'lucide-react';
import type { SizeOption } from '../../utils/sizeOptions';

interface SizeDropdownProps {
  id?: string;
  options: SizeOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Accessible name when there is no visible label. */
  ariaLabel?: string;
  /** Id of a visible label element. */
  labelledBy?: string;
  /** Show each option's price beside it in the list. */
  showPrice?: boolean;
  invalid?: boolean;
  describedBy?: string;
  size?: 'sm' | 'md';
  buttonRef?: React.Ref<HTMLButtonElement>;
}

const GAP = 6;
const EDGE = 8;

/**
 * Size picker: a compact chip that opens a floating, frosted list with a check on the chosen size.
 * The list is portalled to <body> so the bag drawer's scroll area cannot clip it, and it is kept inside the viewport.
 */
export const SizeDropdown: React.FC<SizeDropdownProps> = ({
  id,
  options,
  value,
  onChange,
  placeholder = 'Select size',
  ariaLabel,
  labelledBy,
  showPrice,
  invalid,
  describedBy,
  size = 'md',
  buttonRef,
}) => {
  const autoId = useId();
  const triggerId = id ?? `size-${autoId}`;
  const listId = `${triggerId}-list`;
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [pos, setPos] = useState<{ top: number; left: number; minWidth: number; maxHeight: number; above: boolean } | null>(null);

  const selected = options.find((o) => o.value === value);

  const setTrigger = useCallback(
    (el: HTMLButtonElement | null) => {
      triggerRef.current = el;
      if (typeof buttonRef === 'function') buttonRef(el);
      else if (buttonRef) (buttonRef as React.MutableRefObject<HTMLButtonElement | null>).current = el;
    },
    [buttonRef]
  );

  const firstEnabled = (from: number, step: 1 | -1) => {
    for (let i = from; i >= 0 && i < options.length; i += step) if (options[i].inStock) return i;
    return -1;
  };

  const openList = (startAt?: 'first' | 'last') => {
    const current = options.findIndex((o) => o.value === value);
    let start = current >= 0 ? current : firstEnabled(0, 1);
    if (startAt === 'last' && current < 0) start = firstEnabled(options.length - 1, -1);
    setActive(start);
    setOpen(true);
  };

  const close = (refocus = true) => {
    setOpen(false);
    setPos(null);
    if (refocus) triggerRef.current?.focus();
  };

  const choose = (i: number) => {
    const o = options[i];
    if (!o || !o.inStock) return;
    if (o.value !== value) onChange(o.value);
    close();
  };

  // Place the list under the chip, or above when there is more room there; keep it on screen.
  const place = useCallback(() => {
    const t = triggerRef.current;
    const list = listRef.current;
    if (!t || !list) return;
    const r = t.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const below = vh - r.bottom - GAP - EDGE;
    const aboveSpace = r.top - GAP - EDGE;
    // Full height including the border, so a list that fits never gets a scrollbar.
    const natural = list.scrollHeight + (list.offsetHeight - list.clientHeight);
    const above = natural > below && aboveSpace > below;
    const maxHeight = Math.max(120, Math.min(natural, above ? aboveSpace : below));
    const minWidth = Math.min(Math.max(r.width, 180), vw - EDGE * 2);
    const width = Math.min(Math.max(list.offsetWidth, minWidth), vw - EDGE * 2);
    const left = Math.max(EDGE, Math.min(r.left, vw - EDGE - width));
    const top = above ? r.top - GAP - Math.min(natural, maxHeight) : r.bottom + GAP;
    setPos({ top, left, minWidth, maxHeight, above });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    place();
    // Focus the list before the next key arrives, so arrow keys land on it.
    listRef.current?.focus({ preventScroll: true });
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (listRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      close(false);
    };
    const onScroll = (e: Event) => {
      if (listRef.current && e.target instanceof Node && listRef.current.contains(e.target)) return;
      // Follow the chip while the page or drawer scrolls; close once the chip has left the screen.
      const r = triggerRef.current?.getBoundingClientRect();
      if (!r || r.bottom < 0 || r.top > window.innerHeight) close(false);
      else place();
    };
    const onResize = () => close(false);
    // Capture Escape before the bag drawer's own window listener sees it, so only the list closes.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      close();
    };
    window.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onDown, true);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey, true);
    };
    // close is stable enough for these listeners; they are rebound each time the list opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, place]);

  // Keep the highlighted option in view while moving with the keyboard.
  useEffect(() => {
    if (!open || active < 0) return;
    document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active, listId]);

  const onTriggerKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openList('first');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      openList('last');
    }
  };

  const onListKey = (e: React.KeyboardEvent) => {
    const move = (step: 1 | -1) => {
      const next = firstEnabled(active + step, step);
      if (next >= 0) setActive(next);
    };
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); move(1); break;
      case 'ArrowUp': e.preventDefault(); move(-1); break;
      case 'Home': e.preventDefault(); setActive(firstEnabled(0, 1)); break;
      case 'End': e.preventDefault(); setActive(firstEnabled(options.length - 1, -1)); break;
      case 'Enter':
      case ' ': e.preventDefault(); choose(active); break;
      case 'Tab': close(); break;
      default: {
        // Jump to the next size starting with the typed character.
        if (e.key.length === 1) {
          const k = e.key.toLowerCase();
          for (let n = 1; n <= options.length; n++) {
            const i = (active + n) % options.length;
            if (options[i].inStock && options[i].label.toLowerCase().replace(/^size\s+/, '').startsWith(k)) { setActive(i); break; }
          }
        }
      }
    }
  };

  return (
    <>
      <button
        ref={setTrigger}
        id={triggerId}
        type="button"
        className={`size-dd size-dd-${size}${open ? ' is-open' : ''}${invalid ? ' is-invalid' : ''}${selected ? '' : ' is-empty'}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={ariaLabel ? `${ariaLabel}: ${selected ? selected.label : placeholder}` : undefined}
        aria-labelledby={ariaLabel ? undefined : labelledBy ? `${labelledBy} ${triggerId}` : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onTriggerKey}
      >
        <span className="size-dd-value">{selected ? selected.label : value || placeholder}</span>
        <ChevronsUpDown className="size-dd-icon" size={size === 'sm' ? 15 : 17} strokeWidth={2.2} aria-hidden="true" />
      </button>

      {open &&
        createPortal(
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            tabIndex={-1}
            aria-labelledby={labelledBy ?? triggerId}
            aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
            className={`size-dd-list${pos?.above ? ' is-above' : ''}`}
            style={
              pos
                ? { top: pos.top, left: pos.left, minWidth: pos.minWidth, maxHeight: pos.maxHeight }
                : { top: 0, left: 0, opacity: 0, pointerEvents: 'none' }
            }
            onKeyDown={onListKey}
          >
            {options.map((o, i) => {
              const isSel = o.value === value;
              return (
                <li
                  key={o.value}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={isSel}
                  aria-disabled={!o.inStock || undefined}
                  className={`size-dd-option${i === active ? ' is-active' : ''}${isSel ? ' is-selected' : ''}${o.inStock ? '' : ' is-disabled'}`}
                  onPointerMove={() => o.inStock && i !== active && setActive(i)}
                  onClick={() => choose(i)}
                >
                  <span className="size-dd-check" aria-hidden="true">{isSel && <Check size={18} strokeWidth={2.6} />}</span>
                  <span className="size-dd-label">{o.label}</span>
                  {!o.inStock ? (
                    <span className="size-dd-meta">Sold out</span>
                  ) : showPrice && o.price !== undefined ? (
                    <span className="size-dd-meta">₹{o.price.toLocaleString('en-IN')}</span>
                  ) : null}
                </li>
              );
            })}
          </ul>,
          document.body
        )}
    </>
  );
};

export default SizeDropdown;
