import { Filter, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { CLASSES, MODULES } from '../../data'
import { QuickRefCard } from './QuickRefCard'

interface QuickRefViewProps {
  isPinned: (id: string) => boolean
  onTogglePin: (id: string) => void
  onOpenPdf: (classId: string, page: number, title: string) => void
  onOpenVideo: (classId: string, time: string, title: string) => void
  onJumpToWorkflow: (classId: string) => void
}

export function QuickRefView({
  isPinned,
  onTogglePin,
  onOpenPdf,
  onOpenVideo,
  onJumpToWorkflow,
}: QuickRefViewProps) {
  const [selectedModule, setSelectedModule] = useState<string>('all')
  const [selectedTag, setSelectedTag] = useState<string>('all')
  const [keyword, setKeyword] = useState('')
  const [showAllTags, setShowAllTags] = useState(false)

  const allTags = useMemo(() => {
    const noisy = new Set(['among', 'chapter', 'its', 'pdf', 'understanding', 'role', 'status', 'current', 'practice', 'india', 'lecture'])
    const counts = new Map<string, number>()
    for (const c of CLASSES) {
      for (const t of c.tags) {
        if (noisy.has(t.toLowerCase())) continue
        counts.set(t, (counts.get(t) ?? 0) + 1)
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([tag]) => tag)
  }, [])

  const visibleTags = showAllTags ? allTags : allTags.slice(0, 14)

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase()
    return CLASSES.filter((c) => {
      if (selectedModule !== 'all' && c.module !== selectedModule) return false
      if (selectedTag !== 'all' && !c.tags.includes(selectedTag)) return false
      if (!q) return true
      const hay = [
        c.title,
        c.summary,
        ...c.tags,
        ...c.quickRef.keyPoints,
        ...c.quickRef.redFlags,
      ]
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })
  }, [selectedModule, selectedTag, keyword])

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
      {/* Filter Bar */}
      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] p-4 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-[var(--accent-reference)]" />
            <h1 className="text-base font-semibold text-[var(--text-primary)]">
              Rapid Reference Bento
            </h1>
            <span className="font-mono-code rounded-md bg-[var(--bg-surface-muted)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]">
              {filtered.length} / {CLASSES.length} classes
            </span>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Filter tables, doses, red flags…"
              className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-1.5 pl-8 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent-reference)]"
            />
          </div>
        </div>

        {/* Module & Tag Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedModule('all')}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
              selectedModule === 'all'
                ? 'border-[var(--accent-reference)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            All Modules
          </button>
          {MODULES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedModule(m.id)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                selectedModule === m.id
                  ? 'border-[var(--accent-reference)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {m.title}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedTag('all')}
            className={`font-mono-code rounded-md px-2 py-0.5 text-[11px] transition ${
              selectedTag === 'all'
                ? 'bg-[var(--accent-reference)] text-slate-950 font-semibold'
                : 'bg-[var(--bg-surface-muted)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            #all
          </button>
          {visibleTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(tag === selectedTag ? 'all' : tag)}
              className={`font-mono-code rounded-md px-2 py-0.5 text-[11px] transition ${
                selectedTag === tag
                  ? 'bg-[var(--accent-reference)] text-slate-950 font-semibold'
                  : 'bg-[var(--bg-surface-muted)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              #{tag}
            </button>
          ))}
          {allTags.length > 14 && (
            <button
              type="button"
              onClick={() => setShowAllTags((v) => !v)}
              className="font-mono-code rounded-md border border-[var(--border-hairline)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
            >
              {showAllTags ? 'Show fewer' : `+${allTags.length - 14} more`}
            </button>
          )}
        </div>
      </div>

      {/* Bento Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-16 text-center text-sm text-[var(--text-muted)]">
          No classes match the current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filtered.map((cls) => (
            <QuickRefCard
              key={cls.id}
              cls={cls}
              isPinned={isPinned(cls.id)}
              onTogglePin={onTogglePin}
              onOpenPdf={onOpenPdf}
              onOpenVideo={onOpenVideo}
              onJumpToWorkflow={onJumpToWorkflow}
            />
          ))}
        </div>
      )}
    </div>
  )
}
