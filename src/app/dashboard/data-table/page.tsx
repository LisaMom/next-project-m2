import { Suspense } from "react"
import { ProductTableType } from "./columns"
import { DataTable } from "./data-table"

interface ProductsResponse {
  products: ProductTableType[]
}

async function getData(): Promise<ProductTableType[]> {
  const baseUrl =
    process.env.NEXT_PUBLIC_DUMMY_BASE_URL ?? "https://dummyjson.com"
  const response = await fetch(`${baseUrl}/products`)
  if (!response.ok) {
    return []
  }
  const productsData: ProductsResponse = await response.json()
  return productsData.products ?? []
}

async function ProductsTableSection() {
  const products = await getData()
  return <DataTable data={products} />
}

export default function DemoPage() {
  return (
    <div className="container mx-auto py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Products Data Table</h1>
        <p className="text-sm text-muted-foreground">
          Manage products with search, category filter, sorting, pagination, and row actions.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="rounded-md border p-8 text-center text-sm text-muted-foreground">
            Loading products...
          </div>
        }
      >
        <ProductsTableSection />
      </Suspense>
    </div>
  )
}
