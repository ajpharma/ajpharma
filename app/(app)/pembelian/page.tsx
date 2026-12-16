import type { Metadata } from "next"

import { PurchaseManager } from "@/components/pembelian/purchase-manager"

export const metadata: Metadata = { title: "Pembelian" }

export default function PembelianPage() {
  return <PurchaseManager />
}
