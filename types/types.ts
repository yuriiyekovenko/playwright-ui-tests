export type ItemData = {
    name: string;
    price: number;
    priceText: string;
    description: string;
};

export type CustomerInfo = {
    firstName: string;
    lastName: string;
    zipCode: string;
};

export type SortOrder = 'az' | 'za' | 'lohi' | 'hilo';

export type CartItemData = {
    itemData: ItemData;
    quantity: number;
};

export type TotalAmounts = {
    subtotal: number;
    tax: number;
    total: number;
};
