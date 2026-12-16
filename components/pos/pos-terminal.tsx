"use client"

import * as React from "react"
import { toast } from "sonner"

import { PaymentDialog } from "@/components/pos/payment-dialog"
import { PosCart } from "@/components/pos/pos-cart"
import { PosCatalog } from "@/components/pos/pos-catalog"
import { ReceiptDialog } from "@/components/pos/receipt-dialog"
import { useStore } from "@/components/store-provider"
import type { LineItem, PaymentMethod, Product, Transaction } from "@/lib/types"

export type CartLine = LineItem & { stock: number; unit: string; requiresPrescription: boolean }

export function PosTerminal() {
  const { products, prescriptions, checkout } = useStore()
  const [cart, setCart] = React.useState<CartLine[]>([])
  const [customerId, setCustomerId] = React.useState<string>("umum")
  const [prescriptionId, setPrescriptionId] = React.useState<string>("none")
  const [discount, setDiscount] = React.useState(0)
  const [paymentOpen, setPaymentOpen] = React.useState(false)
  const [receipt, setReceipt] = React.useState<Transaction | null>(null)

  const subtotal = cart.reduce((sum, line) => sum + line.qty * line.price, 0)
  const total = Math.max(0, subtotal - discount)
  const needsPrescription = cart.some((line) => line.requiresPrescription)

  function addProduct(product: Product, qty = 1) {
    if (product.stock === 0) {
      toast.error(`${product.name} sedang habis`)
      return
    }
    setCart((prev) => {
      const existing = prev.find((line) => line.productId === product.id)
      if (existing) {
        if (existing.qty + qty > product.stock) {
          toast.warning(`Stok ${product.name} tersisa ${product.stock} ${product.unit}`)
          return prev
        }
        return prev.map((line) =>
          line.productId === product.id ? { ...line, qty: line.qty + qty } : line
        )
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: product.sellPrice,
          qty: Math.min(qty, product.stock),
          stock: product.stock,
          unit: product.unit,
          requiresPrescription: product.requiresPrescription,
        },
      ]
    })
  }

  function updateQty(productId: string, qty: number) {
    setCart((prev) =>
      prev
        .map((line) => (line.productId === productId ? { ...line, qty: Math.min(qty, line.stock) } : line))
        .filter((line) => line.qty > 0)
    )
  }

  function loadPrescription(id: string) {
    setPrescriptionId(id)
    if (id === "none") return
    const rx = prescriptions.find((item) => item.id === id)
    if (!rx) return
    if (rx.customerId) setCustomerId(rx.customerId)
    rx.items.forEach((item) => {
      const product = products.find((p) => p.id === item.productId)
      if (product) addProduct(product, item.qty)
    })
    toast.success(`Resep ${rx.id} dimuat ke keranjang`)
  }

  function reset() {
    setCart([])
    setCustomerId("umum")
    setPrescriptionId("none")
    setDiscount(0)
  }

  function handlePay(method: PaymentMethod, paid: number) {
    const transaction = checkout({
      items: cart.map(({ productId, name, qty, price }) => ({ productId, name, qty, price })),
      discount,
      paymentMethod: method,
      paid,
      customerId: customerId === "umum" ? undefined : customerId,
      prescriptionId: prescriptionId === "none" ? undefined : prescriptionId,
    })
    setPaymentOpen(false)
    setReceipt(transaction)
    reset()
    toast.success(`Transaksi ${transaction.id} berhasil`)
  }

  function requestPayment() {
    if (needsPrescription && prescriptionId === "none") {
      toast.error("Keranjang berisi obat keras. Tautkan resep dokter sebelum pembayaran.")
      return
    }
    setPaymentOpen(true)
  }

  return (
    <div className="grid flex-1 gap-4 px-4 lg:grid-cols-[1fr_400px] lg:px-6">
      <PosCatalog products={products} cart={cart} onAdd={(product) => addProduct(product)} />
      <PosCart
        cart={cart}
        customerId={customerId}
        onCustomerChange={setCustomerId}
        prescriptionId={prescriptionId}
        onPrescriptionChange={loadPrescription}
        discount={discount}
        onDiscountChange={setDiscount}
        subtotal={subtotal}
        total={total}
        needsPrescription={needsPrescription}
        onQtyChange={updateQty}
        onClear={reset}
        onPay={requestPayment}
      />
      <PaymentDialog open={paymentOpen} onOpenChange={setPaymentOpen} total={total} onConfirm={handlePay} />
      <ReceiptDialog transaction={receipt} onOpenChange={(open) => !open && setReceipt(null)} />
    </div>
  )
}
