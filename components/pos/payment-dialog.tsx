"use client"

import * as React from "react"
import { BanknoteIcon, CreditCardIcon, LandmarkIcon, QrCodeIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { formatRupiah } from "@/lib/format"
import type { PaymentMethod } from "@/lib/types"

const methods: { value: PaymentMethod; icon: React.ElementType }[] = [
  { value: "Tunai", icon: BanknoteIcon },
  { value: "QRIS", icon: QrCodeIcon },
  { value: "Debit", icon: CreditCardIcon },
  { value: "Transfer", icon: LandmarkIcon },
]

function quickAmounts(total: number) {
  const steps = [5000, 10000, 20000, 50000, 100000]
  const set = new Set<number>([total])
  steps.forEach((step) => set.add(Math.ceil(total / step) * step))
  return [...set].filter((value) => value >= total).sort((a, b) => a - b).slice(0, 4)
}

export function PaymentDialog({
  open,
  onOpenChange,
  total,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  total: number
  onConfirm: (method: PaymentMethod, paid: number) => void
}) {
  const [method, setMethod] = React.useState<PaymentMethod>("Tunai")
  const [paid, setPaid] = React.useState(0)

  React.useEffect(() => {
    if (open) {
      setMethod("Tunai")
      setPaid(0)
    }
  }, [open])

  const effectivePaid = method === "Tunai" ? paid : total
  const change = effectivePaid - total
  const insufficient = method === "Tunai" && paid < total

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Pembayaran</DialogTitle>
          <DialogDescription>
            Total tagihan <span className="font-semibold text-foreground">{formatRupiah(total)}</span>
          </DialogDescription>
        </DialogHeader>
        <FieldGroup>
          <Field>
            <FieldLabel>Metode pembayaran</FieldLabel>
            <ToggleGroup
              value={[method]}
              onValueChange={(value) => value[0] && setMethod(value[0] as PaymentMethod)}
              variant="outline"
              className="grid w-full grid-cols-4"
            >
              {methods.map((item) => (
                <ToggleGroupItem key={item.value} value={item.value} className="h-14 flex-col gap-1">
                  <item.icon />
                  <span className="text-xs">{item.value}</span>
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </Field>
          {method === "Tunai" ? (
            <Field data-invalid={paid > 0 && insufficient}>
              <FieldLabel htmlFor="paid">Uang diterima</FieldLabel>
              <InputGroup>
                <InputGroupAddon>
                  <InputGroupText>Rp</InputGroupText>
                </InputGroupAddon>
                <InputGroupInput
                  id="paid"
                  inputMode="numeric"
                  autoFocus
                  aria-invalid={paid > 0 && insufficient}
                  value={paid ? paid.toLocaleString("id-ID") : ""}
                  placeholder="0"
                  onChange={(event) => setPaid(Number(event.target.value.replace(/\D/g, "")) || 0)}
                />
              </InputGroup>
              <div className="flex flex-wrap gap-2">
                {quickAmounts(total).map((amount) => (
                  <Button key={amount} type="button" variant="secondary" size="sm" onClick={() => setPaid(amount)}>
                    {amount === total ? "Uang pas" : formatRupiah(amount)}
                  </Button>
                ))}
              </div>
              {paid > 0 && insufficient ? (
                <FieldDescription>Uang kurang {formatRupiah(total - paid)}</FieldDescription>
              ) : null}
            </Field>
          ) : (
            <FieldDescription>
              {method === "QRIS"
                ? "Minta pelanggan memindai QRIS apotek, lalu konfirmasi setelah notifikasi masuk."
                : "Konfirmasi setelah pembayaran berhasil di mesin EDC / rekening."}
            </FieldDescription>
          )}
          <div className="flex items-baseline justify-between rounded-lg bg-muted px-4 py-3">
            <span className="text-sm text-muted-foreground">Kembalian</span>
            <span className="text-2xl font-semibold tabular-nums">
              {formatRupiah(Math.max(0, change))}
            </span>
          </div>
        </FieldGroup>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button disabled={insufficient} onClick={() => onConfirm(method, effectivePaid)}>
            Selesaikan Transaksi
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
