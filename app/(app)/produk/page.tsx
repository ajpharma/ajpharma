import type { Metadata } from "next"

import { ProductManager } from "@/components/produk/product-manager"

export const metadata: Metadata = { title: "Produk" }

export default function ProdukPage() {
  return <ProductManager />
}
