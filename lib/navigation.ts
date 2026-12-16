import {
  BarChart3Icon,
  BoxesIcon,
  ClipboardListIcon,
  LayoutDashboardIcon,
  PillIcon,
  ShoppingCartIcon,
  TruckIcon,
  UserCogIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react"

import type { ModuleKey } from "@/components/store-provider"

export type NavItem = {
  title: string
  url: string
  icon: LucideIcon
  module: ModuleKey
  description: string
}

export const operationsNav: NavItem[] = [
  { title: "Dashboard", url: "/", icon: LayoutDashboardIcon, module: "dashboard", description: "Ringkasan operasional apotek hari ini" },
  { title: "Kasir", url: "/kasir", icon: ShoppingCartIcon, module: "kasir", description: "Transaksi penjualan" },
  { title: "Resep", url: "/resep", icon: ClipboardListIcon, module: "resep", description: "Antrian dan riwayat resep dokter" },
  { title: "Pelanggan", url: "/pelanggan", icon: UsersIcon, module: "pelanggan", description: "Data pasien dan member" },
]

export const inventoryNav: NavItem[] = [
  { title: "Produk", url: "/produk", icon: PillIcon, module: "produk", description: "Master data obat dan produk" },
  { title: "Stok Obat", url: "/stok", icon: BoxesIcon, module: "stok", description: "Pantau stok, kedaluwarsa, dan mutasi" },
  { title: "Pembelian", url: "/pembelian", icon: TruckIcon, module: "pembelian", description: "Pesanan ke PBF dan penerimaan barang" },
]

export const adminNav: NavItem[] = [
  { title: "Laporan", url: "/laporan", icon: BarChart3Icon, module: "laporan", description: "Analisis penjualan dan laba" },
  { title: "Pengguna", url: "/pengguna", icon: UserCogIcon, module: "pengguna", description: "Akun dan hak akses staf" },
]

export const allNav = [...operationsNav, ...inventoryNav, ...adminNav]
