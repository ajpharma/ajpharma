"use client"

import * as React from "react"
import { DownloadIcon } from "lucide-react"
import { Bar, BarChart, CartesianGrid, Pie, PieChart, XAxis, YAxis } from "recharts"
import { toast } from "sonner"

import { PageShell } from "@/components/layout/page-shell"
import { useStore } from "@/components/store-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatNumber, formatRupiah } from "@/lib/format"

const monthlyConfig = { revenue: { label: "Omzet", color: "var(--chart-1)" } } satisfies ChartConfig

const paymentConfig = {
  Tunai: { label: "Tunai", color: "var(--chart-1)" },
  QRIS: { label: "QRIS", color: "var(--chart-2)" },
  Debit: { label: "Debit", color: "var(--chart-3)" },
  Transfer: { label: "Transfer", color: "var(--chart-4)" },
} satisfies ChartConfig

export function ReportView() {
  const { dailySales, transactions, products } = useStore()

  const monthly = React.useMemo(() => {
    const map = new Map<string, number>()
    dailySales.forEach((d) => {
      const key = d.date.slice(0, 7)
      map.set(key, (map.get(key) ?? 0) + d.revenue)
    })
    return [...map.entries()].map(([month, revenue]) => ({
      month: new Date(`${month}-01`).toLocaleDateString("id-ID", { month: "short" }),
      revenue,
    }))
  }, [dailySales])

  const payments = React.useMemo(() => {
    const map = new Map<string, number>()
    transactions.forEach((tx) => map.set(tx.paymentMethod, (map.get(tx.paymentMethod) ?? 0) + tx.total))
    return [...map.entries()].map(([method, total]) => ({
      method,
      total,
      fill: `var(--color-${method})`,
    }))
  }, [transactions])

  const topProducts = React.useMemo(() => {
    const map = new Map<string, { name: string; qty: number; revenue: number; profit: number }>()
    transactions.forEach((tx) =>
      tx.items.forEach((item) => {
        const product = products.find((p) => p.id === item.productId)
        const row = map.get(item.productId) ?? { name: item.name, qty: 0, revenue: 0, profit: 0 }
        row.qty += item.qty
        row.revenue += item.qty * item.price
        row.profit += item.qty * (item.price - (product?.buyPrice ?? item.price))
        map.set(item.productId, row)
      })
    )
    return [...map.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 8)
  }, [transactions, products])

  const totalRevenue = transactions.reduce((sum, tx) => sum + tx.total, 0)
  const grossProfit = topProducts.reduce((sum, p) => sum + p.profit, 0)
  const avgBasket = transactions.length ? totalRevenue / transactions.length : 0

  return (
    <PageShell
      module="laporan"
      title="Laporan"
      description="Ringkasan penjualan, metode pembayaran, dan produk terlaris."
      actions={
        <Button variant="outline" onClick={() => toast.info("Ekspor akan tersedia setelah database terhubung")}>
          <DownloadIcon data-icon="inline-start" />
          Ekspor
        </Button>
      }
    >
      <div className="grid grid-cols-1 gap-4 px-4 @xl/main:grid-cols-3 lg:px-6">
        <Card>
          <CardHeader>
            <CardDescription>Omzet transaksi tercatat</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{formatRupiah(totalRevenue)}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Laba kotor (produk terlaris)</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{formatRupiah(grossProfit)}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Rata-rata nilai belanja</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{formatRupiah(avgBasket)}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 px-4 @4xl/main:grid-cols-[2fr_1fr] lg:px-6">
        <Card>
          <CardHeader>
            <CardTitle>Omzet Bulanan</CardTitle>
            <CardDescription>Akumulasi penjualan per bulan</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={monthlyConfig} className="aspect-auto h-64 w-full">
              <BarChart data={monthly}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={48}
                  tickFormatter={(v) => `${Math.round(Number(v) / 1_000_000)}jt`}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent formatter={(v) => formatRupiah(Number(v))} hideLabel />}
                />
                <Bar dataKey="revenue" fill="var(--color-revenue)" radius={6} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Metode Pembayaran</CardTitle>
            <CardDescription>Berdasarkan nilai transaksi</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={paymentConfig} className="mx-auto aspect-square h-64">
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent nameKey="method" hideLabel />} />
                <Pie data={payments} dataKey="total" nameKey="method" innerRadius={55} strokeWidth={4} />
                <ChartLegend content={<ChartLegendContent nameKey="method" />} />
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <div className="px-4 lg:px-6">
        <Card>
          <CardHeader>
            <CardTitle>Produk Terlaris</CardTitle>
            <CardDescription>Diurutkan berdasarkan omzet</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-hidden rounded-lg border">
              <Table>
                <TableHeader className="bg-muted">
                  <TableRow>
                    <TableHead>Produk</TableHead>
                    <TableHead className="text-right">Terjual</TableHead>
                    <TableHead className="text-right">Omzet</TableHead>
                    <TableHead className="text-right">Laba Kotor</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topProducts.map((p) => (
                    <TableRow key={p.name}>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatNumber(p.qty)}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatRupiah(p.revenue)}</TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">{formatRupiah(p.profit)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  )
}
