import { getProducts } from "@/app/actions/products";
import { Product } from "@/types/products";
import Link from "next/link";
import DeleteButton from "@/components/DeleteButton";

export default function Home() {
  return (
    <div>
      <h1>Products</h1>
      <Link href="/create">Create Product</Link>
      <ul>
        {getProducts().then((products) => (
          products.map((product: Product) => (
            <div key={product.id}>
              <li>{product.name} - {product.price} - {product.stock} - {new Date(product.updatedAt).toDateString()}</li>
              <DeleteButton id={product.id} />
              <Link href={`/edit/${product.id}`}>Edit</Link>
            </div>
          ))
        ))}
      </ul>
    </div>
  );
}
