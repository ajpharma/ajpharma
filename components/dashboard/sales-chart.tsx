"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"

import { useStore } from "@/components/store-provider"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { dayKey, formatRupiah, TODAY } from "@/lib/format"

const chartConfig = {
  revenue: { label: "Omzet", color: "var(--primary)" },
} satisfies ChartConfig

const ranges = [
  { value: "90", label: "3 bulan terakhir" },
  { value: "30", label: "30 hari terakhir" },
  { value: "7", label: "7 hari terakhir" },
]

export function SalesChart() {
  const { dailySales, transactions } = useStore()
  const [range, setRange] = React.useState("30")

  const data = React.useMemo(() => {
    const todayRevenue = transactions
      .filter((tx) => dayKey(tx.date) === TODAY)
      .reduce((sum, tx) => sum + tx.total, 0)
    const all = [...dailySales, { date: TODAY, revenue: todayRevenue, transactions: 0 }]
    return all.slice(-Number(range))
  }, [dailySales, transactions, range])

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle>Grafik Penjualan</CardTitle>
        <CardDescription>
          <span className="hidden @[540px]/card:block">Omzet harian apotek (hari ini masih berjalan)</span>
          <span className="@[540px]/card:hidden">Omzet harian</span>
        </CardDescription>
        <CardAction>
          <ToggleGroup
            multiple={false}
            value={[range]}
            onValueChange={(value) => value[0] && setRange(value[0] as string)}
            variant="outline"
            className="hidden *:data-[slot=toggle-group-item]:px-4! @[767px]/card:flex"
          >
            {ranges.map((item) => (
              <ToggleGroupItem key={item.value} value={item.value}>
                {item.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Select items={ranges} value={range} onValueChange={(value) => value && setRange(value as string)}>
            <SelectTrigger className="flex w-40 @[767px]/card:hidden" size="sm" aria-label="Pilih rentang">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {ranges.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer config={chartConfig} className="aspect-auto h-64 w-full">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="fillRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-revenue)" stopOpacity={0.8} />
                <stop offset="95%" stopColor="var(--color-revenue)" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) =>
                new Date(value).toLocaleDateString("id-ID", { month: "short", day: "numeric" })
              }
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(value) =>
                    new Date(value).toLocaleDateString("id-ID", { weekday: "long", month: "short", day: "numeric" })
                  }
                  formatter={(value) => (
                    <div className="flex w-full items-center justify-between gap-4">
                      <span className="text-muted-foreground">Omzet</span>
                      <span className="font-mono font-medium tabular-nums">{formatRupiah(Number(value))}</span>
                    </div>
                  )}
                  indicator="dot"
                />
              }
            />
            <Area dataKey="revenue" type="natural" fill="url(#fillRevenue)" stroke="var(--color-revenue)" />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
