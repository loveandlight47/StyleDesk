export type Customer = { id: string; name: string; phone: string; email: string }
export type Product = { id: string; name: string; cost: number; price: number; stock: number; minimum: number; commissionBps: number }
export type Movement = { id: string; productId: string; quantity: number; reason: string; date: string }
export type Expense = { id: string; category: string; description: string; amount: number; date: string; method: string; branchId: string }
export type Appointment = { id: string; customerId: string; serviceId: string; staffId: string; date: string; time: string; duration: number; status: string }
export type Branch = { id: string; name: string; address: string }

export function appointmentOverlaps(existing: Appointment[], candidate: Appointment): boolean {
  const minutes = (time: string) => {
    const [hours, mins] = time.split(':').map(Number)
    return hours * 60 + mins
  }
  const start = minutes(candidate.time)
  return existing.some(a => a.staffId === candidate.staffId && a.date === candidate.date && a.status !== 'Cancelled' &&
    start < minutes(a.time) + a.duration && minutes(a.time) < start + candidate.duration)
}

export function localDate(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}
