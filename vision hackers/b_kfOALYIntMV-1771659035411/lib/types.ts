export interface Group {
  id: string
  name: string
  createdAt: string
}

export interface Member {
  id: string
  name: string
  groupId: string
}

export interface Expense {
  id: string
  description: string
  amount: number
  payerId: string
  participants: string[]
  createdAt: string
  groupId: string
}

export interface BalanceSummary {
  memberId: string
  memberName: string
  totalPaid: number
  totalShare: number
  netBalance: number
}

export interface Settlement {
  from: string
  fromName: string
  to: string
  toName: string
  amount: number
}
