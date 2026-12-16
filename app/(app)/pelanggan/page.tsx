import type { Metadata } from "next"

import { CustomerManager } from "@/components/pelanggan/customer-manager"

export const metadata: Metadata = { title: "Pelanggan" }

export default function PelangganPage() {
  return <CustomerManager />
}
