import { useState } from 'react'
import { localDate, type Appointment, type Branch, type Customer, type Expense, type Movement, type Product } from './model'

export function useManagement() {
  const [customers, setCustomers] = useState<Customer[]>([{ id: 'c1', name: 'Ada James', phone: '', email: '' }])
  const [products, setProducts] = useState<Product[]>([{ id: 'p1', name: 'Conditioner', cost: 250000, price: 400000, stock: 8, minimum: 3, commissionBps: 0 }])
  const [movements, setMovements] = useState<Movement[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [branches, setBranches] = useState<Branch[]>([{ id: 'b1', name: 'Main branch', address: 'Lagos' }])
  const id = () => crypto.randomUUID()
  return {
    customers, products, movements, expenses, appointments, branches,
    addCustomer: (item: Omit<Customer, 'id'>) => setCustomers(old => [...old, { ...item, id: id() }]),
    addProduct: (item: Omit<Product, 'id'>) => setProducts(old => [...old, { ...item, id: id() }]),
    moveStock: (productId: string, quantity: number, reason: string) => {
      const product = products.find(p => p.id === productId)
      if (!product || !Number.isSafeInteger(quantity) || quantity === 0 || product.stock + quantity < 0) throw new Error('Stock movement would be invalid.')
      setProducts(old => old.map(p => p.id === productId ? { ...p, stock: p.stock + quantity } : p))
      setMovements(old => [...old, { id: id(), productId, quantity, reason, date: localDate() }])
    },
    addExpense: (item: Omit<Expense, 'id'>) => setExpenses(old => [...old, { ...item, id: id() }]),
    addAppointment: (item: Omit<Appointment, 'id'>) => setAppointments(old => [...old, { ...item, id: id() }]),
    setAppointmentStatus: (id: string, status: string) => setAppointments(old => old.map(a => a.id === id ? { ...a, status } : a)),
    addBranch: (item: Omit<Branch, 'id'>) => setBranches(old => [...old, { ...item, id: id() }]),
  }
}

export type Management = ReturnType<typeof useManagement>
