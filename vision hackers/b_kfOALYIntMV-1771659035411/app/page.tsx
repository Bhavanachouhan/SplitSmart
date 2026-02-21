"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { getGroups, createGroup, deleteGroup } from "@/lib/store"
import { useStoreSubscription } from "@/hooks/use-store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { toast } from "sonner"
import { Users, ArrowRight, Trash2, Plus, Receipt } from "lucide-react"

export default function HomePage() {
  const [groupName, setGroupName] = useState("")
  const router = useRouter()

  // Subscribe to store changes
  useStoreSubscription()
  const groups = getGroups()

  function handleCreateGroup(e: React.FormEvent) {
    e.preventDefault()
    const name = groupName.trim()
    if (!name) {
      toast.error("Please enter a group name")
      return
    }
    const group = createGroup(name)
    setGroupName("")
    toast.success(`Group "${group.name}" created`)
    router.push(`/group/${group.id}`)
  }

  function handleDeleteGroup(id: string, name: string) {
    deleteGroup(id)
    toast.success(`Group "${name}" deleted`)
  }

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
            <Receipt className="h-5 w-5 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground" style={{ fontFamily: "var(--font-heading)" }}>
            SplitSmart
          </h1>
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-4 py-8">
        {/* Hero section */}
        <section className="mb-10">
          <h2
            className="mb-2 text-3xl font-bold tracking-tight text-foreground text-balance"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Split expenses,{" "}
            <span className="text-primary">not friendships.</span>
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            Track shared expenses and instantly see who owes whom. Create a group to get started.
          </p>
        </section>

        {/* Create Group Form */}
        <Card className="mb-10 border-border shadow-sm">
          <CardContent className="pt-6">
            <form onSubmit={handleCreateGroup} className="flex gap-3">
              <Input
                placeholder="Enter group name..."
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="flex-1 bg-background"
                autoFocus
              />
              <Button type="submit" className="gap-2">
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Create Group</span>
                <span className="sm:hidden">Create</span>
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Groups List */}
        <section>
          <div className="mb-4 flex items-center gap-2">
            <Users className="h-5 w-5 text-muted-foreground" />
            <h3 className="text-lg font-semibold text-foreground">
              Your Groups
            </h3>
            {groups.length > 0 && (
              <span className="ml-auto rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                {groups.length}
              </span>
            )}
          </div>

          {groups.length === 0 ? (
            <Card className="border-dashed border-border">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
                  <Users className="h-7 w-7 text-muted-foreground" />
                </div>
                <p className="mb-1 font-medium text-foreground">No groups yet</p>
                <p className="text-sm text-muted-foreground">
                  Create your first group above to start splitting expenses.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="flex flex-col gap-3">
              {groups.map((group) => (
                <Card
                  key={group.id}
                  className="border-border shadow-sm transition-shadow hover:shadow-md cursor-pointer group"
                  onClick={() => router.push(`/group/${group.id}`)}
                >
                  <CardContent className="flex items-center gap-4 py-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-foreground truncate">{group.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Created {new Date(group.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDeleteGroup(group.id, group.name)
                        }}
                        aria-label={`Delete group ${group.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}