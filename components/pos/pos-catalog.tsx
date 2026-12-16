"use client"

import * as React from "react"
import { PackageSearchIcon, ScanBarcodeIcon, SearchIcon } from "lucide-react"

import type { CartLine } from "@/components/pos/pos-terminal"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { formatRupiah } from "@/lib/format"
import type { Product } from "@/lib/types"
import { cn } from "@/lib/utils"

const categories = ["Semua", "Obat Bebas", "Obat Bebas Terbatas", "Obat Keras", "Suplemen", "Herbal", "Alat Kesehatan"]

export function PosCatalog({
  products,
  cart,
  onAdd,
}: {
  products: Product[]
  cart: CartLine[]
  onAdd: (product: Product) => void
}) {
  const [query, setQuery] = React.useState("")
  const [category, setCategory] = React.useState("Semua")

  const filtered = products.filter((product) => {
    const q = query.trim().toLowerCase()
    const matchesQuery =
      !q ||
      product.name.toLowerCase().includes(q) ||
      product.genericName.toLowerCase().includes(q) ||
      product.sku.includes(q)
    return matchesQuery && (category === "Semua" || product.category === category)
  })

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter" || event.nativeEvent.isComposing || event.keyCode === 229) return
    const exact = products.find((product) => product.sku === query.trim())
    const target = exact ?? (filtered.length === 1 ? filtered[0] : undefined)
    if (target) {
      onAdd(target)
      setQuery("")
    }
  }

  return (
    <Card className="min-h-0">
      <CardHeader className="gap-3">
        <CardTitle>Katalog Produk</CardTitle>
        <InputGroup>
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            autoFocus
            placeholder="Cari nama obat, zat aktif, atau scan barcode lalu Enter"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Cari produk"
          />
          <InputGroupAddon align="inline-end">
            <ScanBarcodeIcon />
          </InputGroupAddon>
        </InputGroup>
        <ToggleGroup
          value={[category]}
          onValueChange={(value) => value[0] && setCategory(value[0] as string)}
          variant="outline"
          size="sm"
          className="flex-wrap"
        >
          {categories.map((item) => (
            <ToggleGroupItem key={item} value={item}>
              {item}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </CardHeader>
      <CardContent>
        {filtered.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <PackageSearchIcon />
              </EmptyMedia>
              <EmptyTitle>Produk tidak ditemukan</EmptyTitle>
              <EmptyDescription>Coba kata kunci lain atau ubah filter kategori.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="grid grid-cols-1 gap-3 @2xl/main:grid-cols-2 @6xl/main:grid-cols-3">
            {filtered.map((product) => {
              const inCart = cart.find((line) => line.productId === product.id)?.qty ?? 0
              const out = product.stock === 0
              const low = !out && product.stock <= product.minStock
              return (
                <li key={product.id}>
                  <button
                    type="button"
                    onClick={() => onAdd(product)}
                    disabled={out}
                    className={cn(
                      "flex h-full w-full flex-col gap-2 rounded-lg border bg-card p-3 text-left transition-colors hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
                      inCart > 0 && "border-primary bg-primary/5"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-medium">{product.name}</span>
                        <span className="truncate text-xs text-muted-foreground">{product.genericName}</span>
                      </div>
                      {inCart > 0 ? <Badge>{inCart}</Badge> : null}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {product.requiresPrescription ? <Badge variant="destructive">Resep</Badge> : null}
                      <Badge variant="outline">Rak {product.rack}</Badge>
                    </div>
                    <div className="mt-auto flex items-end justify-between gap-2">
                      <span className="font-semibold tabular-nums">{formatRupiah(product.sellPrice)}</span>
                      <span
                        className={cn(
                          "text-xs tabular-nums text-muted-foreground",
                          (out || low) && "font-medium text-destructive"
                        )}
                      >
                        {out ? "Habis" : `Stok ${product.stock} ${product.unit}`}
                      </span>
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
