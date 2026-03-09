'use server';

import prisma from "@/lib/db";

interface OrderItemInput {
    productId: number;
    quantity: number;
    price: number;
}

interface CreateOrderInput {
    customerName: string;
    customerPhone: string;
    customerAddress: string;
    items: OrderItemInput[];
}

export async function createOrder(input: CreateOrderInput) {
    const totalAmount = input.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    await prisma.$transaction(async (tx) => {
        // Create the order with its items
        await tx.order.create({
            data: {
                customerName: input.customerName,
                customerPhone: input.customerPhone,
                customerAddress: input.customerAddress,
                totalAmount,
                OrderItems: {
                    create: input.items.map((item) => ({
                        productId: item.productId,
                        quantity: item.quantity,
                        price: item.price,
                    })),
                },
            },
        });

        // Reduce stock for each product
        for (const item of input.items) {
            await tx.product.update({
                where: { id: item.productId },
                data: {
                    stock: {
                        decrement: item.quantity,
                    },
                },
            });
        }
    });
}

export async function getOrders() {
    return await prisma.order.findMany({
        include: {
            OrderItems: {
                include: {
                    product: true,
                },
            },
        },
        orderBy: {
            createdAt: 'desc',
        },
    });
}
