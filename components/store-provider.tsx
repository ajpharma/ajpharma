"use client"

import * as React from "react"

import { generateId } from "@/lib/format"
import * as seed from "@/lib/mock-data"
import type {
  Customer,
  LineItem,
  PaymentMethod,
  Prescription,
  PrescriptionStatus,
  Product,
  Purchase,
  Role,
  StockMovement,
  Transaction,
  User,
} from "@/lib/types"

type CheckoutInput = {
  items: LineItem[]
  discount: number
  paymentMethod: PaymentMethod
  paid: number
  customerId?: string
  prescriptionId?: string
}

type StoreValue = {
  products: Product[]
  transactions: Transaction[]
  purchases: Purchase[]
  prescriptions: Prescription[]
  customers: Customer[]
  users: User[]
  movements: StockMovement[]
  suppliers: typeof seed.suppliers
  dailySales: typeof seed.dailySales
  currentUser: User
  setCurrentUserId: (id: string) => void
  can: (module: ModuleKey) => boolean
  checkout: (input: CheckoutInput) => Transaction
  saveProduct: (product: Product) => void
  deleteProduct: (id: string) => void
  adjustStock: (productId: string, delta: number, note: string) => void
  createPurchase: (purchase: Omit<Purchase, "id" | "status">) => void
  receivePurchase: (id: string) => void
  cancelPurchase: (id: string) => void
  createPrescription: (rx: Omit<Prescription, "id" | "status">) => void
  setPrescriptionStatus: (id: string, status: PrescriptionStatus) => void
  saveCustomer: (customer: Customer) => void
  deleteCustomer: (id: string) => void
  saveUser: (user: User) => void
  toggleUser: (id: string) => void
}

export type ModuleKey =
  | "dashboard"
  | "kasir"
  | "produk"
  | "stok"
  | "pembelian"
  | "resep"
  | "pelanggan"
  | "laporan"
  | "pengguna"

const permissions: Record<Role, ModuleKey[]> = {
  Pemilik: ["dashboard", "kasir", "produk", "stok", "pembelian", "resep", "pelanggan", "laporan", "pengguna"],
  Apoteker: ["dashboard", "kasir", "produk", "stok", "pembelian", "resep", "pelanggan", "laporan"],
  Kasir: ["dashboard", "kasir", "produk", "resep", "pelanggan"],
}

const StoreContext = React.createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = React.useState(seed.products)
  const [transactions, setTransactions] = React.useState(seed.transactions)
  const [purchases, setPurchases] = React.useState(seed.purchases)
  const [prescriptions, setPrescriptions] = React.useState(seed.prescriptions)
  const [customers, setCustomers] = React.useState(seed.customers)
  const [users, setUsers] = React.useState(seed.users)
  const [movements, setMovements] = React.useState(seed.stockMovements)
  const [currentUserId, setCurrentUserId] = React.useState("USR-01")

  const currentUser = users.find((user) => user.id === currentUserId) ?? users[0]

  const can = React.useCallback(
    (module: ModuleKey) => permissions[currentUser.role].includes(module),
    [currentUser.role]
  )

  const pushMovements = React.useCallback(
    (entries: Omit<StockMovement, "id" | "date" | "by">[]) => {
      const date = new Date().toISOString()
      setMovements((prev) => [
        ...entries.map((entry) => ({
          ...entry,
          id: generateId("MV"),
          date,
          by: currentUser.name,
        })),
        ...prev,
      ])
    },
    [currentUser.name]
  )

  const checkout = React.useCallback(
    (input: CheckoutInput) => {
      const subtotal = input.items.reduce((sum, item) => sum + item.qty * item.price, 0)
      const total = Math.max(0, subtotal - input.discount)
      const transaction: Transaction = {
        id: generateId("INV"),
        date: new Date().toISOString(),
        items: input.items,
        subtotal,
        discount: input.discount,
        total,
        paymentMethod: input.paymentMethod,
        paid: input.paid,
        change: Math.max(0, input.paid - total),
        cashier: currentUser.name,
        customerId: input.customerId,
        prescriptionId: input.prescriptionId,
      }
      setTransactions((prev) => [transaction, ...prev])
      setProducts((prev) =>
        prev.map((product) => {
          const line = input.items.find((item) => item.productId === product.id)
          return line ? { ...product, stock: Math.max(0, product.stock - line.qty) } : product
        })
      )
      pushMovements(
        input.items.map((item) => ({
          productId: item.productId,
          productName: item.name,
          type: "Keluar" as const,
          qty: -item.qty,
          ref: transaction.id,
          note: "Penjualan kasir",
        }))
      )
      if (input.customerId) {
        setCustomers((prev) =>
          prev.map((customer) =>
            customer.id === input.customerId
              ? {
                  ...customer,
                  totalSpent: customer.totalSpent + total,
                  points: customer.type === "Member" ? customer.points + Math.floor(total / 10000) : customer.points,
                  lastVisit: transaction.date,
                }
              : customer
          )
        )
      }
      if (input.prescriptionId) {
        setPrescriptions((prev) =>
          prev.map((rx) => (rx.id === input.prescriptionId ? { ...rx, status: "Selesai" } : rx))
        )
      }
      return transaction
    },
    [currentUser.name, pushMovements]
  )

  const saveProduct = React.useCallback((product: Product) => {
    setProducts((prev) =>
      prev.some((item) => item.id === product.id)
        ? prev.map((item) => (item.id === product.id ? product : item))
        : [product, ...prev]
    )
  }, [])

  const deleteProduct = React.useCallback((id: string) => {
    setProducts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const adjustStock = React.useCallback(
    (productId: string, delta: number, note: string) => {
      const product = products.find((item) => item.id === productId)
      if (!product) return
      setProducts((prev) =>
        prev.map((item) =>
          item.id === productId ? { ...item, stock: Math.max(0, item.stock + delta) } : item
        )
      )
      pushMovements([
        {
          productId,
          productName: product.name,
          type: "Penyesuaian",
          qty: delta,
          ref: "Stok opname",
          note,
        },
      ])
    },
    [products, pushMovements]
  )

  const createPurchase = React.useCallback((purchase: Omit<Purchase, "id" | "status">) => {
    setPurchases((prev) => [{ ...purchase, id: generateId("PO"), status: "Dipesan" }, ...prev])
  }, [])

  const receivePurchase = React.useCallback(
    (id: string) => {
      const purchase = purchases.find((item) => item.id === id)
      if (!purchase || purchase.status !== "Dipesan") return
      setPurchases((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: "Diterima" } : item))
      )
      setProducts((prev) =>
        prev.map((product) => {
          const line = purchase.items.find((item) => item.productId === product.id)
          return line ? { ...product, stock: product.stock + line.qty, buyPrice: line.cost } : product
        })
      )
      pushMovements(
        purchase.items.map((item) => ({
          productId: item.productId,
          productName: item.name,
          type: "Masuk" as const,
          qty: item.qty,
          ref: purchase.id,
          note: "Penerimaan barang",
        }))
      )
    },
    [purchases, pushMovements]
  )

  const cancelPurchase = React.useCallback((id: string) => {
    setPurchases((prev) =>
      prev.map((item) =>
        item.id === id && item.status === "Dipesan" ? { ...item, status: "Dibatalkan" } : item
      )
    )
  }, [])

  const createPrescription = React.useCallback((rx: Omit<Prescription, "id" | "status">) => {
    setPrescriptions((prev) => [{ ...rx, id: generateId("RX"), status: "Menunggu" }, ...prev])
  }, [])

  const setPrescriptionStatus = React.useCallback((id: string, status: PrescriptionStatus) => {
    setPrescriptions((prev) => prev.map((rx) => (rx.id === id ? { ...rx, status } : rx)))
  }, [])

  const saveCustomer = React.useCallback((customer: Customer) => {
    setCustomers((prev) =>
      prev.some((item) => item.id === customer.id)
        ? prev.map((item) => (item.id === customer.id ? customer : item))
        : [customer, ...prev]
    )
  }, [])

  const deleteCustomer = React.useCallback((id: string) => {
    setCustomers((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const saveUser = React.useCallback((user: User) => {
    setUsers((prev) =>
      prev.some((item) => item.id === user.id)
        ? prev.map((item) => (item.id === user.id ? user : item))
        : [...prev, user]
    )
  }, [])

  const toggleUser = React.useCallback((id: string) => {
    setUsers((prev) =>
      prev.map((user) => (user.id === id && user.role !== "Pemilik" ? { ...user, active: !user.active } : user))
    )
  }, [])

  const value: StoreValue = {
    products,
    transactions,
    purchases,
    prescriptions,
    customers,
    users,
    movements,
    suppliers: seed.suppliers,
    dailySales: seed.dailySales,
    currentUser,
    setCurrentUserId,
    can,
    checkout,
    saveProduct,
    deleteProduct,
    adjustStock,
    createPurchase,
    receivePurchase,
    cancelPurchase,
    createPrescription,
    setPrescriptionStatus,
    saveCustomer,
    deleteCustomer,
    saveUser,
    toggleUser,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const context = React.useContext(StoreContext)
  if (!context) throw new Error("useStore harus dipakai di dalam StoreProvider")
  return context
}
