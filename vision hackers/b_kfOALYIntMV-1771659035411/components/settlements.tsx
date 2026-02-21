"use client"

import type { Settlement } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowRight, Handshake } from "lucide-react"

interface SettlementsProps {
  settlements: Settlement[]
}

export function Settlements({ settlements }: SettlementsProps) {
  if (settlements.length === 0) return null

  return (
    <Card className="border-border shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Handshake className="h-4 w-4 text-primary" />
          Settlement Suggestions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-2">
          {settlements.map((s, i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-xl bg-primary/5 border border-primary/10 px-4 py-3"
            >
              <span className="font-semibold text-destructive">{s.fromName}</span>
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <span className="text-xs">pays</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
              <span className="font-semibold text-success">{s.toName}</span>
              <span className="ml-auto text-lg font-bold tabular-nums text-foreground">
                {"₹"}{s.amount.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
