'use server';

import prisma from "@/lib/db";
import redis from "@/lib/redis";
import { orderQueue } from "@/lib/queue";
import { revalidatePath } from "next/cache";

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

    const order = await prisma.$transaction(async (tx) => {
        // Create the order with its items
        const order = await tx.order.create({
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

        // Reduce stock for each product and update top-selling tracking
        for (const item of input.items) {
            await tx.product.update({
                where: { id: item.productId },
                data: {
                    stock: {
                        decrement: item.quantity,
                    },
                },
            });

            try {
                // Increment the product's sales count in Redis Sorted Set
                await redis.zIncrBy('top_selling_products', item.quantity, String(item.productId));

                // Also update the stock in Hash cache if it exists
                const cached = await redis.hExists(`product:${item.productId}`, 'stock');
                if (cached) {
                    await redis.hIncrBy(`product:${item.productId}`, 'stock', -item.quantity);
                }
            } catch (error) {
                console.error("Redis Order Update Error:", error);
            }
        }

        return order;
    });

    try {
        // Push order processing to background queue
        await orderQueue.add('processOrder', { orderId: order.id });
    } catch (error) {
        console.error("Failed to add job to orderQueue:", error);
    }

    revalidatePath("/");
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
