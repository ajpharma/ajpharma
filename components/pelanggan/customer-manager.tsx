"use client"

import * as React from "react"
import { PencilIcon, PlusIcon, SearchIcon } from "lucide-react"
import { toast } from "sonner"

import { PageShell } from "@/components/layout/page-shell"
import { useStore } from "@/components/store-provider"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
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
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { formatDate, formatRupiah, generateId, initials, TODAY } from "@/lib/format"
import type { Customer } from "@/lib/types"

const empty: Customer = {
  id: "",
  name: "",
  phone: "",
  address: "",
  type: "Umum",
  points: 0,
  totalSpent: 0,
  lastVisit: TODAY,
}

export function CustomerManager() {
  const { customers, saveCustomer } = useStore()
  const [query, setQuery] = React.useState("")
  const [open, setOpen] = React.useState(false)
  const [form, setForm] = React.useState<Customer>(empty)

  const filtered = customers.filter(
    (c) => c.name.toLowerCase().includes(query.toLowerCase()) || c.phone.includes(query)
  )

  function edit(customer: Customer | null) {
    setForm(customer ?? empty)
    setOpen(true)
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!form.name.trim() || !form.phone.trim()) {
      toast.error("Nama dan nomor telepon wajib diisi")
      return
    }
    saveCustomer({ ...form, id: form.id || generateId("C") })
    toast.success(form.id ? "Data pelanggan diperbarui" : "Pelanggan ditambahkan")
    setOpen(false)
  }

  return (
    <PageShell
      module="pelanggan"
      title="Pelanggan"
      description="Data pasien, member, poin loyalti, dan riwayat alergi."
      actions={
        <Button onClick={() => edit(null)}>
          <PlusIcon data-icon="inline-start" />
          Tambah Pelanggan
        </Button>
      }
    >
      <div className="flex flex-col gap-4 px-4 lg:px-6">
        <InputGroup className="sm:max-w-sm">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Cari nama atau nomor telepon"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Cari pelanggan"
          />
        </InputGroup>
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow>
                <TableHead>Pelanggan</TableHead>
                <TableHead>Tipe</TableHead>
                <TableHead>Alergi</TableHead>
                <TableHead className="text-right">Poin</TableHead>
                <TableHead className="text-right">Total Belanja</TableHead>
                <TableHead>Kunjungan Terakhir</TableHead>
                <TableHead className="w-10">
                  <span className="sr-only">Aksi</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="size-8">
                        <AvatarFallback>{initials(c.name)}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="font-medium">{c.name}</span>
                        <span className="text-xs text-muted-foreground">{c.phone}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={c.type === "Member" ? "default" : "outline"}>{c.type}</Badge>
                  </TableCell>
                  <TableCell>
                    {c.allergies ? <Badge variant="destructive">{c.allergies}</Badge> : <span className="text-muted-foreground">-</span>}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{c.points}</TableCell>
                  <TableCell className="text-right font-medium tabular-nums">{formatRupiah(c.totalSpent)}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(c.lastVisit)}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon-sm" aria-label={`Ubah ${c.name}`} onClick={() => edit(c)}>
                      <PencilIcon />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <form onSubmit={submit} className="flex flex-col gap-6">
            <DialogHeader>
              <DialogTitle>{form.id ? "Ubah Pelanggan" : "Tambah Pelanggan"}</DialogTitle>
              <DialogDescription>Catat alergi obat agar kasir mendapat peringatan saat transaksi.</DialogDescription>
            </DialogHeader>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="c-name">Nama lengkap</FieldLabel>
                <Input id="c-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </Field>
              <Field>
                <FieldLabel htmlFor="c-phone">No. telepon</FieldLabel>
                <Input id="c-phone" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </Field>
              <Field>
                <FieldLabel htmlFor="c-address">Alamat</FieldLabel>
                <Textarea id="c-address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </Field>
              <Field>
                <FieldLabel htmlFor="c-allergy">Alergi obat</FieldLabel>
                <Input
                  id="c-allergy"
                  placeholder="Contoh: Amoxicillin, Sulfa"
                  value={form.allergies ?? ""}
                  onChange={(e) => setForm({ ...form, allergies: e.target.value || undefined })}
                />
              </Field>
              <Field orientation="horizontal">
                <Switch
                  id="c-member"
                  checked={form.type === "Member"}
                  onCheckedChange={(checked) => setForm({ ...form, type: checked ? "Member" : "Umum" })}
                />
                <FieldLabel htmlFor="c-member">Member (dapat 1 poin per Rp10.000)</FieldLabel>
              </Field>
            </FieldGroup>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Batal
              </Button>
              <Button type="submit">Simpan</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </PageShell>
  )
}
