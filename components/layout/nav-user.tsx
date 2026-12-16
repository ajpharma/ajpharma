"use client"

import { ChevronsUpDownIcon, LogOutIcon, UserCircleIcon } from "lucide-react"
import { toast } from "sonner"

import { useStore } from "@/components/store-provider"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar"
import { initials } from "@/lib/format"

export function NavUser() {
  const { isMobile } = useSidebar()
  const { currentUser, users, setCurrentUserId } = useStore()
  const switchable = users.filter((user) => user.active)

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<SidebarMenuButton size="lg" className="aria-expanded:bg-sidebar-accent" />}
          >
            <Avatar className="size-8 rounded-lg grayscale">
              <AvatarFallback className="rounded-lg">{initials(currentUser.name)}</AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">{currentUser.name}</span>
              <span className="truncate text-xs text-muted-foreground">{currentUser.role}</span>
            </div>
            <ChevronsUpDownIcon className="ml-auto size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="min-w-60 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-foreground">{currentUser.name}</span>
                  <span className="text-xs">{currentUser.email}</span>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>Masuk sebagai (simulasi peran)</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={currentUser.id}
                onValueChange={(value) => {
                  setCurrentUserId(value as string)
                  const next = users.find((user) => user.id === value)
                  if (next) toast.success(`Beralih ke ${next.name} (${next.role})`)
                }}
              >
                {switchable.map((user) => (
                  <DropdownMenuRadioItem key={user.id} value={user.id}>
                    <span className="truncate">{user.name}</span>
                    <span className="ml-auto text-xs text-muted-foreground">{user.role}</span>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => toast.info("Halaman profil belum tersedia")}>
                <UserCircleIcon />
                Profil Saya
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => toast.info("Mode demo: sesi tidak disimpan")}>
                <LogOutIcon />
                Keluar
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
