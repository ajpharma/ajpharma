"use client"

import * as React from "react"
import { PlusIcon, Trash2Icon } from "lucide-react"
import { toast } from "sonner"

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
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { formatRupiah, TODAY } from "@/lib/format"

type Line = { productId: string; qty: number; cost: number }

export function PurchaseFormDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { suppliers, products, createPurchase } = useStore()
  const [supplierId, setSupplierId] = React.useState("")
  const [invoiceNo, setInvoiceNo] = React.useState("")
  const [note, setNote] = React.useState("")
  const [lines, setLines] = React.useState<Line[]>([])

  React.useEffect(() => {
    if (!open) return
    const supplier = suppliers[0]?.id ?? ""
    setSupplierId(supplier)
    setInvoiceNo("")
    setNote("")
    const suggestions = products
      .filter((p) => p.supplierId === supplier && p.stock <= p.minStock)
      .map((p) => ({ productId: p.id, qty: Math.max(p.minStock * 2 - p.stock, 1), cost: p.buyPrice }))
    setLines(suggestions)
  }, [open, suppliers, products])

  const supplierItems = suppliers.map((s) => ({ value: s.id, label: s.name }))
  const productItems = products.map((p) => ({ value: p.id, label: `${p.name} (stok ${p.stock})` }))
  const total = lines.reduce((sum, line) => sum + line.qty * line.cost, 0)

  function updateLine(index: number, patch: Partial<Line>) {
    setLines((prev) => prev.map((line, i) => (i === index ? { ...line, ...patch } : line)))
  }

  function addLine() {
    const first = products[0]
    if (first) setLines((prev) => [...prev, { productId: first.id, qty: 1, cost: first.buyPrice }])
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const valid = lines.filter((line) => line.qty > 0)
    if (!supplierId || valid.length === 0) {
      toast.error("Pilih distributor dan minimal satu produk")
      return
    }
    createPurchase({
      date: `${TODAY}T${new Date().toTimeString().slice(0, 8)}`,
      supplierId,
      invoiceNo: invoiceNo || "-",
      note,
      items: valid.map((line) => ({
        ...line,
        name: products.find((p) => p.id === line.productId)?.name ?? "",
      })),
      total: valid.reduce((sum, line) => sum + line.qty * line.cost, 0),
    })
    toast.success("Pesanan pembelian dibuat")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
        <form onSubmit={submit} className="flex flex-col gap-6">
          <DialogHeader>
            <DialogTitle>Buat Pesanan Pembelian</DialogTitle>
            <DialogDescription>
              Produk yang stoknya menipis dari distributor terpilih ditambahkan otomatis.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="po-supplier">Distributor (PBF)</FieldLabel>
              <Select items={supplierItems} value={supplierId} onValueChange={(v) => v && setSupplierId(v as string)}>
                <SelectTrigger id="po-supplier" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {supplierItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="po-invoice">No. faktur (opsional)</FieldLabel>
              <Input id="po-invoice" value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} />
            </Field>
          </FieldGroup>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Item pesanan</span>
              <Button type="button" variant="outline" size="sm" onClick={addLine}>
                <PlusIcon data-icon="inline-start" />
                Tambah item
              </Button>
            </div>
            {lines.length === 0 ? (
              <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
                Belum ada item. Tambahkan produk yang ingin dipesan.
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {lines.map((line, index) => (
                  <li key={index} className="grid grid-cols-[1fr_5rem_7rem_auto] items-center gap-2">
                    <Select
                      items={productItems}
                      value={line.productId}
                      onValueChange={(v) => {
                        if (!v) return
                        const product = products.find((p) => p.id === v)
                        updateLine(index, { productId: v as string, cost: product?.buyPrice ?? 0 })
                      }}
                    >
                      <SelectTrigger className="w-full" aria-label="Produk">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {productItems.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <Input
                      type="number"
                      min={1}
                      aria-label="Jumlah"
                      value={line.qty}
                      onChange={(e) => updateLine(index, { qty: Number(e.target.value) })}
                    />
                    <Input
                      type="number"
                      min={0}
                      aria-label="Harga beli satuan"
                      value={line.cost}
                      onChange={(e) => updateLine(index, { cost: Number(e.target.value) })}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Hapus item"
                      onClick={() => setLines((prev) => prev.filter((_, i) => i !== index))}
                    >
                      <Trash2Icon />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Field>
            <FieldLabel htmlFor="po-note">Catatan</FieldLabel>
            <Textarea id="po-note" value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>

          <DialogFooter className="items-center sm:justify-between">
            <span className="text-sm">
              Total: <span className="font-semibold tabular-nums">{formatRupiah(total)}</span>
            </span>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Batal
              </Button>
              <Button type="submit">Simpan Pesanan</Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
