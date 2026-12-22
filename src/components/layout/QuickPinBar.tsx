import { Pin, X } from 'lucide-react'
import { CLASSES } from '../../data'

interface QuickPinBarProps {
  pinnedIds: string[]
  selectedClassId: string
  onSelectPinned: (classId: string) => void
  onUnpin: (classId: string) => void
}

export function QuickPinBar({
  pinnedIds,
  selectedClassId,
  onSelectPinned,
  onUnpin,
}: QuickPinBarProps) {
  const pinnedClasses = CLASSES.filter((c) => pinnedIds.includes(c.id))
  if (pinnedClasses.length === 0) return null

  return (
    <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/70 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center gap-2 overflow-x-auto px-4 py-1.5 sm:px-6">
        <span className="font-mono-code flex shrink-0 items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
          <Pin className="h-3 w-3" />
          Quick Bar
        </span>
        <div className="flex items-center gap-1.5">
          {pinnedClasses.map((cls) => {
            const active = cls.id === selectedClassId
            return (
              <div
                key={cls.id}
                className={`flex shrink-0 items-center gap-1 rounded-lg border pl-2.5 pr-1 py-0.5 text-xs transition ${
                  active
                    ? 'border-[var(--accent-active)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectPinned(cls.id)}
                  className="font-medium truncate max-w-[200px]"
                >
                  <span className="font-mono-code mr-1 text-[10px] text-[var(--text-muted)]">
                    {String(cls.number).padStart(2, '0')}
                  </span>
                  {cls.title.split(':')[0]}
                </button>
                <button
                  type="button"
                  onClick={() => onUnpin(cls.id)}
                  aria-label={`Unpin ${cls.title}`}
                  className="rounded p-0.5 text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
