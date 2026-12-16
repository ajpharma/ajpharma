import type { Metadata } from "next"

import { StockManager } from "@/components/stok/stock-manager"

export const metadata: Metadata = { title: "Stok Obat" }

export default function StokPage() {
  return <StockManager />
}
