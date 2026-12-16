"use client"

import { PrinterIcon } from "lucide-react"

import { useStore } from "@/components/store-provider"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { formatDate, formatRupiah, formatTime } from "@/lib/format"
import type { Transaction } from "@/lib/types"

export function ReceiptDialog({
  transaction,
  onOpenChange,
}: {
  transaction: Transaction | null
  onOpenChange: (open: boolean) => void
}) {
  const { customers } = useStore()
  const customer = customers.find((c) => c.id === transaction?.customerId)

  return (
    <Dialog open={!!transaction} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Transaksi Berhasil</DialogTitle>
          <DialogDescription>Struk siap dicetak untuk pelanggan.</DialogDescription>
        </DialogHeader>
        {transaction ? (
          <div className="flex flex-col gap-3 rounded-lg border border-dashed p-4 font-mono text-xs">
            <div className="flex flex-col items-center gap-0.5 text-center">
              <span className="text-sm font-semibold">AJ PHARMA</span>
              <span className="text-muted-foreground">Jl. Kesehatan No. 1 · 0812-0000-1111</span>
            </div>
            <Separator />
            <div className="flex flex-col gap-0.5">
              <div className="flex justify-between">
                <span>{transaction.id}</span>
                <span>
                  {formatDate(transaction.date)} {formatTime(transaction.date)}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Kasir: {transaction.cashier}</span>
                <span>{customer?.name ?? "Umum"}</span>
              </div>
            </div>
            <Separator />
            <ul className="flex flex-col gap-1.5">
              {transaction.items.map((item) => (
                <li key={item.productId} className="flex flex-col">
                  <span>{item.name}</span>
                  <div className="flex justify-between text-muted-foreground">
                    <span>
                      {item.qty} x {formatRupiah(item.price)}
                    </span>
                    <span className="text-foreground">{formatRupiah(item.qty * item.price)}</span>
                  </div>
                </li>
              ))}
            </ul>
            <Separator />
            <div className="flex flex-col gap-0.5">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatRupiah(transaction.subtotal)}</span>
              </div>
              {transaction.discount > 0 ? (
                <div className="flex justify-between">
                  <span>Diskon</span>
                  <span>-{formatRupiah(transaction.discount)}</span>
                </div>
              ) : null}
              <div className="flex justify-between text-sm font-semibold">
                <span>TOTAL</span>
                <span>{formatRupiah(transaction.total)}</span>
              </div>
              <div className="flex justify-between">
                <span>{transaction.paymentMethod}</span>
                <span>{formatRupiah(transaction.paid)}</span>
              </div>
              <div className="flex justify-between">
                <span>Kembali</span>
                <span>{formatRupiah(transaction.change)}</span>
              </div>
            </div>
            <Separator />
            <p className="text-center text-muted-foreground">Semoga lekas sembuh. Terima kasih!</p>
          </div>
        ) : null}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Transaksi Baru
          </Button>
          <Button onClick={() => window.print()}>
            <PrinterIcon data-icon="inline-start" />
            Cetak Struk
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
