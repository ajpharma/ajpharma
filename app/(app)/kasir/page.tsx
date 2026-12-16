import type { Metadata } from "next"

import { PageShell } from "@/components/layout/page-shell"
import { PosTerminal } from "@/components/pos/pos-terminal"

export const metadata: Metadata = { title: "Kasir" }

export default function KasirPage() {
  return (
    <PageShell module="kasir" title="Kasir" description="Catat penjualan obat bebas maupun resep, lalu cetak struk.">
      <PosTerminal />
    </PageShell>
  )
}
