"use client"

import type { BalanceSummary as BalanceSummaryType } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Minus, Wallet } from "lucide-react"

interface BalanceSummaryProps {
  balances: BalanceSummaryType[]
}

export function BalanceSummary({ balances }: BalanceSummaryProps) {
  if (balances.length === 0) return null

  return (
    <Card className="border-border shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Wallet className="h-4 w-4 text-primary" />
          Balance Summary
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-3">
          {balances.map((b) => {
            const isPositive = b.netBalance > 0
            const isNegative = b.netBalance < 0
            const isSettled = b.netBalance === 0

            return (
              <div
                key={b.memberId}
                className="flex items-center gap-4 rounded-xl border border-border bg-card p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                  {b.memberName.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-foreground">{b.memberName}</p>
                  <div className="flex gap-4 text-xs text-muted-foreground">
                    <span>
                      Paid: <span className="font-medium text-foreground">{"₹"}{b.totalPaid.toFixed(2)}</span>
                    </span>
                    <span>
                      Share: <span className="font-medium text-foreground">{"₹"}{b.totalShare.toFixed(2)}</span>
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-0.5">
                  <span
                    className={`text-lg font-bold tabular-nums ${
                      isPositive
                        ? "text-success"
                        : isNegative
                        ? "text-destructive"
                        : "text-muted-foreground"
                    }`}
                  >
                    {isPositive ? "+" : ""}{"₹"}{Math.abs(b.netBalance).toFixed(2)}
                  </span>
                  <span
                    className={`flex items-center gap-1 text-xs font-medium ${
                      isPositive
                        ? "text-success"
                        : isNegative
                        ? "text-destructive"
                        : "text-muted-foreground"
                    }`}
                  >
                    {isPositive && <TrendingUp className="h-3 w-3" />}
                    {isNegative && <TrendingDown className="h-3 w-3" />}
                    {isSettled && <Minus className="h-3 w-3" />}
                    {isPositive ? "Gets Back" : isNegative ? "Owes" : "Settled"}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
