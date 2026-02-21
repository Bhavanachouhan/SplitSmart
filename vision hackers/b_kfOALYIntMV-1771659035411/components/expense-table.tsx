"use client"

import type { Expense, Member } from "@/lib/types"
import { deleteExpense } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner"
import { Receipt, Trash2 } from "lucide-react"

interface ExpenseTableProps {
  expenses: Expense[]
  members: Member[]
}

export function ExpenseTable({ expenses, members }: ExpenseTableProps) {
  const memberMap = new Map(members.map((m) => [m.id, m.name]))

  function handleDelete(expense: Expense) {
    deleteExpense(expense.id)
    toast.success(`Expense "${expense.description}" deleted`)
  }

  return (
    <Card className="border-border shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Receipt className="h-4 w-4 text-primary" />
          Expenses ({expenses.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {expenses.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border bg-muted/50 px-4 py-8 text-center text-sm text-muted-foreground">
            No expenses recorded yet. Add one above.
          </p>
        ) : (
          <div className="overflow-x-auto -mx-6">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="px-6 pb-3 font-medium text-muted-foreground">Description</th>
                  <th className="px-6 pb-3 font-medium text-muted-foreground text-right">Amount</th>
                  <th className="hidden px-6 pb-3 font-medium text-muted-foreground sm:table-cell">Paid by</th>
                  <th className="hidden px-6 pb-3 font-medium text-muted-foreground md:table-cell">Split between</th>
                  <th className="hidden px-6 pb-3 font-medium text-muted-foreground lg:table-cell">Date</th>
                  <th className="px-6 pb-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((expense) => (
                  <tr key={expense.id} className="border-b border-border last:border-0">
                    <td className="px-6 py-3">
                      <div>
                        <p className="font-medium text-foreground">{expense.description}</p>
                        <p className="text-xs text-muted-foreground sm:hidden">
                          Paid by {memberMap.get(expense.payerId) ?? "Unknown"}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-right font-semibold tabular-nums text-foreground">
                      {"₹"}{expense.amount.toFixed(2)}
                    </td>
                    <td className="hidden px-6 py-3 text-foreground sm:table-cell">
                      {memberMap.get(expense.payerId) ?? "Unknown"}
                    </td>
                    <td className="hidden px-6 py-3 md:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {expense.participants.map((pid) => (
                          <span
                            key={pid}
                            className="inline-block rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground"
                          >
                            {memberMap.get(pid) ?? "Unknown"}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="hidden px-6 py-3 text-muted-foreground text-xs lg:table-cell">
                      {new Date(expense.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                    </td>
                    <td className="px-6 py-3">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-destructive"
                        onClick={() => handleDelete(expense)}
                        aria-label={`Delete expense ${expense.description}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
