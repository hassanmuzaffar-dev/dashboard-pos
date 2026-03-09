'use client';

import { deleteProduct } from "@/app/actions/products";

export default function DeleteButton({ id }: { id: number }) {
    return (
        <button onClick={() => deleteProduct(id)}>Delete</button>
    );
}