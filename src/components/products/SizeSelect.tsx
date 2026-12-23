import React from 'react';
import type { SizeOption } from '../../utils/sizeOptions';
import { SizeDropdown } from './SizeDropdown';

interface SizeSelectProps {
  id: string;
  label: string;
  options: SizeOption[];
  value: string;
  onChange: (value: string) => void;
  /** Show each option's price next to its name (priced options). */
  showPrice?: boolean;
  error?: string | null;
  selectRef?: React.Ref<HTMLButtonElement>;
}

/** Size picker on the product page. Nothing is chosen until the customer picks. */
export const SizeSelect: React.FC<SizeSelectProps> = ({ id, label, options, value, onChange, showPrice, error, selectRef }) => (
  <div className={`pdp-option pdp-size${error ? ' has-error' : ''}`}>
    <span id={`${id}-label`} className="field-label">{label}</span>
    <SizeDropdown
      id={id}
      labelledBy={`${id}-label`}
      options={options}
      value={value}
      onChange={onChange}
      placeholder={`Select ${label.toLowerCase()}`}
      showPrice={showPrice}
      invalid={!!error}
      describedBy={error ? `${id}-error` : undefined}
      buttonRef={selectRef}
    />
    {error && (
      <p id={`${id}-error`} role="alert" className="pdp-size-error">{error}</p>
    )}
  </div>
);

export default SizeSelect;
