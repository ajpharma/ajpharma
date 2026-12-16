"use client"

import { MinusIcon, PlusIcon, ShoppingBasketIcon, Trash2Icon, TriangleAlertIcon } from "lucide-react"

import type { CartLine } from "@/components/pos/pos-terminal"
import { useStore } from "@/components/store-provider"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { formatRupiah } from "@/lib/format"

type Props = {
  cart: CartLine[]
  customerId: string
  onCustomerChange: (id: string) => void
  prescriptionId: string
  onPrescriptionChange: (id: string) => void
  discount: number
  onDiscountChange: (value: number) => void
  subtotal: number
  total: number
  needsPrescription: boolean
  onQtyChange: (productId: string, qty: number) => void
  onClear: () => void
  onPay: () => void
}

export function PosCart(props: Props) {
  const { customers, prescriptions } = useStore()
  const customerItems = [
    { value: "umum", label: "Pelanggan Umum" },
    ...customers.map((c) => ({ value: c.id, label: `${c.name}${c.type === "Member" ? " · Member" : ""}` })),
  ]
  const rxItems = [
    { value: "none", label: "Tanpa resep" },
    ...prescriptions
      .filter((rx) => rx.status !== "Selesai")
      .map((rx) => ({ value: rx.id, label: `${rx.id} · ${rx.patientName}` })),
  ]
  const customer = customers.find((c) => c.id === props.customerId)
  const itemCount = props.cart.reduce((sum, line) => sum + line.qty, 0)

  return (
    <Card className="lg:sticky lg:top-4 lg:max-h-[calc(100svh-6rem)] lg:self-start">
      <CardHeader>
        <CardTitle>Keranjang</CardTitle>
        <CardAction>
          <Button variant="ghost" size="sm" onClick={props.onClear} disabled={props.cart.length === 0}>
            <Trash2Icon data-icon="inline-start" />
            Kosongkan
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-col gap-4 overflow-y-auto">
        <FieldGroup className="gap-3">
          <Field>
            <FieldLabel htmlFor="pos-customer">Pelanggan</FieldLabel>
            <Select
              items={customerItems}
              value={props.customerId}
              onValueChange={(value) => value && props.onCustomerChange(value as string)}
            >
              <SelectTrigger id="pos-customer" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {customerItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel htmlFor="pos-rx">Tautkan Resep</FieldLabel>
            <Select
              items={rxItems}
              value={props.prescriptionId}
              onValueChange={(value) => value && props.onPrescriptionChange(value as string)}
            >
              <SelectTrigger id="pos-rx" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {rxItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        </FieldGroup>

        {customer?.allergies ? (
          <Alert variant="destructive">
            <TriangleAlertIcon />
            <AlertTitle>Riwayat alergi: {customer.allergies}</AlertTitle>
            <AlertDescription>Pastikan obat yang diberikan aman untuk pasien.</AlertDescription>
          </Alert>
        ) : null}

        {props.needsPrescription && props.prescriptionId === "none" ? (
          <Alert>
            <TriangleAlertIcon />
            <AlertTitle>Obat keras di keranjang</AlertTitle>
            <AlertDescription>Penjualan obat keras wajib disertai resep dokter.</AlertDescription>
          </Alert>
        ) : null}

        <Separator />

        {props.cart.length === 0 ? (
          <Empty className="py-6">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ShoppingBasketIcon />
              </EmptyMedia>
              <EmptyTitle>Keranjang kosong</EmptyTitle>
              <EmptyDescription>Pilih produk dari katalog atau scan barcode.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="flex flex-col gap-3">
            {props.cart.map((line) => (
              <li key={line.productId} className="flex items-center gap-3">
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium">{line.name}</span>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {formatRupiah(line.price)} / {line.unit}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-label={`Kurangi ${line.name}`}
                    onClick={() => props.onQtyChange(line.productId, line.qty - 1)}
                  >
                    <MinusIcon />
                  </Button>
                  <span className="w-8 text-center text-sm tabular-nums">{line.qty}</span>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-label={`Tambah ${line.name}`}
                    disabled={line.qty >= line.stock}
                    onClick={() => props.onQtyChange(line.productId, line.qty + 1)}
                  >
                    <PlusIcon />
                  </Button>
                </div>
                <span className="w-24 text-right text-sm font-medium tabular-nums">
                  {formatRupiah(line.qty * line.price)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
      <CardFooter className="flex-col items-stretch gap-3 border-t">
        <Field orientation="horizontal">
          <FieldLabel htmlFor="pos-discount" className="flex-1">
            Diskon
          </FieldLabel>
          <InputGroup className="w-40">
            <InputGroupAddon>
              <InputGroupText>Rp</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput
              id="pos-discount"
              inputMode="numeric"
              value={props.discount ? props.discount.toLocaleString("id-ID") : ""}
              placeholder="0"
              onChange={(event) => {
                const value = Number(event.target.value.replace(/\D/g, "")) || 0
                props.onDiscountChange(Math.min(value, props.subtotal))
              }}
            />
          </InputGroup>
        </Field>
        <div className="flex flex-col gap-1 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal ({itemCount} item)</span>
            <span className="tabular-nums">{formatRupiah(props.subtotal)}</span>
          </div>
          {props.discount > 0 ? (
            <div className="flex justify-between text-muted-foreground">
              <span>Diskon</span>
              <span className="tabular-nums">-{formatRupiah(props.discount)}</span>
            </div>
          ) : null}
          <div className="flex items-baseline justify-between">
            <span className="font-medium">Total</span>
            <span className="text-2xl font-semibold tabular-nums">{formatRupiah(props.total)}</span>
          </div>
        </div>
        <Button size="lg" disabled={props.cart.length === 0} onClick={props.onPay}>
          Bayar {formatRupiah(props.total)}
        </Button>
      </CardFooter>
    </Card>
  )
}
