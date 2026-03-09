import { getProductById, updateProduct } from "@/app/actions/products";
import { ProductForm } from "@/components/Form";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const product = await getProductById(Number(id));

    const updateProductWithId = updateProduct.bind(null, Number(id));

    return (
        <div className="container mx-auto py-10 flex justify-center">
            <ProductForm
                mode="edit"
                defaultValues={{
                    name: product?.name ?? "",
                    price: product?.price ?? 0,
                    stock: product?.stock ?? 0,
                }}
                action={updateProductWithId}
            />
        </div>
    );
}