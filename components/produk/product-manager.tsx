"use client"

import * as React from "react"
import { MoreHorizontalIcon, PencilIcon, PlusIcon, SearchIcon, Trash2Icon } from "lucide-react"
import { toast } from "sonner"

import { PageShell } from "@/components/layout/page-shell"
import { ProductFormDialog, productCategories } from "@/components/produk/product-form-dialog"
import { useStore } from "@/components/store-provider"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatRupiah } from "@/lib/format"
import type { Product } from "@/lib/types"

const categoryItems = [{ value: "all", label: "Semua golongan" }, ...productCategories.map((c) => ({ value: c, label: c }))]

export function ProductManager() {
  const { products, suppliers, deleteProduct, currentUser } = useStore()
  const [query, setQuery] = React.useState("")
  const [category, setCategory] = React.useState("all")
  const [editing, setEditing] = React.useState<Product | null>(null)
  const [formOpen, setFormOpen] = React.useState(false)
  const [deleting, setDeleting] = React.useState<Product | null>(null)
  const canEdit = currentUser.role !== "Kasir"

  const filtered = products.filter((p) => {
    const q = query.toLowerCase()
    return (
      (!q || p.name.toLowerCase().includes(q) || p.genericName.toLowerCase().includes(q) || p.sku.includes(q)) &&
      (category === "all" || p.category === category)
    )
  })

  return (
    <PageShell
      module="produk"
      title="Produk"
      description={`${products.length} produk terdaftar di master data obat.`}
      actions={
        canEdit ? (
          <Button
            onClick={() => {
              setEditing(null)
              setFormOpen(true)
            }}
          >
            <PlusIcon data-icon="inline-start" />
            Tambah Produk
          </Button>
        ) : null
      }
    >
      <div className="flex flex-col gap-4 px-4 lg:px-6">
        <div className="flex flex-col gap-2 sm:flex-row">
          <InputGroup className="sm:max-w-sm">
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupInput
              placeholder="Cari nama, zat aktif, atau barcode"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Cari produk"
            />
          </InputGroup>
          <Select items={categoryItems} value={category} onValueChange={(v) => v && setCategory(v as string)}>
            <SelectTrigger className="sm:w-52" aria-label="Filter golongan">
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
        </div>
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow>
                <TableHead>Produk</TableHead>
                <TableHead>Golongan</TableHead>
                <TableHead>Distributor</TableHead>
                <TableHead className="text-right">Harga Beli</TableHead>
                <TableHead className="text-right">Harga Jual</TableHead>
                <TableHead className="text-right">Stok</TableHead>
                <TableHead className="w-10">
                  <span className="sr-only">Aksi</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">{p.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {p.genericName} · <span className="font-mono">{p.sku}</span>
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={p.requiresPrescription ? "destructive" : "outline"}>{p.category}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {suppliers.find((s) => s.id === p.supplierId)?.name ?? "-"}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">{formatRupiah(p.buyPrice)}</TableCell>
                  <TableCell className="text-right font-medium tabular-nums">{formatRupiah(p.sellPrice)}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {p.stock} <span className="text-muted-foreground">{p.unit}</span>
                  </TableCell>
                  <TableCell>
                    {canEdit ? (
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={<Button variant="ghost" size="icon-sm" aria-label={`Aksi untuk ${p.name}`} />}
                        >
                          <MoreHorizontalIcon />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-36">
                          <DropdownMenuGroup>
                            <DropdownMenuItem
                              onClick={() => {
                                setEditing(p)
                                setFormOpen(true)
                              }}
                            >
                              <PencilIcon />
                              Ubah
                            </DropdownMenuItem>
                          </DropdownMenuGroup>
                          <DropdownMenuSeparator />
                          <DropdownMenuGroup>
                            <DropdownMenuItem variant="destructive" onClick={() => setDeleting(p)}>
                              <Trash2Icon />
                              Hapus
                            </DropdownMenuItem>
                          </DropdownMenuGroup>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    ) : null}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <ProductFormDialog open={formOpen} onOpenChange={setFormOpen} product={editing} />

      <AlertDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus {deleting?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              Produk akan dihapus dari master data. Riwayat transaksi tetap tersimpan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (deleting) {
                  deleteProduct(deleting.id)
                  toast.success(`${deleting.name} dihapus`)
                }
                setDeleting(null)
              }}
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageShell>
  )
}
