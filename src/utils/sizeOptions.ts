import type { CartItem, Product } from '../types';

export interface SizeOption {
  value: string;
  label: string;
  /** Selling price of this option (priced options only). */
  price?: number;
  inStock: boolean;
}

export interface SizeChoice {
  kind: 'variant' | 'size';
  /** "Size / option" for priced options, "Size" for a plain list. */
  label: string;
  options: SizeOption[];
}

/**
 * What a customer picks from on a product. Priced options ("variants") win over
 * the plain sizes list, exactly as the product page always did. Null when the
 * product has nothing to choose.
 */
export function getSizeChoice(product: Product | undefined): SizeChoice | null {
  if (!product) return null;
  if (product.variants && product.variants.length > 0) {
    return {
      kind: 'variant',
      label: 'Size / option',
      options: product.variants.map((v) => ({
        value: v.name,
        label: v.name,
        price: v.price !== undefined ? v.price : product.price + (v.priceDelta || 0),
        inStock: v.inStock !== false,
      })),
    };
  }
  const sizes = (product.sizes ?? []).map((s) => String(s).trim()).filter(Boolean);
  if (sizes.length > 0) {
    return { kind: 'size', label: 'Size', options: sizes.map((s) => ({ value: s, label: s, inStock: true })) };
  }
  return null;
}

/** Two or more options: the customer has to choose one before it can be bought. */
export const mustChooseSize = (product: Product | undefined): boolean =>
  (getSizeChoice(product)?.options.length ?? 0) >= 2;

/** A product with exactly one option has it chosen for the customer; with several, nothing is chosen. */
export function defaultSelection(product: Product | undefined): { variant: string; size: string } {
  const choice = getSizeChoice(product);
  if (!choice || choice.options.length !== 1) return { variant: '', size: '' };
  return choice.kind === 'variant' ? { variant: choice.options[0].value, size: '' } : { variant: '', size: choice.options[0].value };
}

/** A bag line from before size choice was required: it has several options but none was picked. */
export const cartLineNeedsSize = (item: CartItem): boolean =>
  mustChooseSize(item.product) && !item.selectedVariant && !item.selectedSize;

/**
 * Lowest and highest price across a product's priced options. `varies` is true when the options do not all cost
 * the same, which is when a card or page should say "From".
 */
export function priceRange(product: Product | undefined): { min: number; max: number; varies: boolean } | null {
  const choice = getSizeChoice(product);
  if (!choice || choice.kind !== 'variant') return null;
  const prices = choice.options.filter((o) => o.inStock).map((o) => o.price).filter((p): p is number => typeof p === 'number');
  const all = prices.length > 0 ? prices : choice.options.map((o) => o.price).filter((p): p is number => typeof p === 'number');
  if (all.length === 0) return null;
  const min = Math.min(...all);
  const max = Math.max(...all);
  return { min, max, varies: min !== max };
}

/** Every option is sold out. */
export const allOptionsSoldOut = (product: Product | undefined): boolean => {
  const options = getSizeChoice(product)?.options ?? [];
  return options.length > 0 && options.every((o) => !o.inStock);
};
