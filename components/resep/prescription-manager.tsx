"use client"

import * as React from "react"
import Link from "next/link"
import { PlusIcon, ShoppingCartIcon } from "lucide-react"
import { toast } from "sonner"

import { PageShell } from "@/components/layout/page-shell"
import { PrescriptionFormDialog } from "@/components/resep/prescription-form-dialog"
import { useStore } from "@/components/store-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatDate, formatTime } from "@/lib/format"
import type { Prescription, PrescriptionStatus } from "@/lib/types"

const statuses: PrescriptionStatus[] = ["Menunggu", "Disiapkan", "Selesai"]

function PrescriptionCard({ rx }: { rx: Prescription }) {
  const { setPrescriptionStatus, currentUser } = useStore()
  const canPrepare = currentUser.role !== "Kasir"

  return (
    <Card>
      <CardHeader>
        <CardTitle>{rx.patientName}</CardTitle>
        <CardDescription>
          {rx.doctor} · {rx.clinic}
        </CardDescription>
        <CardAction>
          <Badge variant={rx.status === "Menunggu" ? "outline" : rx.status === "Disiapkan" ? "secondary" : "default"}>
            {rx.status}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <ul className="flex flex-col gap-2">
          {rx.items.map((item) => (
            <li key={item.productId} className="flex items-start justify-between gap-2 text-sm">
              <div className="flex flex-col">
                <span className="font-medium">{item.name}</span>
                <span className="text-xs text-muted-foreground">{item.dosage}</span>
              </div>
              <span className="tabular-nums text-muted-foreground">×{item.qty}</span>
            </li>
          ))}
        </ul>
        {rx.note ? <p className="text-xs text-muted-foreground">Catatan: {rx.note}</p> : null}
      </CardContent>
      <CardFooter className="justify-between gap-2 border-t">
        <span className="font-mono text-xs text-muted-foreground">
          {rx.id} · {formatDate(rx.date)} {formatTime(rx.date)}
        </span>
        {rx.status === "Menunggu" && canPrepare ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setPrescriptionStatus(rx.id, "Disiapkan")
              toast.success(`Resep ${rx.id} sedang disiapkan`)
            }}
          >
            Siapkan
          </Button>
        ) : rx.status === "Disiapkan" ? (
          <Button size="sm" render={<Link href="/kasir" />}>
            <ShoppingCartIcon data-icon="inline-start" />
            Ke Kasir
          </Button>
        ) : null}
      </CardFooter>
    </Card>
  )
}

export function PrescriptionManager() {
  const { prescriptions } = useStore()
  const [open, setOpen] = React.useState(false)

  return (
    <PageShell
      module="resep"
      title="Resep"
      description="Antrian resep dokter: diterima, disiapkan apoteker, lalu dibayar di kasir."
      actions={
        <Button onClick={() => setOpen(true)}>
          <PlusIcon data-icon="inline-start" />
          Input Resep
        </Button>
      }
    >
      <Tabs defaultValue="Menunggu" className="flex flex-col gap-4 px-4 lg:px-6">
        <TabsList>
          {statuses.map((status) => (
            <TabsTrigger key={status} value={status}>
              {status}
              <Badge variant="secondary">{prescriptions.filter((rx) => rx.status === status).length}</Badge>
            </TabsTrigger>
          ))}
        </TabsList>
        {statuses.map((status) => {
          const list = prescriptions.filter((rx) => rx.status === status)
          return (
            <TabsContent key={status} value={status}>
              {list.length === 0 ? (
                <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                  Tidak ada resep dengan status {status.toLowerCase()}.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-4 @2xl/main:grid-cols-2 @5xl/main:grid-cols-3">
                  {list.map((rx) => (
                    <PrescriptionCard key={rx.id} rx={rx} />
                  ))}
                </div>
              )}
            </TabsContent>
          )
        })}
      </Tabs>
      <PrescriptionFormDialog open={open} onOpenChange={setOpen} />
    </PageShell>
  )
}
