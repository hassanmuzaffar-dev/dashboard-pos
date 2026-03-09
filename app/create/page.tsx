import { createProduct } from "@/app/actions/products";
import { ProductForm } from "@/components/Form";

export default function CreateProduct() {
    return (
        <div className="container mx-auto py-10 flex justify-center">
            <ProductForm mode="create" action={createProduct} />
        </div>
    );
}