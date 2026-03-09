import { createProduct } from "@/app/actions/products";

export default function CreateProduct() {
    return (
        <div>
            <h1>Create Product</h1>
            <form action={createProduct} >
                <input type="text" name="name" placeholder="Name" />
                <input type="number" name="price" placeholder="Price" />
                <input type="number" name="stock" placeholder="Stock" />
                <button type="submit">Create</button>
            </form>
        </div >
    );
}