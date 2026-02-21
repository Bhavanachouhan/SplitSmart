"use client"

import { useCallback, useSyncExternalStore } from "react"

const STORAGE_KEY = "splitsmart_data"

let listeners: (() => void)[] = []
let snapshot = getSnapshotValue()

function getSnapshotValue(): string {
  if (typeof window === "undefined") return ""
  return localStorage.getItem(STORAGE_KEY) ?? ""
}

function subscribe(listener: () => void): () => void {
  listeners.push(listener)
  return () => {
    listeners = listeners.filter((l) => l !== listener)
  }
}

function getSnapshot(): string {
  return snapshot
}

function getServerSnapshot(): string {
  return ""
}

export function notifyStoreChange(): void {
  snapshot = getSnapshotValue()
  listeners.forEach((l) => l())
}

// Patch localStorage.setItem to auto-notify
if (typeof window !== "undefined") {
  const originalSetItem = localStorage.setItem.bind(localStorage)
  localStorage.setItem = (key: string, value: string) => {
    originalSetItem(key, value)
    if (key === STORAGE_KEY) {
      notifyStoreChange()
    }
  }
}

export function useStoreSubscription(): string {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

export function useForceStoreUpdate() {
  useStoreSubscription()
  return useCallback(() => notifyStoreChange(), [])
}
