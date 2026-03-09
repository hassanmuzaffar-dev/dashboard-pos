import { getProductById, updateProduct } from "@/app/actions/products";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const product = await getProductById(Number(id));

    const updateProductWithId = updateProduct.bind(null, Number(id));

    return (
        <div>
            <h1>Edit Product</h1>
            <form action={updateProductWithId} >
                <input type="text" name="name" placeholder="Name" defaultValue={product?.name} />
                <input type="number" name="price" placeholder="Price" defaultValue={product?.price} />
                <input type="number" name="stock" placeholder="Stock" defaultValue={product?.stock} />
                <button type="submit">Update</button>
            </form>
        </div>
    );
}