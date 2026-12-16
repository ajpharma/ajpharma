import type { Metadata } from "next"

import { PrescriptionManager } from "@/components/resep/prescription-manager"

export const metadata: Metadata = { title: "Resep" }

export default function ResepPage() {
  return <PrescriptionManager />
}
