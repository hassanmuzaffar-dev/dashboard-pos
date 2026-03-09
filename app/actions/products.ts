'use server';

import { redirect } from "next/navigation";
import prisma from "@/lib/db";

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
    return await prisma.product.findUnique({ where: { id } });
}

export async function createProduct(formData: FormData) {
    await prisma.product.create({
        data: {
            name: formData.get('name') as string,
            price: Number(formData.get('price')),
            stock: Number(formData.get('stock')),
        },
    });

    redirect("/");
}

export async function deleteProduct(id: number) {
    await prisma.product.delete({ where: { id } });
    redirect("/");
}

export async function updateProduct(id: number, formData: FormData) {
    await prisma.product.update({
        where: { id },
        data: {
            name: formData.get('name') as string,
            price: Number(formData.get('price')),
            stock: Number(formData.get('stock')),
        },
    });
    redirect("/");
}
