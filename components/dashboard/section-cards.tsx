"use client"

import { AlertTriangleIcon, TrendingDownIcon, TrendingUpIcon } from "lucide-react"

import { useStore } from "@/components/store-provider"
import { Badge } from "@/components/ui/badge"
import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { dayKey, daysUntil, formatNumber, formatRupiah, TODAY } from "@/lib/format"

function percentChange(current: number, previous: number) {
  if (!previous) return 0
  return ((current - previous) / previous) * 100
}

export function SectionCards() {
  const { transactions, dailySales, products } = useStore()

  const todayTx = transactions.filter((tx) => dayKey(tx.date) === TODAY)
  const todayRevenue = todayTx.reduce((sum, tx) => sum + tx.total, 0)
  const last7 = dailySales.slice(-7)
  const avgRevenue = last7.reduce((sum, d) => sum + d.revenue, 0) / last7.length
  const avgTx = last7.reduce((sum, d) => sum + d.transactions, 0) / last7.length
  const monthRevenue = dailySales.slice(-30).reduce((sum, d) => sum + d.revenue, 0) + todayRevenue
  const prevMonthRevenue = dailySales.slice(-60, -30).reduce((sum, d) => sum + d.revenue, 0)
  const monthChange = percentChange(monthRevenue, prevMonthRevenue)

  const lowStock = products.filter((p) => p.stock <= p.minStock)
  const outOfStock = products.filter((p) => p.stock === 0)
  const expiring = products.filter((p) => daysUntil(p.expiry) <= 90)

  const revenueVsAvg = percentChange(todayRevenue, avgRevenue)

  const cards = [
    {
      label: "Penjualan Hari Ini",
      value: formatRupiah(todayRevenue),
      badge: `${revenueVsAvg >= 0 ? "+" : ""}${revenueVsAvg.toFixed(0)}%`,
      up: revenueVsAvg >= 0,
      footer: `${todayTx.length} transaksi sejauh ini`,
      hint: `Rata-rata 7 hari ${formatRupiah(avgRevenue)}`,
    },
    {
      label: "Omzet 30 Hari",
      value: formatRupiah(monthRevenue),
      badge: `${monthChange >= 0 ? "+" : ""}${monthChange.toFixed(1)}%`,
      up: monthChange >= 0,
      footer: monthChange >= 0 ? "Naik dibanding 30 hari sebelumnya" : "Turun dibanding 30 hari sebelumnya",
      hint: `Rata-rata ${formatNumber(Math.round(avgTx))} transaksi/hari`,
    },
    {
      label: "Stok Menipis",
      value: `${lowStock.length} produk`,
      badge: `${outOfStock.length} habis`,
      up: false,
      warn: lowStock.length > 0,
      footer: "Perlu dipesan ulang ke PBF",
      hint: "Di bawah atau sama dengan stok minimum",
    },
    {
      label: "Mendekati Kedaluwarsa",
      value: `${expiring.length} produk`,
      badge: "≤ 90 hari",
      up: false,
      warn: expiring.length > 0,
      footer: "Prioritaskan penjualan (FEFO)",
      hint: "Cek batch dan retur ke distributor",
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-card">
      {cards.map((card) => (
        <Card key={card.label} className="@container/card">
          <CardHeader>
            <CardDescription>{card.label}</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {card.value}
            </CardTitle>
            <CardAction>
              <Badge variant={card.warn ? "destructive" : "outline"}>
                {card.warn ? <AlertTriangleIcon /> : card.up ? <TrendingUpIcon /> : <TrendingDownIcon />}
                {card.badge}
              </Badge>
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-col items-start gap-1.5 text-sm">
            <div className="line-clamp-1 flex gap-2 font-medium">{card.footer}</div>
            <div className="text-muted-foreground">{card.hint}</div>
          </CardFooter>
        </Card>
      ))}
    </div>
  )
}
