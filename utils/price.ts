import type { CartItemData, TotalAmounts } from '../types/types';

export const TAX_RATE = 0.08;

export function parsePrice(priceText: string): number {
    return Number(priceText.replace('$', ''));
}

export function roundCurrency(amount: number) {
    return Number(amount.toFixed(2));
}

export function calculateTotalAmounts(itemsInCart: CartItemData[]): TotalAmounts {
    const subtotal = roundCurrency(
        itemsInCart.reduce((acc, item) => acc + item.itemData.price * item.quantity, 0),
    );
    const tax = roundCurrency(subtotal * TAX_RATE);
    const total = roundCurrency(subtotal + tax);
    return { subtotal, tax, total };
}
