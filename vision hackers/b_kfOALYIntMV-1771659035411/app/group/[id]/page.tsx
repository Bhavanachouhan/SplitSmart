"use client"

import { use, useState } from "react"
import { useRouter } from "next/navigation"
import {
  getGroup,
  getMembers,
  getExpenses,
  calculateBalances,
  calculateSettlements,
} from "@/lib/store"
import { useStoreSubscription } from "@/hooks/use-store"
import { MembersList } from "@/components/members-list"
import { ExpenseTable } from "@/components/expense-table"
import { BalanceSummary } from "@/components/balance-summary"
import { Settlements } from "@/components/settlements"
import { AddExpenseModal } from "@/components/add-expense-modal"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Plus, Receipt } from "lucide-react"

export default function GroupPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const router = useRouter()
  const [showExpenseModal, setShowExpenseModal] = useState(false)

  // Subscribe to store changes for reactivity
  useStoreSubscription()

  const group = getGroup(id)
  const members = getMembers(id)
  const expenses = getExpenses(id)
  const balances = calculateBalances(id)
  const settlements = calculateSettlements(id)

  if (!group) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <p className="mb-4 text-lg font-medium text-foreground">Group not found</p>
          <Button onClick={() => router.push("/")} variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </div>
      </main>
    )
  }

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0)

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-4">
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 shrink-0"
            onClick={() => router.push("/")}
            aria-label="Back to home"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="min-w-0 flex-1">
            <h1
              className="truncate text-lg font-bold text-foreground"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              {group.name}
            </h1>
            <p className="text-xs text-muted-foreground">
              {members.length} member{members.length !== 1 ? "s" : ""} &middot;{" "}
              {expenses.length} expense{expenses.length !== 1 ? "s" : ""}
            </p>
          </div>
          <Button
            onClick={() => setShowExpenseModal(true)}
            disabled={members.length < 2}
            className="gap-2"
            size="sm"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add Expense</span>
            <span className="sm:hidden">Expense</span>
          </Button>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-6">
        {/* Stats */}
        {expenses.length > 0 && (
          <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
              <p className="text-xs font-medium text-muted-foreground">Total Expenses</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
                {"₹"}{totalExpenses.toFixed(2)}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
              <p className="text-xs font-medium text-muted-foreground">Transactions</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
                {expenses.length}
              </p>
            </div>
            <div className="hidden rounded-xl border border-border bg-card p-4 shadow-sm sm:block">
              <p className="text-xs font-medium text-muted-foreground">Per Person (avg)</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
                {"₹"}{members.length > 0 ? (totalExpenses / members.length).toFixed(2) : "0.00"}
              </p>
            </div>
          </div>
        )}

        {/* Members */}
        <div className="mb-6">
          <MembersList groupId={id} members={members} />
        </div>

        {members.length < 2 && members.length > 0 && (
          <div className="mb-6 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm text-primary">
            <div className="flex items-center gap-2">
              <Receipt className="h-4 w-4" />
              Add at least 2 members to start tracking expenses.
            </div>
          </div>
        )}

        {/* Sections */}
        <div className="flex flex-col gap-6">
          {/* Expense Table */}
          <ExpenseTable expenses={expenses} members={members} />

          {/* Balance Summary */}
          <BalanceSummary balances={balances} />

          {/* Settlements */}
          <Settlements settlements={settlements} />
        </div>
      </div>

      {/* Add Expense Modal */}
      <AddExpenseModal
        open={showExpenseModal}
        onOpenChange={setShowExpenseModal}
        groupId={id}
        members={members}
      />
    </main>
  )
}
