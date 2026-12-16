"use client"

import * as React from "react"
import { CheckIcon, MinusIcon, PencilIcon, PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { PageShell } from "@/components/layout/page-shell"
import { useStore } from "@/components/store-provider"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatDate, generateId, initials } from "@/lib/format"
import { allNav as navItems } from "@/lib/navigation"
import type { Role, User } from "@/lib/types"

const roles: Role[] = ["Pemilik", "Apoteker", "Kasir"]
const roleAccess: Record<Role, string[]> = {
  Pemilik: ["dashboard", "kasir", "produk", "stok", "pembelian", "resep", "pelanggan", "laporan", "pengguna"],
  Apoteker: ["dashboard", "kasir", "produk", "stok", "pembelian", "resep", "pelanggan", "laporan"],
  Kasir: ["dashboard", "kasir", "produk", "resep", "pelanggan"],
}

const empty: User = { id: "", name: "", email: "", role: "Kasir", active: true, lastLogin: "" }

export function UserManager() {
  const { users, saveUser, toggleUser } = useStore()
  const [open, setOpen] = React.useState(false)
  const [form, setForm] = React.useState<User>(empty)
  const roleItems = roles.map((r) => ({ value: r, label: r }))

  function edit(user: User | null) {
    setForm(user ?? empty)
    setOpen(true)
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!form.name.trim() || !form.email.includes("@")) {
      toast.error("Nama dan email valid wajib diisi")
      return
    }
    saveUser({ ...form, id: form.id || generateId("U") })
    toast.success(form.id ? "Pengguna diperbarui" : "Pengguna ditambahkan")
    setOpen(false)
  }

  return (
    <PageShell
      module="pengguna"
      title="Pengguna"
      description="Kelola akun staf dan hak akses per peran."
      actions={
        <Button onClick={() => edit(null)}>
          <PlusIcon data-icon="inline-start" />
          Tambah Pengguna
        </Button>
      }
    >
      <div className="px-4 lg:px-6">
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow>
                <TableHead>Pengguna</TableHead>
                <TableHead>Peran</TableHead>
                <TableHead>No. SIPA</TableHead>
                <TableHead>Login Terakhir</TableHead>
                <TableHead>Aktif</TableHead>
                <TableHead className="w-10">
                  <span className="sr-only">Aksi</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="size-8">
                        <AvatarFallback>{initials(u.name)}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="font-medium">{u.name}</span>
                        <span className="text-xs text-muted-foreground">{u.email}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={u.role === "Pemilik" ? "default" : u.role === "Apoteker" ? "secondary" : "outline"}>
                      {u.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{u.sipa ?? "-"}</TableCell>
                  <TableCell className="text-muted-foreground">{u.lastLogin ? formatDate(u.lastLogin, true) : "-"}</TableCell>
                  <TableCell>
                    <Switch
                      checked={u.active}
                      disabled={u.role === "Pemilik"}
                      aria-label={`Status aktif ${u.name}`}
                      onCheckedChange={() => {
                        toggleUser(u.id)
                        toast.success(`${u.name} ${u.active ? "dinonaktifkan" : "diaktifkan"}`)
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon-sm" aria-label={`Ubah ${u.name}`} onClick={() => edit(u)}>
                      <PencilIcon />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="px-4 lg:px-6">
        <Card>
          <CardHeader>
            <CardTitle>Hak Akses Peran</CardTitle>
            <CardDescription>Modul yang dapat dibuka oleh masing-masing peran.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-hidden rounded-lg border">
              <Table>
                <TableHeader className="bg-muted">
                  <TableRow>
                    <TableHead>Modul</TableHead>
                    {roles.map((role) => (
                      <TableHead key={role} className="text-center">
                        {role}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {navItems.map((item) => (
                    <TableRow key={item.module}>
                      <TableCell className="font-medium">{item.title}</TableCell>
                      {roles.map((role) => (
                        <TableCell key={role} className="text-center">
                          {roleAccess[role].includes(item.module) ? (
                            <CheckIcon className="mx-auto size-4 text-primary" aria-label="Diizinkan" />
                          ) : (
                            <MinusIcon className="mx-auto size-4 text-muted-foreground" aria-label="Tidak diizinkan" />
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={submit} className="flex flex-col gap-6">
            <DialogHeader>
              <DialogTitle>{form.id ? "Ubah Pengguna" : "Tambah Pengguna"}</DialogTitle>
              <DialogDescription>Apoteker wajib mencantumkan nomor SIPA.</DialogDescription>
            </DialogHeader>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="u-name">Nama</FieldLabel>
                <Input id="u-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </Field>
              <Field>
                <FieldLabel htmlFor="u-email">Email</FieldLabel>
                <Input id="u-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </Field>
              <Field>
                <FieldLabel htmlFor="u-role">Peran</FieldLabel>
                <Select
                  items={roleItems}
                  value={form.role}
                  disabled={form.role === "Pemilik" && !!form.id}
                  onValueChange={(v) => v && setForm({ ...form, role: v as Role })}
                >
                  <SelectTrigger id="u-role" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {roleItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              {form.role === "Apoteker" ? (
                <Field>
                  <FieldLabel htmlFor="u-sipa">No. SIPA</FieldLabel>
                  <Input id="u-sipa" value={form.sipa ?? ""} onChange={(e) => setForm({ ...form, sipa: e.target.value })} />
                </Field>
              ) : null}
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
