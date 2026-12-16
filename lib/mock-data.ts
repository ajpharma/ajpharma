import { TODAY } from "@/lib/format"
import type {
  Customer,
  DailySales,
  PaymentMethod,
  Prescription,
  Product,
  Purchase,
  StockMovement,
  Supplier,
  Transaction,
  User,
} from "@/lib/types"

function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

function isoAt(daysAgo: number, hour: number, minute: number) {
  const date = new Date(`${TODAY}T00:00:00+07:00`)
  date.setUTCDate(date.getUTCDate() - daysAgo)
  date.setUTCHours(hour - 7, minute, 0, 0)
  return date.toISOString()
}

export const suppliers: Supplier[] = [
  { id: "SUP-01", name: "PT Kimia Farma Trading", phone: "021-4245678", city: "Jakarta" },
  { id: "SUP-02", name: "PT Anugrah Argon Medica", phone: "021-6301234", city: "Jakarta" },
  { id: "SUP-03", name: "PT Enseval Putera Megatrading", phone: "021-4600123", city: "Bekasi" },
  { id: "SUP-04", name: "PT Parit Padang Global", phone: "022-7301122", city: "Bandung" },
  { id: "SUP-05", name: "PT Bina San Prima", phone: "031-8410099", city: "Surabaya" },
]

export const products: Product[] = [
  { id: "P001", sku: "8992112010015", name: "Paracetamol 500mg", genericName: "Paracetamol", category: "Obat Bebas", unit: "Strip", buyPrice: 3200, sellPrice: 5000, stock: 184, minStock: 50, batch: "PCT24A11", expiry: "2027-09-30", rack: "A1", supplierId: "SUP-01", requiresPrescription: false },
  { id: "P002", sku: "8992112010022", name: "Amoxicillin 500mg", genericName: "Amoxicillin", category: "Obat Keras", unit: "Strip", buyPrice: 6500, sellPrice: 9500, stock: 42, minStock: 40, batch: "AMX24C02", expiry: "2027-03-31", rack: "C2", supplierId: "SUP-02", requiresPrescription: true },
  { id: "P003", sku: "8992112010039", name: "Bodrex Extra", genericName: "Paracetamol + Ibuprofen", category: "Obat Bebas Terbatas", unit: "Strip", buyPrice: 3800, sellPrice: 5500, stock: 96, minStock: 30, batch: "BDX24B07", expiry: "2027-06-30", rack: "A2", supplierId: "SUP-03", requiresPrescription: false },
  { id: "P004", sku: "8992112010046", name: "Promag Tablet", genericName: "Hydrotalcite", category: "Obat Bebas", unit: "Strip", buyPrice: 6200, sellPrice: 8500, stock: 18, minStock: 30, batch: "PMG24D12", expiry: "2027-01-31", rack: "A3", supplierId: "SUP-03", requiresPrescription: false },
  { id: "P005", sku: "8992112010053", name: "OBH Combi Batuk Berdahak 100ml", genericName: "Succus Liquiritiae", category: "Obat Bebas Terbatas", unit: "Botol", buyPrice: 14500, sellPrice: 19500, stock: 37, minStock: 20, batch: "OBH24A03", expiry: "2027-02-28", rack: "B1", supplierId: "SUP-03", requiresPrescription: false },
  { id: "P006", sku: "8992112010060", name: "Amlodipine 10mg", genericName: "Amlodipine Besylate", category: "Obat Keras", unit: "Strip", buyPrice: 4200, sellPrice: 7000, stock: 64, minStock: 30, batch: "AML24E01", expiry: "2027-11-30", rack: "C3", supplierId: "SUP-01", requiresPrescription: true },
  { id: "P007", sku: "8992112010077", name: "Metformin 500mg", genericName: "Metformin HCl", category: "Obat Keras", unit: "Strip", buyPrice: 3600, sellPrice: 6000, stock: 12, minStock: 40, batch: "MTF24B09", expiry: "2027-05-31", rack: "C4", supplierId: "SUP-01", requiresPrescription: true },
  { id: "P008", sku: "8992112010084", name: "Cetirizine 10mg", genericName: "Cetirizine HCl", category: "Obat Keras", unit: "Strip", buyPrice: 2800, sellPrice: 5000, stock: 55, minStock: 25, batch: "CTZ24C05", expiry: "2027-01-15", rack: "C1", supplierId: "SUP-02", requiresPrescription: true },
  { id: "P009", sku: "8992112010091", name: "Vitamin C 1000mg IPI", genericName: "Asam Askorbat", category: "Suplemen", unit: "Botol", buyPrice: 9500, sellPrice: 14000, stock: 73, minStock: 20, batch: "VTC24F02", expiry: "2028-02-28", rack: "D1", supplierId: "SUP-04", requiresPrescription: false },
  { id: "P010", sku: "8992112010107", name: "Sangobion Kapsul", genericName: "Ferrous Gluconate", category: "Suplemen", unit: "Strip", buyPrice: 15500, sellPrice: 21000, stock: 29, minStock: 15, batch: "SGB24A08", expiry: "2027-08-31", rack: "D2", supplierId: "SUP-05", requiresPrescription: false },
  { id: "P011", sku: "8992112010114", name: "Tolak Angin Cair", genericName: "Herbal", category: "Herbal", unit: "Box", buyPrice: 30500, sellPrice: 38000, stock: 41, minStock: 15, batch: "TLA24G04", expiry: "2027-12-31", rack: "E1", supplierId: "SUP-04", requiresPrescription: false },
  { id: "P012", sku: "8992112010121", name: "Antangin JRG", genericName: "Herbal", category: "Herbal", unit: "Box", buyPrice: 22000, sellPrice: 28500, stock: 8, minStock: 15, batch: "ATG24B11", expiry: "2027-04-30", rack: "E2", supplierId: "SUP-04", requiresPrescription: false },
  { id: "P013", sku: "8992112010138", name: "Masker Medis 3 Ply", genericName: "Masker", category: "Alat Kesehatan", unit: "Box", buyPrice: 18000, sellPrice: 27500, stock: 52, minStock: 20, batch: "MSK24H01", expiry: "2029-06-30", rack: "F1", supplierId: "SUP-05", requiresPrescription: false },
  { id: "P014", sku: "8992112010145", name: "Termometer Digital", genericName: "Termometer", category: "Alat Kesehatan", unit: "Pcs", buyPrice: 26000, sellPrice: 42000, stock: 14, minStock: 5, batch: "TRM24A02", expiry: "2030-12-31", rack: "F2", supplierId: "SUP-05", requiresPrescription: false },
  { id: "P015", sku: "8992112010152", name: "Omeprazole 20mg", genericName: "Omeprazole", category: "Obat Keras", unit: "Strip", buyPrice: 5200, sellPrice: 9000, stock: 33, minStock: 20, batch: "OMP24D03", expiry: "2027-02-10", rack: "C5", supplierId: "SUP-02", requiresPrescription: true },
  { id: "P016", sku: "8992112010169", name: "Ibuprofen 400mg", genericName: "Ibuprofen", category: "Obat Bebas Terbatas", unit: "Strip", buyPrice: 3100, sellPrice: 5500, stock: 88, minStock: 30, batch: "IBU24E06", expiry: "2027-10-31", rack: "A4", supplierId: "SUP-01", requiresPrescription: false },
  { id: "P017", sku: "8992112010176", name: "Betadine Antiseptik 30ml", genericName: "Povidone Iodine", category: "Obat Bebas", unit: "Botol", buyPrice: 17500, sellPrice: 24000, stock: 26, minStock: 10, batch: "BTD24C10", expiry: "2028-04-30", rack: "B3", supplierId: "SUP-03", requiresPrescription: false },
  { id: "P018", sku: "8992112010183", name: "Salbutamol 2mg", genericName: "Salbutamol Sulfate", category: "Obat Keras", unit: "Strip", buyPrice: 2400, sellPrice: 4500, stock: 21, minStock: 20, batch: "SLB24F07", expiry: "2027-01-05", rack: "C6", supplierId: "SUP-02", requiresPrescription: true },
  { id: "P019", sku: "8992112010190", name: "Diapet Kapsul", genericName: "Attapulgite", category: "Obat Bebas", unit: "Strip", buyPrice: 5600, sellPrice: 8000, stock: 47, minStock: 20, batch: "DPT24A09", expiry: "2027-07-31", rack: "A5", supplierId: "SUP-04", requiresPrescription: false },
  { id: "P020", sku: "8992112010206", name: "Insto Tetes Mata 7.5ml", genericName: "Tetrahydrozoline", category: "Obat Bebas Terbatas", unit: "Botol", buyPrice: 12500, sellPrice: 17000, stock: 19, minStock: 10, batch: "INS24B05", expiry: "2027-03-15", rack: "B2", supplierId: "SUP-03", requiresPrescription: false },
  { id: "P021", sku: "8992112010213", name: "Captopril 25mg", genericName: "Captopril", category: "Obat Keras", unit: "Strip", buyPrice: 2100, sellPrice: 4000, stock: 0, minStock: 25, batch: "CPT24C04", expiry: "2027-06-30", rack: "C7", supplierId: "SUP-01", requiresPrescription: true },
  { id: "P022", sku: "8992112010220", name: "Neurobion Forte", genericName: "Vitamin B Kompleks", category: "Suplemen", unit: "Strip", buyPrice: 32000, sellPrice: 41500, stock: 24, minStock: 10, batch: "NRB24D08", expiry: "2027-09-30", rack: "D3", supplierId: "SUP-05", requiresPrescription: false },
  { id: "P023", sku: "8992112010237", name: "Minyak Kayu Putih 60ml", genericName: "Cajuput Oil", category: "Herbal", unit: "Botol", buyPrice: 19500, sellPrice: 26000, stock: 38, minStock: 15, batch: "MKP24E02", expiry: "2028-08-31", rack: "E3", supplierId: "SUP-04", requiresPrescription: false },
  { id: "P024", sku: "8992112010244", name: "Hansaplast Plester", genericName: "Plester", category: "Alat Kesehatan", unit: "Box", buyPrice: 9000, sellPrice: 13500, stock: 31, minStock: 10, batch: "HSP24F01", expiry: "2029-01-31", rack: "F3", supplierId: "SUP-03", requiresPrescription: false },
]

const cashiers = ["Rina Kasir", "Dimas Kasir", "Amel"]
const methods: PaymentMethod[] = ["Tunai", "Tunai", "QRIS", "QRIS", "Debit", "Transfer"]

function buildTransactions(): Transaction[] {
  const random = seeded(42)
  const list: Transaction[] = []
  let counter = 1
  for (let day = 6; day >= 0; day--) {
    const count = day === 0 ? 11 : 6
    for (let i = 0; i < count; i++) {
      const itemCount = 1 + Math.floor(random() * 3)
      const items = Array.from({ length: itemCount }, () => {
        const product = products[Math.floor(random() * products.length)]
        return {
          productId: product.id,
          name: product.name,
          qty: 1 + Math.floor(random() * 3),
          price: product.sellPrice,
        }
      })
      const subtotal = items.reduce((sum, item) => sum + item.qty * item.price, 0)
      const discount = random() > 0.8 ? Math.round(subtotal * 0.05) : 0
      const total = subtotal - discount
      const paymentMethod = methods[Math.floor(random() * methods.length)]
      const paid =
        paymentMethod === "Tunai" ? Math.ceil(total / 10000) * 10000 : total
      const hour = 8 + Math.floor((i / count) * 12)
      list.push({
        id: `INV-261${String(counter).padStart(4, "0")}`,
        date: isoAt(day, hour, Math.floor(random() * 59)),
        items,
        subtotal,
        discount,
        total,
        paymentMethod,
        paid,
        change: paid - total,
        cashier: cashiers[Math.floor(random() * cashiers.length)],
        customerId: random() > 0.6 ? `CUS-0${1 + Math.floor(random() * 6)}` : undefined,
      })
      counter++
    }
  }
  return list.reverse()
}

export const transactions: Transaction[] = buildTransactions()

function buildDailySales(): DailySales[] {
  const random = seeded(7)
  return Array.from({ length: 90 }, (_, index) => {
    const daysAgo = 89 - index
    const date = new Date(`${TODAY}T00:00:00Z`)
    date.setUTCDate(date.getUTCDate() - daysAgo)
    const weekday = date.getUTCDay()
    const weekendBoost = weekday === 0 || weekday === 6 ? 1.25 : 1
    const trend = 1 + index / 220
    const txCount = Math.round((38 + random() * 26) * weekendBoost * trend)
    return {
      date: date.toISOString().slice(0, 10),
      transactions: txCount,
      revenue: Math.round(txCount * (42000 + random() * 22000)),
    }
  }).slice(0, 89)
}

export const dailySales: DailySales[] = buildDailySales()

export const purchases: Purchase[] = [
  {
    id: "PO-2612001",
    date: isoAt(1, 10, 15),
    supplierId: "SUP-01",
    invoiceNo: "KF/INV/26/12/0981",
    items: [
      { productId: "P007", name: "Metformin 500mg", qty: 100, cost: 3600 },
      { productId: "P021", name: "Captopril 25mg", qty: 80, cost: 2100 },
    ],
    total: 100 * 3600 + 80 * 2100,
    status: "Dipesan",
    note: "Prioritas, stok kritis",
  },
  {
    id: "PO-2612002",
    date: isoAt(3, 14, 0),
    supplierId: "SUP-04",
    invoiceNo: "PPG/2612/0412",
    items: [
      { productId: "P012", name: "Antangin JRG", qty: 30, cost: 22000 },
      { productId: "P011", name: "Tolak Angin Cair", qty: 20, cost: 30500 },
    ],
    total: 30 * 22000 + 20 * 30500,
    status: "Dipesan",
  },
  {
    id: "PO-2611015",
    date: isoAt(8, 9, 30),
    supplierId: "SUP-03",
    invoiceNo: "EPM/11/26/7723",
    items: [
      { productId: "P003", name: "Bodrex Extra", qty: 60, cost: 3800 },
      { productId: "P005", name: "OBH Combi Batuk Berdahak 100ml", qty: 24, cost: 14500 },
      { productId: "P017", name: "Betadine Antiseptik 30ml", qty: 12, cost: 17500 },
    ],
    total: 60 * 3800 + 24 * 14500 + 12 * 17500,
    status: "Diterima",
  },
  {
    id: "PO-2611012",
    date: isoAt(15, 11, 0),
    supplierId: "SUP-02",
    invoiceNo: "AAM/2611/3310",
    items: [
      { productId: "P002", name: "Amoxicillin 500mg", qty: 50, cost: 6500 },
      { productId: "P015", name: "Omeprazole 20mg", qty: 30, cost: 5200 },
    ],
    total: 50 * 6500 + 30 * 5200,
    status: "Diterima",
  },
  {
    id: "PO-2611008",
    date: isoAt(22, 13, 45),
    supplierId: "SUP-05",
    invoiceNo: "BSP/11/0566",
    items: [{ productId: "P014", name: "Termometer Digital", qty: 10, cost: 26000 }],
    total: 260000,
    status: "Dibatalkan",
    note: "Harga tidak sesuai penawaran",
  },
]

export const prescriptions: Prescription[] = [
  {
    id: "RX-2612031",
    date: isoAt(0, 9, 12),
    patientName: "Budi Santoso",
    customerId: "CUS-01",
    doctor: "dr. Hendra Wijaya, Sp.PD",
    clinic: "RS Mitra Sehat",
    items: [
      { productId: "P006", name: "Amlodipine 10mg", qty: 3, dosage: "1 x 1 tablet pagi" },
      { productId: "P007", name: "Metformin 500mg", qty: 3, dosage: "2 x 1 tablet sesudah makan" },
    ],
    status: "Menunggu",
  },
  {
    id: "RX-2612030",
    date: isoAt(0, 8, 40),
    patientName: "Siti Aminah",
    customerId: "CUS-02",
    doctor: "dr. Ratna Dewi",
    clinic: "Klinik Pratama Harapan",
    items: [
      { productId: "P002", name: "Amoxicillin 500mg", qty: 2, dosage: "3 x 1 tablet, habiskan" },
      { productId: "P001", name: "Paracetamol 500mg", qty: 1, dosage: "3 x 1 bila demam" },
    ],
    status: "Disiapkan",
  },
  {
    id: "RX-2612029",
    date: isoAt(1, 16, 5),
    patientName: "Andi Pratama",
    doctor: "dr. Yusuf Hakim, Sp.A",
    clinic: "RSIA Bunda",
    items: [
      { productId: "P018", name: "Salbutamol 2mg", qty: 1, dosage: "3 x 1/2 tablet" },
      { productId: "P008", name: "Cetirizine 10mg", qty: 1, dosage: "1 x 1 malam" },
    ],
    status: "Selesai",
  },
  {
    id: "RX-2612028",
    date: isoAt(2, 11, 20),
    patientName: "Maria Lestari",
    customerId: "CUS-04",
    doctor: "dr. Hendra Wijaya, Sp.PD",
    clinic: "RS Mitra Sehat",
    items: [{ productId: "P015", name: "Omeprazole 20mg", qty: 2, dosage: "1 x 1 sebelum makan" }],
    status: "Selesai",
  },
]

export const customers: Customer[] = [
  { id: "CUS-01", name: "Budi Santoso", phone: "0812-3456-7890", address: "Jl. Melati No. 12", type: "Member", points: 340, totalSpent: 2845000, lastVisit: isoAt(0, 9, 12), allergies: "Sulfa" },
  { id: "CUS-02", name: "Siti Aminah", phone: "0813-2233-4455", address: "Jl. Kenanga No. 5", type: "Member", points: 125, totalSpent: 1120000, lastVisit: isoAt(0, 8, 40) },
  { id: "CUS-03", name: "Rudi Hartono", phone: "0857-1122-3344", address: "Perum Griya Asri B4", type: "Umum", points: 0, totalSpent: 312000, lastVisit: isoAt(4, 13, 0) },
  { id: "CUS-04", name: "Maria Lestari", phone: "0821-9988-7766", address: "Jl. Anggrek No. 30", type: "Member", points: 512, totalSpent: 4210000, lastVisit: isoAt(2, 11, 20), allergies: "Penisilin" },
  { id: "CUS-05", name: "Joko Susilo", phone: "0838-5566-7788", address: "Jl. Mawar Gg. 3", type: "Umum", points: 0, totalSpent: 98000, lastVisit: isoAt(9, 10, 30) },
  { id: "CUS-06", name: "Dewi Kartika", phone: "0811-4455-6677", address: "Jl. Cempaka No. 8", type: "Member", points: 88, totalSpent: 760000, lastVisit: isoAt(1, 15, 45) },
]

export const users: User[] = [
  { id: "USR-01", name: "Amel", email: "amel@ajpharma.id", role: "Pemilik", active: true, lastLogin: isoAt(0, 7, 55) },
  { id: "USR-02", name: "apt. Fajar Nugroho, S.Farm", email: "fajar@ajpharma.id", role: "Apoteker", active: true, lastLogin: isoAt(0, 8, 2), sipa: "SIPA 446/0123/2025" },
  { id: "USR-03", name: "Rina Kasir", email: "rina@ajpharma.id", role: "Kasir", active: true, lastLogin: isoAt(0, 7, 58) },
  { id: "USR-04", name: "Dimas Kasir", email: "dimas@ajpharma.id", role: "Kasir", active: true, lastLogin: isoAt(1, 13, 10) },
  { id: "USR-05", name: "Tika Asisten", email: "tika@ajpharma.id", role: "Kasir", active: false, lastLogin: isoAt(40, 9, 0) },
]

export const stockMovements: StockMovement[] = [
  { id: "MV-0007", date: isoAt(0, 7, 30), productId: "P004", productName: "Promag Tablet", type: "Penyesuaian", qty: -2, ref: "Stok opname", note: "Kemasan rusak", by: "apt. Fajar Nugroho, S.Farm" },
  { id: "MV-0006", date: isoAt(8, 15, 20), productId: "P003", productName: "Bodrex Extra", type: "Masuk", qty: 60, ref: "PO-2611015", note: "Penerimaan barang", by: "apt. Fajar Nugroho, S.Farm" },
  { id: "MV-0005", date: isoAt(8, 15, 20), productId: "P005", productName: "OBH Combi Batuk Berdahak 100ml", type: "Masuk", qty: 24, ref: "PO-2611015", note: "Penerimaan barang", by: "apt. Fajar Nugroho, S.Farm" },
  { id: "MV-0004", date: isoAt(8, 15, 20), productId: "P017", productName: "Betadine Antiseptik 30ml", type: "Masuk", qty: 12, ref: "PO-2611015", note: "Penerimaan barang", by: "apt. Fajar Nugroho, S.Farm" },
  { id: "MV-0003", date: isoAt(12, 17, 0), productId: "P021", productName: "Captopril 25mg", type: "Penyesuaian", qty: -5, ref: "Stok opname", note: "Selisih hitung", by: "Amel" },
  { id: "MV-0002", date: isoAt(15, 14, 10), productId: "P002", productName: "Amoxicillin 500mg", type: "Masuk", qty: 50, ref: "PO-2611012", note: "Penerimaan barang", by: "apt. Fajar Nugroho, S.Farm" },
  { id: "MV-0001", date: isoAt(15, 14, 10), productId: "P015", productName: "Omeprazole 20mg", type: "Masuk", qty: 30, ref: "PO-2611012", note: "Penerimaan barang", by: "apt. Fajar Nugroho, S.Farm" },
]
