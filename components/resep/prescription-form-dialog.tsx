"use client"

import * as React from "react"
import { PlusIcon, Trash2Icon } from "lucide-react"
import { toast } from "sonner"

import { useStore } from "@/components/store-provider"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { TODAY } from "@/lib/format"

type Line = { productId: string; qty: number; dosage: string }

export function PrescriptionFormDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { products, customers, createPrescription } = useStore()
  const [customerId, setCustomerId] = React.useState("baru")
  const [patientName, setPatientName] = React.useState("")
  const [doctor, setDoctor] = React.useState("")
  const [clinic, setClinic] = React.useState("")
  const [note, setNote] = React.useState("")
  const [lines, setLines] = React.useState<Line[]>([])

  React.useEffect(() => {
    if (!open) return
    setCustomerId("baru")
    setPatientName("")
    setDoctor("")
    setClinic("")
    setNote("")
    setLines(products[0] ? [{ productId: products[0].id, qty: 10, dosage: "3 x 1 sesudah makan" }] : [])
  }, [open, products])

  const customerItems = [
    { value: "baru", label: "Pasien baru / umum" },
    ...customers.map((c) => ({ value: c.id, label: c.name })),
  ]
  const productItems = products.map((p) => ({ value: p.id, label: p.name }))

  function updateLine(index: number, patch: Partial<Line>) {
    setLines((prev) => prev.map((line, i) => (i === index ? { ...line, ...patch } : line)))
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    const name = customerId === "baru" ? patientName.trim() : customers.find((c) => c.id === customerId)?.name ?? ""
    if (!name || !doctor.trim() || lines.length === 0) {
      toast.error("Nama pasien, dokter, dan minimal satu obat wajib diisi")
      return
    }
    createPrescription({
      date: `${TODAY}T${new Date().toTimeString().slice(0, 8)}`,
      patientName: name,
      customerId: customerId === "baru" ? undefined : customerId,
      doctor,
      clinic: clinic || "-",
      note,
      items: lines.map((line) => ({ ...line, name: products.find((p) => p.id === line.productId)?.name ?? "" })),
    })
    toast.success("Resep masuk antrian")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
        <form onSubmit={submit} className="flex flex-col gap-6">
          <DialogHeader>
            <DialogTitle>Input Resep Dokter</DialogTitle>
            <DialogDescription>Salin resep ke sistem untuk disiapkan apoteker.</DialogDescription>
          </DialogHeader>
          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="rx-customer">Pasien terdaftar</FieldLabel>
              <Select items={customerItems} value={customerId} onValueChange={(v) => v && setCustomerId(v as string)}>
                <SelectTrigger id="rx-customer" className="w-full">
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
            <Field data-disabled={customerId !== "baru"}>
              <FieldLabel htmlFor="rx-patient">Nama pasien</FieldLabel>
              <Input
                id="rx-patient"
                disabled={customerId !== "baru"}
                value={customerId === "baru" ? patientName : customers.find((c) => c.id === customerId)?.name ?? ""}
                onChange={(e) => setPatientName(e.target.value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="rx-doctor">Dokter penulis resep</FieldLabel>
              <Input id="rx-doctor" placeholder="dr. ..." value={doctor} onChange={(e) => setDoctor(e.target.value)} />
            </Field>
            <Field>
              <FieldLabel htmlFor="rx-clinic">Klinik / RS</FieldLabel>
              <Input id="rx-clinic" value={clinic} onChange={(e) => setClinic(e.target.value)} />
            </Field>
          </FieldGroup>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Obat (R/)</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  products[0] && setLines((prev) => [...prev, { productId: products[0].id, qty: 1, dosage: "" }])
                }
              >
                <PlusIcon data-icon="inline-start" />
                Tambah obat
              </Button>
            </div>
            <ul className="flex flex-col gap-2">
              {lines.map((line, index) => (
                <li key={index} className="grid grid-cols-[1fr_4.5rem_auto] items-center gap-2 sm:grid-cols-[1fr_4.5rem_1fr_auto]">
                  <Select items={productItems} value={line.productId} onValueChange={(v) => v && updateLine(index, { productId: v as string })}>
                    <SelectTrigger className="w-full" aria-label="Obat">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {productItems.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <Input
                    type="number"
                    min={1}
                    aria-label="Jumlah"
                    value={line.qty}
                    onChange={(e) => updateLine(index, { qty: Number(e.target.value) })}
                  />
                  <Input
                    className="col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto"
                    aria-label="Aturan pakai"
                    placeholder="Aturan pakai"
                    value={line.dosage}
                    onChange={(e) => updateLine(index, { dosage: e.target.value })}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Hapus obat"
                    onClick={() => setLines((prev) => prev.filter((_, i) => i !== index))}
                  >
                    <Trash2Icon />
                  </Button>
                </li>
              ))}
            </ul>
          </div>

          <Field>
            <FieldLabel htmlFor="rx-note">Catatan apoteker</FieldLabel>
            <Textarea id="rx-note" value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit">Simpan Resep</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
