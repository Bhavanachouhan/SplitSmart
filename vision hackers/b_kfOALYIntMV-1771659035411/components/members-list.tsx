"use client"

import { useState } from "react"
import { addMember, removeMember, getExpenses } from "@/lib/store"
import type { Member } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { UserPlus, X } from "lucide-react"

interface MembersListProps {
  groupId: string
  members: Member[]
}

export function MembersList({ groupId, members }: MembersListProps) {
  const [name, setName] = useState("")
  const [showInput, setShowInput] = useState(false)

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      toast.error("Please enter a member name")
      return
    }
    if (members.some((m) => m.name.toLowerCase() === trimmed.toLowerCase())) {
      toast.error("A member with this name already exists")
      return
    }
    addMember(groupId, trimmed)
    setName("")
    setShowInput(false)
    toast.success(`${trimmed} added to the group`)
  }

  function handleRemove(member: Member) {
    const expenses = getExpenses(groupId)
    const isInvolved = expenses.some(
      (e) => e.payerId === member.id || e.participants.includes(member.id)
    )
    if (isInvolved) {
      toast.error(`Cannot remove ${member.name} - they are involved in expenses`)
      return
    }
    removeMember(member.id)
    toast.success(`${member.name} removed`)
  }

  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Members ({members.length})
        </h3>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 gap-1.5 text-primary"
          onClick={() => setShowInput(!showInput)}
        >
          <UserPlus className="h-3.5 w-3.5" />
          Add
        </Button>
      </div>

      {showInput && (
        <form onSubmit={handleAdd} className="mb-3 flex gap-2">
          <Input
            placeholder="Member name..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 h-9 bg-background"
            autoFocus
          />
          <Button type="submit" size="sm" className="h-9">
            Add
          </Button>
        </form>
      )}

      {members.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-muted/50 px-4 py-6 text-center text-sm text-muted-foreground">
          No members yet. Add someone to get started.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {members.map((member) => (
            <div
              key={member.id}
              className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground shadow-sm"
            >
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                {member.name.charAt(0).toUpperCase()}
              </div>
              {member.name}
              <button
                onClick={() => handleRemove(member)}
                className="ml-0.5 rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                aria-label={`Remove ${member.name}`}
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
