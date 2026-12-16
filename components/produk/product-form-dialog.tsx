"use client"

import * as React from "react"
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
import { Switch } from "@/components/ui/switch"
import { generateId } from "@/lib/format"
import type { Product, ProductCategory } from "@/lib/types"

export const productCategories: ProductCategory[] = [
  "Obat Bebas",
  "Obat Bebas Terbatas",
  "Obat Keras",
  "Suplemen",
  "Herbal",
  "Alat Kesehatan",
]

const empty: Product = {
  id: "",
  sku: "",
  name: "",
  genericName: "",
  category: "Obat Bebas",
  unit: "Strip",
  buyPrice: 0,
  sellPrice: 0,
  stock: 0,
  minStock: 10,
  batch: "",
  expiry: "2027-12-31",
  rack: "A1",
  supplierId: "",
  requiresPrescription: false,
}

export function ProductFormDialog({
  open,
  onOpenChange,
  product,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  product: Product | null
}) {
  const { saveProduct, suppliers } = useStore()
  const [form, setForm] = React.useState<Product>(empty)

  React.useEffect(() => {
    if (open) setForm(product ?? { ...empty, supplierId: suppliers[0]?.id ?? "" })
  }, [open, product, suppliers])

  function set<K extends keyof Product>(key: K, value: Product[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!form.name.trim() || form.sellPrice <= 0) {
      toast.error("Nama produk dan harga jual wajib diisi")
      return
    }
    if (form.sellPrice < form.buyPrice) {
      toast.warning("Harga jual lebih rendah dari harga beli")
    }
    saveProduct({ ...form, id: form.id || generateId("P") })
    toast.success(product ? "Produk diperbarui" : "Produk ditambahkan")
    onOpenChange(false)
  }

  const supplierItems = suppliers.map((s) => ({ value: s.id, label: s.name }))
  const categoryItems = productCategories.map((c) => ({ value: c, label: c }))
  const margin = form.buyPrice > 0 ? ((form.sellPrice - form.buyPrice) / form.buyPrice) * 100 : 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <DialogHeader>
            <DialogTitle>{product ? "Ubah Produk" : "Tambah Produk"}</DialogTitle>
            <DialogDescription>Data master obat untuk kasir, stok, dan pembelian.</DialogDescription>
          </DialogHeader>
          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="name">Nama produk</FieldLabel>
              <Input id="name" value={form.name} onChange={(e) => set("name", e.target.value)} required />
            </Field>
            <Field>
              <FieldLabel htmlFor="generic">Zat aktif / generik</FieldLabel>
              <Input id="generic" value={form.genericName} onChange={(e) => set("genericName", e.target.value)} />
            </Field>
            <Field>
              <FieldLabel htmlFor="sku">Barcode / SKU</FieldLabel>
              <Input id="sku" value={form.sku} onChange={(e) => set("sku", e.target.value)} />
            </Field>
            <Field>
              <FieldLabel htmlFor="category">Golongan</FieldLabel>
              <Select
                items={categoryItems}
                value={form.category}
                onValueChange={(value) => {
                  if (!value) return
                  set("category", value as ProductCategory)
                  set("requiresPrescription", value === "Obat Keras")
                }}
              >
                <SelectTrigger id="category" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {categoryItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="supplier">Distributor (PBF)</FieldLabel>
              <Select items={supplierItems} value={form.supplierId} onValueChange={(v) => v && set("supplierId", v as string)}>
                <SelectTrigger id="supplier" className="w-full">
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
              <FieldLabel htmlFor="buy">Harga beli (Rp)</FieldLabel>
              <Input id="buy" type="number" min={0} value={form.buyPrice} onChange={(e) => set("buyPrice", Number(e.target.value))} />
            </Field>
            <Field>
              <FieldLabel htmlFor="sell">
                Harga jual (Rp)
                {form.buyPrice > 0 ? (
                  <span className="ml-auto text-xs font-normal text-muted-foreground">Margin {margin.toFixed(0)}%</span>
                ) : null}
              </FieldLabel>
              <Input id="sell" type="number" min={0} value={form.sellPrice} onChange={(e) => set("sellPrice", Number(e.target.value))} required />
            </Field>
            <Field>
              <FieldLabel htmlFor="unit">Satuan</FieldLabel>
              <Input id="unit" value={form.unit} onChange={(e) => set("unit", e.target.value)} />
            </Field>
            <Field>
              <FieldLabel htmlFor="rack">Lokasi rak</FieldLabel>
              <Input id="rack" value={form.rack} onChange={(e) => set("rack", e.target.value)} />
            </Field>
            <Field>
              <FieldLabel htmlFor="stock">Stok awal</FieldLabel>
              <Input
                id="stock"
                type="number"
                min={0}
                value={form.stock}
                disabled={!!product}
                onChange={(e) => set("stock", Number(e.target.value))}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="min">Stok minimum</FieldLabel>
              <Input id="min" type="number" min={0} value={form.minStock} onChange={(e) => set("minStock", Number(e.target.value))} />
            </Field>
            <Field>
              <FieldLabel htmlFor="batch">No. batch</FieldLabel>
              <Input id="batch" value={form.batch} onChange={(e) => set("batch", e.target.value)} />
            </Field>
            <Field>
              <FieldLabel htmlFor="expiry">Tgl. kedaluwarsa</FieldLabel>
              <Input id="expiry" type="date" value={form.expiry} onChange={(e) => set("expiry", e.target.value)} />
            </Field>
            <Field orientation="horizontal" className="sm:col-span-2">
              <Switch
                id="rx"
                checked={form.requiresPrescription}
                onCheckedChange={(checked) => set("requiresPrescription", checked)}
              />
              <FieldLabel htmlFor="rx">Wajib resep dokter saat penjualan</FieldLabel>
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit">Simpan</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
