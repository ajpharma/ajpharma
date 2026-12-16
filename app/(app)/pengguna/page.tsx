import type { Metadata } from "next"

import { UserManager } from "@/components/pengguna/user-manager"

export const metadata: Metadata = { title: "Pengguna" }

export default function PenggunaPage() {
  return <UserManager />
}
