export type Role = "Pemilik" | "Apoteker" | "Kasir"

export type ProductCategory =
  | "Obat Bebas"
  | "Obat Bebas Terbatas"
  | "Obat Keras"
  | "Suplemen"
  | "Herbal"
  | "Alat Kesehatan"

export type Product = {
  id: string
  sku: string
  name: string
  genericName: string
  category: ProductCategory
  unit: string
  buyPrice: number
  sellPrice: number
  stock: number
  minStock: number
  batch: string
  expiry: string
  rack: string
  supplierId: string
  requiresPrescription: boolean
}

export type PaymentMethod = "Tunai" | "QRIS" | "Debit" | "Transfer"

export type LineItem = {
  productId: string
  name: string
  qty: number
  price: number
}

export type Transaction = {
  id: string
  date: string
  items: LineItem[]
  subtotal: number
  discount: number
  total: number
  paymentMethod: PaymentMethod
  paid: number
  change: number
  cashier: string
  customerId?: string
  prescriptionId?: string
}

export type PurchaseStatus = "Dipesan" | "Diterima" | "Dibatalkan"

export type Purchase = {
  id: string
  date: string
  supplierId: string
  invoiceNo: string
  items: { productId: string; name: string; qty: number; cost: number }[]
  total: number
  status: PurchaseStatus
  note?: string
}

export type PrescriptionStatus = "Menunggu" | "Disiapkan" | "Selesai"

export type Prescription = {
  id: string
  date: string
  patientName: string
  customerId?: string
  doctor: string
  clinic: string
  items: { productId: string; name: string; qty: number; dosage: string }[]
  status: PrescriptionStatus
  note?: string
}

export type Customer = {
  id: string
  name: string
  phone: string
  address: string
  type: "Umum" | "Member"
  points: number
  totalSpent: number
  lastVisit: string
  allergies?: string
}

export type Supplier = {
  id: string
  name: string
  phone: string
  city: string
}

export type User = {
  id: string
  name: string
  email: string
  role: Role
  active: boolean
  lastLogin: string
  sipa?: string
}

export type StockMovementType = "Masuk" | "Keluar" | "Penyesuaian"

export type StockMovement = {
  id: string
  date: string
  productId: string
  productName: string
  type: StockMovementType
  qty: number
  ref: string
  note: string
  by: string
}

export type DailySales = {
  date: string
  revenue: number
  transactions: number
}
