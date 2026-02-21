import type { Group, Member, Expense, BalanceSummary, Settlement } from "./types"

const STORAGE_KEY = "splitsmart_data"

interface StoreData {
  groups: Group[]
  members: Member[]
  expenses: Expense[]
}

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
}

function getData(): StoreData {
  if (typeof window === "undefined") {
    return { groups: [], members: [], expenses: [] }
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      return JSON.parse(raw) as StoreData
    }
  } catch {
    // ignore parse errors
  }
  return { groups: [], members: [], expenses: [] }
}

function saveData(data: StoreData): void {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

// --- Group operations ---

export function getGroups(): Group[] {
  return getData().groups.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
}

export function getGroup(id: string): Group | undefined {
  return getData().groups.find((g) => g.id === id)
}

export function createGroup(name: string): Group {
  const data = getData()
  const group: Group = {
    id: generateId(),
    name: name.trim(),
    createdAt: new Date().toISOString(),
  }
  data.groups.push(group)
  saveData(data)
  return group
}

export function deleteGroup(id: string): void {
  const data = getData()
  data.groups = data.groups.filter((g) => g.id !== id)
  data.members = data.members.filter((m) => m.groupId !== id)
  data.expenses = data.expenses.filter((e) => e.groupId !== id)
  saveData(data)
}

// --- Member operations ---

export function getMembers(groupId: string): Member[] {
  return getData().members.filter((m) => m.groupId === groupId)
}

export function addMember(groupId: string, name: string): Member {
  const data = getData()
  const member: Member = {
    id: generateId(),
    name: name.trim(),
    groupId,
  }
  data.members.push(member)
  saveData(data)
  return member
}

export function removeMember(memberId: string): void {
  const data = getData()
  data.members = data.members.filter((m) => m.id !== memberId)
  // Remove expenses where this member is the payer
  data.expenses = data.expenses.filter((e) => e.payerId !== memberId)
  // Remove member from participants in other expenses
  data.expenses = data.expenses.map((e) => ({
    ...e,
    participants: e.participants.filter((p) => p !== memberId),
  }))
  saveData(data)
}

// --- Expense operations ---

export function getExpenses(groupId: string): Expense[] {
  return getData()
    .expenses.filter((e) => e.groupId === groupId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export function addExpense(expense: Omit<Expense, "id" | "createdAt">): Expense {
  const data = getData()
  const newExpense: Expense = {
    ...expense,
    id: generateId(),
    createdAt: new Date().toISOString(),
  }
  data.expenses.push(newExpense)
  saveData(data)
  return newExpense
}

export function deleteExpense(expenseId: string): void {
  const data = getData()
  data.expenses = data.expenses.filter((e) => e.id !== expenseId)
  saveData(data)
}

// --- Calculation functions ---

export function calculateBalances(groupId: string): BalanceSummary[] {
  const members = getMembers(groupId)
  const expenses = getExpenses(groupId)

  return members.map((member) => {
    const totalPaid = expenses
      .filter((e) => e.payerId === member.id)
      .reduce((sum, e) => sum + e.amount, 0)

    const totalShare = expenses
      .filter((e) => e.participants.includes(member.id))
      .reduce((sum, e) => sum + e.amount / e.participants.length, 0)

    const netBalance = Math.round((totalPaid - totalShare) * 100) / 100

    return {
      memberId: member.id,
      memberName: member.name,
      totalPaid: Math.round(totalPaid * 100) / 100,
      totalShare: Math.round(totalShare * 100) / 100,
      netBalance,
    }
  })
}

export function calculateSettlements(groupId: string): Settlement[] {
  const balances = calculateBalances(groupId)
  const members = getMembers(groupId)

  // Separate debtors and creditors
  const debtors = balances
    .filter((b) => b.netBalance < 0)
    .map((b) => ({ id: b.memberId, amount: Math.abs(b.netBalance) }))
    .sort((a, b) => b.amount - a.amount)

  const creditors = balances
    .filter((b) => b.netBalance > 0)
    .map((b) => ({ id: b.memberId, amount: b.netBalance }))
    .sort((a, b) => b.amount - a.amount)

  const settlements: Settlement[] = []
  let i = 0
  let j = 0

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i]
    const creditor = creditors[j]
    const amount = Math.min(debtor.amount, creditor.amount)
    const rounded = Math.round(amount * 100) / 100

    if (rounded > 0) {
      const fromMember = members.find((m) => m.id === debtor.id)
      const toMember = members.find((m) => m.id === creditor.id)

      settlements.push({
        from: debtor.id,
        fromName: fromMember?.name ?? "Unknown",
        to: creditor.id,
        toName: toMember?.name ?? "Unknown",
        amount: rounded,
      })
    }

    debtor.amount -= amount
    creditor.amount -= amount

    if (debtor.amount < 0.01) i++
    if (creditor.amount < 0.01) j++
  }

  return settlements
}
