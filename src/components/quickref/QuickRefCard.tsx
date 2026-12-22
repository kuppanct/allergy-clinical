import { AlertTriangle, CheckSquare, FileText, Pin, Square, Video } from 'lucide-react'
import { useState } from 'react'
import { getModuleById } from '../../data'
import type { ClassData } from '../../types/course'
import { SpotlightCard } from '../ambient/SpotlightCard'

interface QuickRefCardProps {
  cls: ClassData
  isPinned: boolean
  onTogglePin: (id: string) => void
  onOpenPdf: (classId: string, page: number, title: string) => void
  onOpenVideo: (classId: string, time: string, title: string) => void
  onJumpToWorkflow: (classId: string) => void
}

export function QuickRefCard({
  cls,
  isPinned,
  onTogglePin,
  onOpenPdf,
  onOpenVideo,
  onJumpToWorkflow,
}: QuickRefCardProps) {
  const [checkedCriteria, setCheckedCriteria] = useState<Record<number, boolean>>({})
  const mod = getModuleById(cls.module)

  const toggleCheck = (idx: number) => {
    setCheckedCriteria((prev) => ({ ...prev, [idx]: !prev[idx] }))
  }

  return (
    <SpotlightCard className="flex flex-col p-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono-code rounded bg-[var(--bg-surface-muted)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent-reference)]">
              #{String(cls.number).padStart(2, '0')}
            </span>
            {mod && (
              <span className="truncate text-[11px] font-medium text-[var(--text-muted)]">
                {mod.title}
              </span>
            )}
          </div>
          <h2 className="font-display mt-1.5 text-2xl leading-tight font-normal tracking-tight text-[var(--text-primary)] sm:text-[26px]">
            {cls.title}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => onTogglePin(cls.id)}
          aria-label={isPinned ? 'Unpin from Quick Bar' : 'Pin to Quick Bar'}
          className={`flex shrink-0 items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
            isPinned
              ? 'border-[var(--accent-reference)] bg-[var(--bg-surface-muted)] text-[var(--accent-reference)]'
              : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Pin className="h-3.5 w-3.5" />
          <span>{isPinned ? 'Pinned' : 'Pin'}</span>
        </button>
      </div>

      {/* Diagnostic Criteria Checklist */}
      {cls.quickRef.diagnosticCriteria && cls.quickRef.diagnosticCriteria.length > 0 && (
        <div className="mt-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]/60 p-3.5">
          <div className="font-mono-code mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-reference)]">
            Diagnostic Criteria Checklist
          </div>
          <div className="space-y-2">
            {cls.quickRef.diagnosticCriteria.map((item, idx) => {
              const checked = !!checkedCriteria[idx]
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleCheck(idx)}
                  className="flex w-full items-start gap-2.5 text-left text-sm leading-relaxed text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  {checked ? (
                    <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-reference)]" />
                  ) : (
                    <Square className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                  )}
                  <span className={checked ? 'line-through opacity-70' : ''}>{item}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Key Clinical Points */}
      <div className="mt-4">
        <div className="font-mono-code mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Rapid Revision Points
        </div>
        <ul className="space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          {cls.quickRef.keyPoints.map((pt, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-reference)]" />
              <span>{pt}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Comparison / Dosing Tables */}
      {cls.quickRef.tables.map((table, tIdx) => (
        <div key={tIdx} className="mt-4 overflow-hidden rounded-xl border border-[var(--border-hairline)]">
          <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)]">
            {table.title}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                  {table.headers.map((h) => (
                    <th
                      key={h}
                      className="font-mono-code px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className="border-b border-[var(--border-hairline)] last:border-b-0 hover:bg-[var(--bg-surface-muted)]/40"
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-3 py-2.5 ${
                          cIdx === 0
                            ? 'font-medium text-[var(--text-primary)]'
                            : 'font-mono-code text-xs text-[var(--text-secondary)]'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}

      {/* Red Flags */}
      {cls.quickRef.redFlags.length > 0 && (
        <div className="mt-4 space-y-2">
          {cls.quickRef.redFlags.map((rf, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2.5 rounded-xl border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3.5 py-2.5 text-sm text-[var(--danger-text)]"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="leading-relaxed">{rf}</span>
            </div>
          ))}
        </div>
      )}

      {/* Footer Actions */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
        <div className="flex items-center gap-1.5">
          {cls.pdf.filePath && (
            <button
              type="button"
              onClick={() => onOpenPdf(cls.id, cls.pdf.keyPages[0]?.page ?? 1, cls.title)}
              className="font-mono-code inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent-reference)] hover:text-[var(--text-primary)]"
            >
              <FileText className="h-3 w-3 text-[var(--accent-reference)]" />
              PDF
            </button>
          )}
          {cls.video.urlOrPath && (
            <button
              type="button"
              onClick={() => onOpenVideo(cls.id, '00:00', cls.title)}
              className="font-mono-code inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent-reference)] hover:text-[var(--text-primary)]"
            >
              <Video className="h-3 w-3 text-[var(--accent-reference)]" />
              {cls.video.duration}
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onJumpToWorkflow(cls.id)}
          className="text-xs font-medium text-[var(--accent-reference)] hover:underline"
        >
          Open Protocol →
        </button>
      </div>
    </SpotlightCard>
  )
}
