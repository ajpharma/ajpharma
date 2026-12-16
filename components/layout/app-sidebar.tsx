"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { CirclePlusIcon, CrossIcon } from "lucide-react"

import { NavUser } from "@/components/layout/nav-user"
import { useStore } from "@/components/store-provider"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { adminNav, inventoryNav, operationsNav, type NavItem } from "@/lib/navigation"

function NavGroup({ label, items, badges }: { label: string; items: NavItem[]; badges: Record<string, number> }) {
  const pathname = usePathname()
  const { can } = useStore()
  const visible = items.filter((item) => can(item.module))
  if (visible.length === 0) return null

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {visible.map((item) => {
            const active = item.url === "/" ? pathname === "/" : pathname.startsWith(item.url)
            return (
              <SidebarMenuItem key={item.url}>
                <SidebarMenuButton
                  isActive={active}
                  tooltip={item.title}
                  render={<Link href={item.url} />}
                >
                  <item.icon />
                  <span>{item.title}</span>
                </SidebarMenuButton>
                {badges[item.module] ? (
                  <SidebarMenuBadge>{badges[item.module]}</SidebarMenuBadge>
                ) : null}
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const { prescriptions, products, purchases, can } = useStore()

  const badges: Record<string, number> = {
    resep: prescriptions.filter((rx) => rx.status !== "Selesai").length,
    stok: products.filter((product) => product.stock <= product.minStock).length,
    pembelian: purchases.filter((po) => po.status === "Dipesan").length,
  }

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="data-[slot=sidebar-menu-button]:p-1.5!" render={<Link href="/" />}>
              <CrossIcon className="size-5! text-primary" />
              <span className="text-base font-semibold">AJ Pharma</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {can("kasir") && (
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    tooltip="Transaksi Baru"
                    className="min-w-8 bg-primary text-primary-foreground duration-200 ease-linear hover:bg-primary/90 hover:text-primary-foreground active:bg-primary/90 active:text-primary-foreground"
                    render={<Link href="/kasir" />}
                  >
                    <CirclePlusIcon />
                    <span>Transaksi Baru</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
        <NavGroup label="Operasional" items={operationsNav} badges={badges} />
        <NavGroup label="Persediaan" items={inventoryNav} badges={badges} />
        <NavGroup label="Administrasi" items={adminNav} badges={badges} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  )
}
