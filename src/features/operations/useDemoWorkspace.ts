import { useState } from 'react'
import { calculateSale, commissionBalance, sampleServices, sampleStaff, type CommissionPayment, type Refund, type Sale, type Service, type Staff } from './domain'

function seedSales(): Sale[] {
  return [
    { serviceId: 'haircut', staffId: 'tobi', quantity: 2 },
    { serviceId: 'manicure', staffId: 'zainab', quantity: 1 },
  ].map((item, index) => {
    const input = {
    cart: [item], services: sampleServices, staff: sampleStaff,
    discount: 0, tip: 0,
    id: `DEMO-00${index + 1}`, date: new Date().toISOString(),
    }
    const quote = calculateSale({ ...input, payments: [] })
    return calculateSale({ ...input, payments: [{ method: 'Cash', amount: quote.total }] })
  })
}

export function useDemoWorkspace() {
  const [services, setServices] = useState<Service[]>(sampleServices)
  const [staff, setStaff] = useState<Staff[]>(sampleStaff)
  const [sales, setSales] = useState<Sale[]>(seedSales)
  const [refunds, setRefunds] = useState<Refund[]>([])
  const [commissionPayments, setCommissionPayments] = useState<CommissionPayment[]>([])
  const addService = (service: Omit<Service, 'id'>) => setServices(current => [...current, { ...service, id: crypto.randomUUID() }])
  const addStaff = (employee: Omit<Staff, 'id'>) => setStaff(current => [...current, { ...employee, id: crypto.randomUUID() }])
  const updateService = (id: string, service: Omit<Service, 'id'>) => setServices(current => current.map(s => s.id === id ? { ...service, id } : s))
  const updateStaff = (id: string, employee: Omit<Staff, 'id'>) => setStaff(current => current.map(s => s.id === id ? { ...employee, id } : s))
  const addSale = (sale: Omit<Sale, 'id' | 'date'>) => {
    setSales(current => [...current, { ...sale, id: `DEMO-${String(current.length + 1).padStart(3, '0')}`, date: new Date().toISOString() }])
  }
  const refundSale = (sale: Sale) => {
    if (refunds.some(r => r.saleId === sale.id)) throw new Error('This sale has already been refunded.')
    setRefunds(current => [...current, {
      saleId: sale.id, date: new Date().toISOString(), paid: sale.paid,
      net: sale.gross - sale.discount, tax: sale.tax, tip: sale.tip, balance: sale.balance,
      commission: sale.lines.reduce((n, l) => n + l.commission, 0),
    }])
  }
  const payCommission = (staffId: string, amount: number) => {
    if (!staff.some(s => s.id === staffId) || !Number.isSafeInteger(amount) || amount <= 0 ||
      amount > commissionBalance(staffId, sales, refunds, commissionPayments).balance) {
      throw new Error('Payment must be positive and within the outstanding commission.')
    }
    setCommissionPayments(current => [...current, { id: crypto.randomUUID(), staffId, amount, date: new Date().toISOString() }])
  }
  return { services, staff, sales, refunds, commissionPayments, addService, addStaff, updateService, updateStaff, addSale, refundSale, payCommission }
}

export type DemoWorkspace = ReturnType<typeof useDemoWorkspace>

export function summarizeSales(sales: Sale[], refunds: Refund[] = []) {
  const totals = sales.reduce((sum, sale) => ({
    gross: sum.gross + sale.gross,
    discount: sum.discount + sale.discount,
    tax: sum.tax + sale.tax,
    tips: sum.tips + sale.tip,
    total: sum.total + sale.total,
    paid: sum.paid + sale.paid,
    balance: sum.balance + sale.balance,
    commission: sum.commission + sale.lines.reduce((n, line) => n + line.commission, 0),
  }), { gross: 0, discount: 0, tax: 0, tips: 0, total: 0, paid: 0, balance: 0, commission: 0 })
  const ids = new Set(sales.map(s => s.id))
  const reversals = refunds.filter(r => ids.has(r.saleId)).reduce((sum, r) => ({
    paid: sum.paid + r.paid, net: sum.net + r.net, tax: sum.tax + r.tax,
    tips: sum.tips + r.tip, balance: sum.balance + r.balance, commission: sum.commission + r.commission,
  }), { paid: 0, net: 0, tax: 0, tips: 0, balance: 0, commission: 0 })
  return { ...totals, refunds: reversals.paid, netSales: totals.gross - totals.discount - reversals.net,
    tax: totals.tax - reversals.tax, tips: totals.tips - reversals.tips,
    paid: totals.paid - reversals.paid, balance: totals.balance - reversals.balance,
    commission: totals.commission - reversals.commission }
}
