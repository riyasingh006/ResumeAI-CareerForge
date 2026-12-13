"use client"

import { useState, useRef, useEffect, useMemo, useCallback } from "react"
import { createPortal } from "react-dom"
import { Search, Check, Clock, ArrowUpDown, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface SearchableSelectProps {
  options: string[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
  recentlyUsed?: string[]
  onRecentlyUsedUpdate?: (value: string) => void
  allowCustom?: boolean
  emptyMessage?: string
}

function highlightMatch(text: string, query: string) {
  if (!query.trim()) return text
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const regex = new RegExp(`(${escaped})`, "gi")
  const parts = text.split(regex)
  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="bg-primary/15 text-foreground rounded-sm px-0.5 font-medium">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  )
}

function fuzzyMatch(text: string, query: string) {
  const q = query.toLowerCase()
  const t = text.toLowerCase()
  if (t.includes(q)) return true
  let qi = 0
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) qi++
  }
  return qi === q.length
}

export function SearchableSelect({
  options,
  value,
  onChange,
  placeholder = "Search...",
  recentlyUsed = [],
  onRecentlyUsedUpdate,
  allowCustom = true,
  emptyMessage = "No results found. Type to add custom value.",
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [activeIdx, setActiveIdx] = useState(-1)
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null)
  const [maxHeight, setMaxHeight] = useState(280)
  const triggerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const filtered = useMemo(() => {
    if (!search.trim()) return options
    return options.filter((opt) => fuzzyMatch(opt, search))
  }, [options, search])

  const showRecentlyUsed = !search.trim() && recentlyUsed.length > 0

  const displayItems = useMemo(() => {
    if (showRecentlyUsed) {
      const recent = recentlyUsed.filter((r) => options.includes(r))
      return recent.length > 0 ? recent : []
    }
    return filtered
  }, [showRecentlyUsed, recentlyUsed, filtered, options])

  const showCreateOption = allowCustom && search.trim() && !options.some((o) => o.toLowerCase() === search.trim().toLowerCase())

  const updatePosition = useCallback(() => {
    if (!triggerRef.current || !open) return
    const rect = triggerRef.current.getBoundingClientRect()
    const spaceBelow = Math.max(80, window.innerHeight - rect.bottom - 8)
    setMaxHeight(Math.min(320, spaceBelow))
    setPos({
      top: rect.bottom + 4,
      left: rect.left,
      width: rect.width,
    })
  }, [open])

  useEffect(() => {
    if (!open) {
      setPos(null)
      return
    }
    updatePosition()
    setTimeout(() => inputRef.current?.focus(), 50)
  }, [open, updatePosition])

  useEffect(() => {
    if (!open || !triggerRef.current) return
    const handleScroll = () => updatePosition()
    const handleResize = () => updatePosition()
    window.addEventListener("scroll", handleScroll, true)
    window.addEventListener("resize", handleResize)

    const observer = new ResizeObserver(() => updatePosition())
    observer.observe(triggerRef.current)

    return () => {
      window.removeEventListener("scroll", handleScroll, true)
      window.removeEventListener("resize", handleResize)
      observer.disconnect()
    }
  }, [open, updatePosition])

  useEffect(() => {
    if (!open) return
    const handleClickOutside = (e: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside, true)
    return () => document.removeEventListener("mousedown", handleClickOutside, true)
  }, [open])

  useEffect(() => {
    setActiveIdx(-1)
  }, [search])

  const scrollToIndex = (idx: number) => {
    const el = listRef.current?.children[idx] as HTMLElement
    el?.scrollIntoView({ block: "nearest" })
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const total = displayItems.length + (showCreateOption ? 1 : 0)
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault()
        setActiveIdx((prev) => {
          const next = Math.min(prev + 1, total - 1)
          scrollToIndex(next)
          return next
        })
        break
      case "ArrowUp":
        e.preventDefault()
        setActiveIdx((prev) => {
          const next = Math.max(prev - 1, -1)
          scrollToIndex(next)
          return next
        })
        break
      case "Enter":
        e.preventDefault()
        if (activeIdx >= 0 && activeIdx < displayItems.length) {
          selectValue(displayItems[activeIdx])
        } else if (showCreateOption) {
          selectValue(search.trim())
        }
        break
      case "Escape":
        e.preventDefault()
        setOpen(false)
        break
      case "Tab":
        setOpen(false)
        break
    }
  }

  const selectValue = useCallback(
    (val: string) => {
      onChange(val)
      onRecentlyUsedUpdate?.(val)
      setOpen(false)
      setSearch("")
    },
    [onChange, onRecentlyUsedUpdate]
  )

  return (
    <>
      <div ref={triggerRef} className="relative">
        <div
          onClick={() => {
            if (open) {
              setOpen(false)
              return
            }
            if (triggerRef.current) {
              const rect = triggerRef.current.getBoundingClientRect()
              const sb = Math.max(80, window.innerHeight - rect.bottom - 8)
              setMaxHeight(Math.min(320, sb))
              setPos({ top: rect.bottom + 4, left: rect.left, width: rect.width })
            }
            setActiveIdx(-1)
            setSearch("")
            setOpen(true)
          }}
          className={cn(
            "flex h-10 w-full items-center rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background",
            "cursor-pointer transition-colors select-none",
            open && "ring-2 ring-primary/20 border-primary",
            !value && "text-muted-foreground"
          )}
          role="combobox"
          aria-expanded={open}
          aria-haspopup="listbox"
        >
          <span className="flex-1 truncate text-left">{value || placeholder}</span>
          <ArrowUpDown className="ml-2 h-3.5 w-3.5 shrink-0 opacity-50" />
        </div>
      </div>

      {open && pos &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            style={{
              position: "fixed",
              top: pos.top,
              left: pos.left,
              width: pos.width,
              zIndex: 9999,
            }}
            className="rounded-lg border border-border bg-popover text-popover-foreground shadow-xl animate-in fade-in-0 zoom-in-95 duration-150"
          >
            <div className="flex items-center border-b border-border px-3">
              <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
              <input
                ref={inputRef}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                className="flex h-10 w-full bg-transparent py-2 text-sm outline-none placeholder:text-muted-foreground"
                aria-label={placeholder}
              />
              {search && (
                <button
                  onClick={() => {
                    setSearch("")
                    inputRef.current?.focus()
                  }}
                  className="p-0.5 rounded hover:bg-muted"
                >
                  <X className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              )}
            </div>

            <div ref={listRef} className="overflow-y-auto" style={{ maxHeight }}>
              {showRecentlyUsed && (
                  <div className="sticky top-0 bg-popover px-2 py-1.5 text-[11px] font-medium text-muted-foreground flex items-center gap-1.5 border-b border-border">
                  <Clock className="h-3 w-3" />
                  Recently Used
                </div>
              )}

              <div className="p-1">
                  {displayItems.map((item, idx) => (
                    <button
                      key={item}
                      onClick={() => selectValue(item)}
                      onMouseEnter={() => setActiveIdx(idx)}
                      className={cn(
                        "relative flex w-full cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none transition-colors",
                        "hover:bg-accent hover:text-accent-foreground",
                        activeIdx === idx ? "bg-accent text-accent-foreground" : "text-foreground"
                      )}
                      role="option"
                      aria-selected={activeIdx === idx}
                      type="button"
                    >
                      <span className="flex-1 truncate text-left">
                        {showRecentlyUsed
                          ? item
                          : highlightMatch(item, search)}
                      </span>
                      {item === value && (
                        <Check className="h-3.5 w-3.5 shrink-0 text-primary" />
                      )}
                    </button>
                  ))}

                {displayItems.length === 0 && !showCreateOption && (
                  <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                    {emptyMessage}
                  </div>
                )}

                {showCreateOption && (
                  <button
                    onClick={() => selectValue(search.trim())}
                    onMouseEnter={() => setActiveIdx(displayItems.length)}
                    className={cn(
                      "relative flex w-full cursor-default items-center gap-2 rounded-md px-2 py-2 text-sm outline-none transition-colors border-t border-border mt-1",
                      "hover:bg-accent hover:text-accent-foreground",
                      activeIdx === displayItems.length ? "bg-accent text-accent-foreground" : "text-foreground"
                    )}
                    role="option"
                    aria-selected={activeIdx === displayItems.length}
                    type="button"
                  >
                    <span className="text-primary font-medium">+</span>
                    <span>
                      Add "<strong>{search.trim()}</strong>"
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  )
}
