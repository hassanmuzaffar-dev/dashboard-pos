import { Product } from "./products";

export interface Order {
    id: number;
    customerName: string;
    customerPhone: string;
    customerAddress: string;
    totalAmount: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface OrderItem {
    id: number;
    orderId: number;
    productId: number;
    quantity: number;
    price: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface OrderItemWithProduct extends OrderItem {
    product: Product
}
