"use client"

import * as React from "react"
import { ClipboardCheckIcon } from "lucide-react"
import { toast } from "sonner"

import { PageShell } from "@/components/layout/page-shell"
import { useStore } from "@/components/store-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { daysUntil, formatDate, formatRupiah, formatTime } from "@/lib/format"
import type { Product } from "@/lib/types"

type Filter = "semua" | "menipis" | "ed"

function stockStatus(p: Product) {
  if (p.stock === 0) return { label: "Habis", variant: "destructive" as const }
  if (p.stock <= p.minStock) return { label: "Menipis", variant: "secondary" as const }
  return { label: "Aman", variant: "outline" as const }
}

export function StockManager() {
  const { products, movements, adjustStock, currentUser } = useStore()
  const [filter, setFilter] = React.useState<Filter>("semua")
  const [opname, setOpname] = React.useState<Product | null>(null)
  const [physical, setPhysical] = React.useState(0)
  const [note, setNote] = React.useState("")
  const canAdjust = currentUser.role !== "Kasir"

  const stockValue = products.reduce((sum, p) => sum + p.stock * p.buyPrice, 0)
  const filtered = products.filter((p) => {
    if (filter === "menipis") return p.stock <= p.minStock
    if (filter === "ed") return daysUntil(p.expiry) <= 90
    return true
  })

  function openOpname(p: Product) {
    setOpname(p)
    setPhysical(p.stock)
    setNote("")
  }

  function submitOpname() {
    if (!opname) return
    const delta = physical - opname.stock
    if (delta === 0) {
      toast.info("Stok fisik sama dengan sistem")
    } else {
      adjustStock(opname.id, delta, note || "Selisih stok opname")
      toast.success(`Stok ${opname.name} disesuaikan ${delta > 0 ? "+" : ""}${delta}`)
    }
    setOpname(null)
  }

  return (
    <PageShell module="stok" title="Stok Obat" description="Pantau ketersediaan, tanggal kedaluwarsa, dan mutasi stok.">
      <div className="grid grid-cols-1 gap-4 px-4 @xl/main:grid-cols-3 lg:px-6">
        <Card>
          <CardHeader>
            <CardDescription>Nilai persediaan (harga beli)</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{formatRupiah(stockValue)}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Perlu pesan ulang</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {products.filter((p) => p.stock <= p.minStock).length} produk
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Kedaluwarsa ≤ 90 hari</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {products.filter((p) => daysUntil(p.expiry) <= 90).length} produk
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Tabs defaultValue="stok" className="flex flex-col gap-4 px-4 lg:px-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
            <TabsTrigger value="stok">Daftar Stok</TabsTrigger>
            <TabsTrigger value="mutasi">Kartu Stok / Mutasi</TabsTrigger>
          </TabsList>
          <ToggleGroup
            value={[filter]}
            onValueChange={(v) => v[0] && setFilter(v[0] as Filter)}
            variant="outline"
            size="sm"
          >
            <ToggleGroupItem value="semua">Semua</ToggleGroupItem>
            <ToggleGroupItem value="menipis">Menipis</ToggleGroupItem>
            <ToggleGroupItem value="ed">Mendekati ED</ToggleGroupItem>
          </ToggleGroup>
        </div>

        <TabsContent value="stok">
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader className="bg-muted">
                <TableRow>
                  <TableHead>Produk</TableHead>
                  <TableHead>Rak</TableHead>
                  <TableHead>Batch / ED</TableHead>
                  <TableHead className="w-48">Level Stok</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((p) => {
                  const status = stockStatus(p)
                  const days = daysUntil(p.expiry)
                  return (
                    <TableRow key={p.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{p.name}</span>
                          <span className="text-xs text-muted-foreground">{p.category}</span>
                        </div>
                      </TableCell>
                      <TableCell>{p.rack}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-mono text-xs">{p.batch}</span>
                          <span className={days <= 90 ? "text-xs font-medium text-destructive" : "text-xs text-muted-foreground"}>
                            {formatDate(p.expiry)} ({days} hari)
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <span className="text-sm tabular-nums">
                            {p.stock} / min {p.minStock} {p.unit}
                          </span>
                          <Progress
                            value={Math.min(100, (p.stock / Math.max(1, p.minStock * 3)) * 100)}
                            aria-label={`Level stok ${p.name}`}
                          />
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm" disabled={!canAdjust} onClick={() => openOpname(p)}>
                          <ClipboardCheckIcon data-icon="inline-start" />
                          Opname
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="mutasi">
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader className="bg-muted">
                <TableRow>
                  <TableHead>Waktu</TableHead>
                  <TableHead>Produk</TableHead>
                  <TableHead>Jenis</TableHead>
                  <TableHead className="text-right">Jumlah</TableHead>
                  <TableHead>Referensi</TableHead>
                  <TableHead>Keterangan</TableHead>
                  <TableHead>Oleh</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {movements.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell className="text-muted-foreground">
                      {formatDate(m.date)} {formatTime(m.date)}
                    </TableCell>
                    <TableCell className="font-medium">{m.productName}</TableCell>
                    <TableCell>
                      <Badge variant={m.type === "Masuk" ? "secondary" : m.type === "Keluar" ? "outline" : "destructive"}>
                        {m.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">
                      {m.qty > 0 ? `+${m.qty}` : m.qty}
                    </TableCell>
                    <TableCell className="font-mono text-xs">{m.ref}</TableCell>
                    <TableCell className="text-muted-foreground">{m.note}</TableCell>
                    <TableCell className="text-muted-foreground">{m.by}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={!!opname} onOpenChange={(open) => !open && setOpname(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Stok Opname</DialogTitle>
            <DialogDescription>
              {opname?.name} · stok sistem {opname?.stock} {opname?.unit}
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="physical">Jumlah fisik</FieldLabel>
              <Input
                id="physical"
                type="number"
                min={0}
                value={physical}
                onChange={(e) => setPhysical(Math.max(0, Number(e.target.value)))}
              />
              {opname ? (
                <FieldDescription>
                  Selisih: {physical - opname.stock > 0 ? "+" : ""}
                  {physical - opname.stock} {opname.unit}
                </FieldDescription>
              ) : null}
            </Field>
            <Field>
              <FieldLabel htmlFor="note">Keterangan</FieldLabel>
              <Textarea
                id="note"
                placeholder="Contoh: rusak, hilang, salah hitung"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpname(null)}>
              Batal
            </Button>
            <Button onClick={submitOpname}>Simpan Penyesuaian</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageShell>
  )
}
