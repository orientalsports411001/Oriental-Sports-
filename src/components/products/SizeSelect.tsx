import React from 'react';
import type { SizeOption } from '../../utils/sizeOptions';

interface SizeSelectProps {
  id: string;
  label: string;
  options: SizeOption[];
  value: string;
  onChange: (value: string) => void;
  /** Show each option's price next to its name (priced options). */
  showPrice?: boolean;
  error?: string | null;
  selectRef?: React.Ref<HTMLSelectElement>;
}

/** Native dropdown, so phones open their own picker. Nothing is chosen until the customer picks. */
export const SizeSelect: React.FC<SizeSelectProps> = ({ id, label, options, value, onChange, showPrice, error, selectRef }) => (
  <div className={`pdp-option pdp-size${error ? ' has-error' : ''}`}>
    <label htmlFor={id} className="field-label">{label}</label>
    <select
      id={id}
      ref={selectRef}
      className="select"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? `${id}-error` : undefined}
    >
      <option value="">Select {label.toLowerCase()}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value} disabled={!o.inStock}>
          {o.label}
          {showPrice && o.price !== undefined ? ` — ₹${o.price.toLocaleString('en-IN')}` : ''}
          {!o.inStock ? ' (out of stock)' : ''}
        </option>
      ))}
    </select>
    {error && (
      <p id={`${id}-error`} role="alert" className="pdp-size-error">{error}</p>
    )}
  </div>
);

export default SizeSelect;
