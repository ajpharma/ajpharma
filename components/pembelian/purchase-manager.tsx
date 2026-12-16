"use client"

import * as React from "react"
import { CheckIcon, PlusIcon, XIcon } from "lucide-react"
import { toast } from "sonner"

import { PageShell } from "@/components/layout/page-shell"
import { PurchaseFormDialog } from "@/components/pembelian/purchase-form-dialog"
import { useStore } from "@/components/store-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatDate, formatRupiah } from "@/lib/format"
import type { PurchaseStatus } from "@/lib/types"

const statusVariant: Record<PurchaseStatus, "outline" | "secondary" | "destructive"> = {
  Dipesan: "outline",
  Diterima: "secondary",
  Dibatalkan: "destructive",
}

export function PurchaseManager() {
  const { purchases, suppliers, receivePurchase, cancelPurchase } = useStore()
  const [open, setOpen] = React.useState(false)

  const pending = purchases.filter((p) => p.status === "Dipesan")
  const monthTotal = purchases.filter((p) => p.status === "Diterima").reduce((sum, p) => sum + p.total, 0)

  return (
    <PageShell
      module="pembelian"
      title="Pembelian"
      description="Pesanan ke Pedagang Besar Farmasi (PBF) dan penerimaan barang masuk."
      actions={
        <Button onClick={() => setOpen(true)}>
          <PlusIcon data-icon="inline-start" />
          Buat Pesanan
        </Button>
      }
    >
      <div className="grid grid-cols-1 gap-4 px-4 @xl/main:grid-cols-3 lg:px-6">
        <Card>
          <CardHeader>
            <CardDescription>Menunggu penerimaan</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{pending.length} pesanan</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Nilai pesanan terbuka</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {formatRupiah(pending.reduce((sum, p) => sum + p.total, 0))}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Total pembelian diterima</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{formatRupiah(monthTotal)}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="px-4 lg:px-6">
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow>
                <TableHead>No. PO</TableHead>
                <TableHead>Tanggal</TableHead>
                <TableHead>Distributor</TableHead>
                <TableHead>Item</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {purchases.map((po) => (
                <TableRow key={po.id}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-mono text-xs">{po.id}</span>
                      <span className="text-xs text-muted-foreground">Faktur {po.invoiceNo}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(po.date)}</TableCell>
                  <TableCell className="font-medium">
                    {suppliers.find((s) => s.id === po.supplierId)?.name ?? "-"}
                  </TableCell>
                  <TableCell className="max-w-64">
                    <span className="line-clamp-2 text-sm text-muted-foreground">
                      {po.items.map((item) => `${item.name} ×${item.qty}`).join(", ")}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">{formatRupiah(po.total)}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[po.status]}>{po.status}</Badge>
                  </TableCell>
                  <TableCell>
                    {po.status === "Dipesan" ? (
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          onClick={() => {
                            receivePurchase(po.id)
                            toast.success(`${po.id} diterima, stok bertambah`)
                          }}
                        >
                          <CheckIcon data-icon="inline-start" />
                          Terima
                        </Button>
                        <Button
                          size="icon-sm"
                          variant="outline"
                          aria-label={`Batalkan ${po.id}`}
                          onClick={() => {
                            cancelPurchase(po.id)
                            toast.info(`${po.id} dibatalkan`)
                          }}
                        >
                          <XIcon />
                        </Button>
                      </div>
                    ) : null}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <PurchaseFormDialog open={open} onOpenChange={setOpen} />
    </PageShell>
  )
}
