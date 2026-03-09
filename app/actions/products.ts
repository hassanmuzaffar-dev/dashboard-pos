'use server';

import { redirect } from "next/navigation";
import prisma from "@/lib/db";

export async function getProducts() {
    return await prisma.product.findMany();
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
