import { getProducts } from "@/app/actions/products";
import Link from "next/link";
import { DataTable } from "./data-table";
import { columns } from "./columns";

export default async function Home() {
  const products = await getProducts();

  return (
    <div className="container mx-auto py-10">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Products</h1>
        <Link href="/create" className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md">Create Product</Link>
      </div>

      <div className="container mx-auto py-10">
        <DataTable columns={columns} data={products} />
      </div>

      {/* <ul>
        {getProducts().then((products) => (
          products.map((product: Product) => (
            <div key={product.id}>
              <li>{product.name} - {product.price} - {product.stock} - {new Date(product.updatedAt).toDateString()}</li>
              <DeleteButton id={product.id} />
              <Link href={`/edit/${product.id}`}>Edit</Link>
            </div>
          ))
        ))}
      </ul> */}
    </div>
  );
}
