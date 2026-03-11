import { getProducts, getFilteredProducts, getProductPages } from "@/app/actions/products";
export const revalidate = 30;
import Link from "next/link";
import { Suspense } from "react";
import { DataTable } from "./data-table";
import { columns } from "./columns";
import { TakeOrder } from "@/components/TakeOrder";
import { ViewOrders } from "@/components/ViewOrders";
import { Search } from "@/components/Search";
import { Pagination } from "@/components/Pagination";
import SignOutButton from "@/components/signoutButton";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";

export default async function Home(props: {
  searchParams?: Promise<{
    query?: string;
    page?: string;
  }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect("/login");
  }
  const searchParams = await props.searchParams;
  const query = searchParams?.query || "";
  const currentPage = Number(searchParams?.page) || 1;

  const [filteredProducts, totalPages, allProducts] = await Promise.all([
    getFilteredProducts(query, currentPage),
    getProductPages(query),
    getProducts(),
  ]);

  return (
    <div className="container mx-auto py-10">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Products</h1>
        <div className="flex gap-2">
          <ViewOrders />
          <TakeOrder products={allProducts} />
          <Link href="/create" className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md">Create Product</Link>
          <SignOutButton />
        </div>
      </div>

      <div className="flex items-center py-4">
        <Search placeholder="Search products..." />
      </div>

      <Suspense key={query + currentPage} fallback={<div className="h-24 flex items-center justify-center text-muted-foreground">Loading...</div>}>
        <DataTable columns={columns} data={filteredProducts} />
      </Suspense>

      <Pagination totalPages={totalPages} />
    </div>
  );
}
