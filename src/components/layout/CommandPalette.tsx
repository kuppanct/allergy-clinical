import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, FileText, GitBranch, ListOrdered, Search, Sparkles } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useSearch, type SearchHit } from '../../hooks/useSearch'

interface CommandPaletteProps {
  isOpen: boolean
  onClose: () => void
  onSelectHit: (hit: SearchHit) => void
}

const KIND_META: Record<SearchHit['kind'], { label: string; icon: typeof FileText }> = {
  class: { label: 'Class', icon: FileText },
  step: { label: 'Workflow', icon: ListOrdered },
  redflag: { label: 'Red Flag', icon: AlertTriangle },
  keypoint: { label: 'Pearl', icon: Sparkles },
  node: { label: 'Guideline', icon: GitBranch },
}

export function CommandPalette({ isOpen, onClose, onSelectHit }: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const hits = useSearch(query)

  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setActiveIndex(0)
      setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [isOpen])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => Math.min(i + 1, Math.max(0, hits.length - 1)))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && hits[activeIndex]) {
      e.preventDefault()
      onSelectHit(hits[activeIndex])
      onClose()
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-[var(--border-hairline)] px-4 py-3">
              <Search className="h-4 w-4 text-[var(--text-muted)]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search protocols, epinephrine dosing, GINA steps, red flags, tags…"
                className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
              />
              <kbd className="font-mono-code rounded border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
                ESC
              </kbd>
            </div>

            <div className="max-h-[56vh] overflow-y-auto p-2">
              {hits.length === 0 ? (
                <div className="py-10 text-center text-sm text-[var(--text-muted)]">
                  No matching clinical protocols or criteria found.
                </div>
              ) : (
                hits.map((hit, idx) => {
                  const meta = KIND_META[hit.kind]
                  const Icon = meta.icon
                  const isActive = idx === activeIndex
                  return (
                    <button
                      key={hit.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        onSelectHit(hit)
                        onClose()
                      }}
                      className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                        isActive
                          ? 'bg-[var(--bg-surface-muted)]'
                          : 'hover:bg-[var(--bg-surface-muted)]/60'
                      }`}
                    >
                      <div
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${
                          hit.kind === 'redflag'
                            ? 'border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-text)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--accent-active)]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                            {hit.title}
                          </span>
                          <span className="font-mono-code shrink-0 rounded bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)] border border-[var(--border-hairline)]">
                            {meta.label}
                          </span>
                        </div>
                        <p className="mt-0.5 line-clamp-1 text-xs text-[var(--text-secondary)]">
                          {hit.snippet}
                        </p>
                      </div>
                      <span className="font-mono-code shrink-0 text-[10px] text-[var(--text-muted)]">
                        #{String(hit.classNumber).padStart(2, '0')}
                      </span>
                    </button>
                  )
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
