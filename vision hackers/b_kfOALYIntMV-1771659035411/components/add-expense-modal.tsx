"use client"

import { useState } from "react"
import { addExpense } from "@/lib/store"
import type { Member } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"

interface AddExpenseModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  groupId: string
  members: Member[]
}

export function AddExpenseModal({
  open,
  onOpenChange,
  groupId,
  members,
}: AddExpenseModalProps) {
  const [description, setDescription] = useState("")
  const [amount, setAmount] = useState("")
  const [payerId, setPayerId] = useState("")
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([])

  function resetForm() {
    setDescription("")
    setAmount("")
    setPayerId("")
    setSelectedParticipants([])
  }

  function handleSelectAll() {
    if (selectedParticipants.length === members.length) {
      setSelectedParticipants([])
    } else {
      setSelectedParticipants(members.map((m) => m.id))
    }
  }

  function toggleParticipant(memberId: string) {
    setSelectedParticipants((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    )
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const trimmedDesc = description.trim()
    if (!trimmedDesc) {
      toast.error("Please enter a description")
      return
    }

    const numAmount = parseFloat(amount)
    if (isNaN(numAmount) || numAmount <= 0) {
      toast.error("Please enter a valid amount greater than 0")
      return
    }

    if (!payerId) {
      toast.error("Please select who paid")
      return
    }

    if (selectedParticipants.length === 0) {
      toast.error("Please select at least one participant")
      return
    }

    addExpense({
      description: trimmedDesc,
      amount: Math.round(numAmount * 100) / 100,
      payerId,
      participants: selectedParticipants,
      groupId,
    })

    toast.success(`Expense "${trimmedDesc}" added`)
    resetForm()
    onOpenChange(false)
  }

  const splitAmount =
    selectedParticipants.length > 0 && parseFloat(amount) > 0
      ? (parseFloat(amount) / selectedParticipants.length).toFixed(2)
      : null

  return (
    <Dialog
      open={open}
      onOpenChange={(newOpen) => {
        if (!newOpen) resetForm()
        onOpenChange(newOpen)
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Expense</DialogTitle>
          <DialogDescription>
            Record a shared expense for the group.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Description */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="expense-desc">Description</Label>
            <Input
              id="expense-desc"
              placeholder="e.g., Dinner at restaurant"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-background"
              autoFocus
            />
          </div>

          {/* Amount */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="expense-amount">Amount</Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                {"₹"}
              </span>
              <Input
                id="expense-amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="bg-background pl-7 tabular-nums"
              />
            </div>
          </div>

          {/* Payer */}
          <div className="flex flex-col gap-2">
            <Label>Paid by</Label>
            <Select value={payerId} onValueChange={setPayerId}>
              <SelectTrigger className="w-full bg-background">
                <SelectValue placeholder="Select who paid" />
              </SelectTrigger>
              <SelectContent>
                {members.map((member) => (
                  <SelectItem key={member.id} value={member.id}>
                    {member.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Participants */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label>Split between</Label>
              <button
                type="button"
                onClick={handleSelectAll}
                className="text-xs font-medium text-primary hover:underline"
              >
                {selectedParticipants.length === members.length
                  ? "Deselect all"
                  : "Select all"}
              </button>
            </div>
            <div className="rounded-xl border border-border bg-background p-3">
              <div className="flex flex-col gap-2">
                {members.map((member) => (
                  <label
                    key={member.id}
                    className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-muted"
                  >
                    <Checkbox
                      checked={selectedParticipants.includes(member.id)}
                      onCheckedChange={() => toggleParticipant(member.id)}
                    />
                    <span className="flex-1 text-sm font-medium text-foreground">
                      {member.name}
                    </span>
                    {splitAmount && selectedParticipants.includes(member.id) && (
                      <span className="text-xs tabular-nums text-muted-foreground">
                        {"₹"}{splitAmount}
                      </span>
                    )}
                  </label>
                ))}
              </div>
            </div>
            {splitAmount && (
              <p className="text-xs text-muted-foreground">
                Each person pays{" "}
                <span className="font-semibold text-foreground">{"₹"}{splitAmount}</span>{" "}
                ({selectedParticipants.length} {selectedParticipants.length === 1 ? "person" : "people"})
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                resetForm()
                onOpenChange(false)
              }}
            >
              Cancel
            </Button>
            <Button type="submit">Save Expense</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
