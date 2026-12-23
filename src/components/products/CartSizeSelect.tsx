import React from 'react';
import type { CartItem } from '../../types';
import { getSizeChoice } from '../../utils/sizeOptions';
import { SizeDropdown } from './SizeDropdown';

interface CartSizeSelectProps {
  item: CartItem;
  /** Position of the line in the bag, used to build a unique id. */
  index: number;
  onChange: (value: string) => void;
}

/**
 * Size picker on a bag line, so the size can be changed without going back to the product.
 * Only shown when the product has two or more sizes; a single size is shown as text by the caller.
 * No price in the list: the line's own price updates when the size changes.
 */
export const CartSizeSelect: React.FC<CartSizeSelectProps> = ({ item, index, onChange }) => {
  const choice = getSizeChoice(item.product);
  if (!choice || choice.options.length < 2) return null;

  const value = (choice.kind === 'variant' ? item.selectedVariant : item.selectedSize) ?? '';

  return (
    <div className="cart-size">
      <SizeDropdown
        id={`cart-size-${item.product.id}-${index}`}
        size="sm"
        ariaLabel={`Size for ${item.product.name}`}
        options={choice.options}
        value={value}
        onChange={onChange}
        invalid={!value}
      />
    </div>
  );
};

export default CartSizeSelect;
