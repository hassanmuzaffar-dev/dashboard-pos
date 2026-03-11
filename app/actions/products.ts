'use server';

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/db";
import redis from "@/lib/redis";

const ITEMS_PER_PAGE = 6;

export async function getProducts() {
    return await prisma.product.findMany();
}

export async function getFilteredProducts(query: string, currentPage: number) {
    const offset = (currentPage - 1) * ITEMS_PER_PAGE;

    return await prisma.product.findMany({
        where: {
            name: {
                contains: query,
                mode: 'insensitive',
            },
        },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: ITEMS_PER_PAGE,
    });
}

export async function getProductPages(query: string) {
    const count = await prisma.product.count({
        where: {
            name: {
                contains: query,
                mode: 'insensitive',
            },
        },
    });

    return Math.ceil(count / ITEMS_PER_PAGE);
}

export async function getProductById(id: number) {
    try {
        const cachedProduct = await redis.hGetAll(`product:${id}`);
        if (cachedProduct && Object.keys(cachedProduct).length > 0) {
            return {
                ...cachedProduct,
                id: Number(cachedProduct.id),
                price: Number(cachedProduct.price),
                stock: Number(cachedProduct.stock),
                createdAt: new Date(), // Cache doesn't store dates easily, we can add if needed
                updatedAt: new Date(),
            };
        }
    } catch (error) {
        console.error("Redis Get Error:", error);
    }

    const product = await prisma.product.findUnique({ where: { id } });

    if (product) {
        try {
            await redis.hSet(`product:${product.id}`, {
                id: String(product.id),
                name: product.name,
                price: String(product.price),
                stock: String(product.stock),
            });
            await redis.expire(`product:${product.id}`, 3600);
        } catch (error) {
            console.error("Redis Set Error:", error);
        }
    }
    return product;
}

export async function createProduct(formData: FormData) {
    const product = await prisma.product.create({
        data: {
            name: formData.get('name') as string,
            price: Number(formData.get('price')),
            stock: Number(formData.get('stock')),
        },
    });

    try {
        await redis.hSet(`product:${product.id}`, {
            id: String(product.id),
            name: product.name,
            price: String(product.price),
            stock: String(product.stock),
        });
        await redis.expire(`product:${product.id}`, 3600);
    } catch (error) {
        console.error("Redis Cache Error:", error);
    }

    revalidatePath("/");
    redirect("/");
}

export async function deleteProduct(id: number) {
    await prisma.product.delete({ where: { id } });
    try {
        await redis.del(`product:${id}`);
    } catch (error) {
        console.error("Redis Delete Error:", error);
    }
    revalidatePath("/");
    redirect("/");
}

export async function updateProduct(id: number, formData: FormData) {
    const product = await prisma.product.update({
        where: { id },
        data: {
            name: formData.get('name') as string,
            price: Number(formData.get('price')),
            stock: Number(formData.get('stock')),
        },
    });

    try {
        await redis.hSet(`product:${id}`, {
            id: String(product.id),
            name: product.name,
            price: String(product.price),
            stock: String(product.stock),
        });
        await redis.expire(`product:${id}`, 3600);
    } catch (error) {
        console.error("Redis Update Error:", error);
    }

    revalidatePath("/");
    redirect("/");
}

export async function getTopSellingProducts(limit: number = 5) {
    try {
        // Get top product IDs from Redis Sorted Set (highest score first)
        const topProducts = await redis.zRangeWithScores('top_selling_products', 0, limit - 1, { REV: true });

        if (topProducts.length === 0) return [];

        // Fetch product details from DB or Cache
        const productsWithScores = await Promise.all(
            topProducts.map(async (p) => {
                const product = await getProductById(Number(p.value));
                return {
                    ...product,
                    salesCount: p.score,
                };
            })
        );

        return productsWithScores;
    } catch (error) {
        console.error("Redis Get Top Selling Error:", error);
        return [];
    }
}

