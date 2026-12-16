"use client"

import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { useStore } from "@/components/store-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { daysUntil, formatDate, formatRupiah, formatTime } from "@/lib/format"

export function DashboardTabs() {
  const { transactions, products, prescriptions, customers } = useStore()
  const recent = transactions.slice(0, 8)
  const lowStock = products.filter((p) => p.stock <= p.minStock).sort((a, b) => a.stock - b.stock)
  const expiring = products
    .filter((p) => daysUntil(p.expiry) <= 90)
    .sort((a, b) => daysUntil(a.expiry) - daysUntil(b.expiry))
  const pendingRx = prescriptions.filter((rx) => rx.status !== "Selesai")

  return (
    <Tabs defaultValue="transaksi" className="flex w-full flex-col justify-start gap-4">
      <div className="flex items-center justify-between gap-2 px-4 lg:px-6">
        <TabsList className="max-w-full overflow-x-auto">
          <TabsTrigger value="transaksi">Transaksi Terbaru</TabsTrigger>
          <TabsTrigger value="stok">
            Stok Menipis <Badge variant="secondary">{lowStock.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="ed">
            Kedaluwarsa <Badge variant="secondary">{expiring.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="resep">
            Resep Aktif <Badge variant="secondary">{pendingRx.length}</Badge>
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="transaksi" className="px-4 lg:px-6">
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow>
                <TableHead>No. Invoice</TableHead>
                <TableHead>Waktu</TableHead>
                <TableHead>Pelanggan</TableHead>
                <TableHead>Item</TableHead>
                <TableHead>Pembayaran</TableHead>
                <TableHead>Kasir</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recent.map((tx) => (
                <TableRow key={tx.id}>
                  <TableCell className="font-mono text-xs">{tx.id}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(tx.date)} {formatTime(tx.date)}
                  </TableCell>
                  <TableCell>{customers.find((c) => c.id === tx.customerId)?.name ?? "Umum"}</TableCell>
                  <TableCell>{tx.items.reduce((sum, item) => sum + item.qty, 0)} item</TableCell>
                  <TableCell>
                    <Badge variant="outline">{tx.paymentMethod}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{tx.cashier}</TableCell>
                  <TableCell className="text-right font-medium tabular-nums">{formatRupiah(tx.total)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </TabsContent>

      <TabsContent value="stok" className="flex flex-col gap-3 px-4 lg:px-6">
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow>
                <TableHead>Produk</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Rak</TableHead>
                <TableHead className="text-right">Stok</TableHead>
                <TableHead className="text-right">Minimum</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lowStock.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell className="text-muted-foreground">{p.category}</TableCell>
                  <TableCell>{p.rack}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {p.stock} {p.unit}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">{p.minStock}</TableCell>
                  <TableCell>
                    <Badge variant={p.stock === 0 ? "destructive" : "secondary"}>
                      {p.stock === 0 ? "Habis" : "Menipis"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <Button variant="outline" size="sm" className="self-end" render={<Link href="/pembelian" />}>
          Buat Pesanan Pembelian
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </TabsContent>

      <TabsContent value="ed" className="px-4 lg:px-6">
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow>
                <TableHead>Produk</TableHead>
                <TableHead>Batch</TableHead>
                <TableHead>Tgl. Kedaluwarsa</TableHead>
                <TableHead className="text-right">Sisa Hari</TableHead>
                <TableHead className="text-right">Stok</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {expiring.map((p) => {
                const days = daysUntil(p.expiry)
                return (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell className="font-mono text-xs">{p.batch}</TableCell>
                    <TableCell>{formatDate(p.expiry)}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant={days <= 30 ? "destructive" : "secondary"}>{days} hari</Badge>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {p.stock} {p.unit}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </TabsContent>

      <TabsContent value="resep" className="flex flex-col gap-3 px-4 lg:px-6">
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow>
                <TableHead>No. Resep</TableHead>
                <TableHead>Pasien</TableHead>
                <TableHead>Dokter</TableHead>
                <TableHead>Jumlah Obat</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pendingRx.map((rx) => (
                <TableRow key={rx.id}>
                  <TableCell className="font-mono text-xs">{rx.id}</TableCell>
                  <TableCell className="font-medium">{rx.patientName}</TableCell>
                  <TableCell className="text-muted-foreground">{rx.doctor}</TableCell>
                  <TableCell>{rx.items.length} obat</TableCell>
                  <TableCell>
                    <Badge variant={rx.status === "Menunggu" ? "outline" : "secondary"}>{rx.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <Button variant="outline" size="sm" className="self-end" render={<Link href="/resep" />}>
          Kelola Resep
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </TabsContent>
    </Tabs>
  )
}
