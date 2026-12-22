import { AnimatePresence, motion } from 'framer-motion'
import { BookOpen, Clock, FileText, Video, X } from 'lucide-react'
import type { GuidelineFlowNode } from '../../types/course'

interface NodeInspectorProps {
  node: GuidelineFlowNode | null
  onClose: () => void
  onOpenPdf: (page: number, title: string) => void
  onOpenVideo: (time: string, title: string) => void
}

export function NodeInspector({ node, onClose, onOpenPdf, onOpenVideo }: NodeInspectorProps) {
  return (
    <AnimatePresence>
      {node && (
        <motion.div
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 18 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="absolute right-4 top-4 bottom-4 z-20 flex w-[min(380px,calc(100%-2rem))] flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] shadow-2xl backdrop-blur-xl"
        >
          <div className="flex items-start justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-3">
            <div>
              <div className="font-mono-code text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-guidelines)]">
                Guideline Node · {node.data.kind}
              </div>
              <h3 className="mt-0.5 text-base font-bold text-[var(--text-primary)]">
                {node.data.label}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close node inspector"
              className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4 text-sm">
            <div>
              <div className="font-mono-code mb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Clinical Rationale
              </div>
              <p className="leading-relaxed text-[var(--text-secondary)]">
                {node.data.rationale}
              </p>
            </div>

            {node.data.criteria && node.data.criteria.length > 0 && (
              <div>
                <div className="font-mono-code mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Action / Criteria Checklist
                </div>
                <ul className="space-y-1.5">
                  {node.data.criteria.map((c, i) => (
                    <li
                      key={i}
                      className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[var(--text-primary)]"
                    >
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]/70 p-3">
              <div className="font-mono-code mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-guidelines)]">
                <BookOpen className="h-3 w-3" />
                Source PDF Excerpt (p.{node.data.linkedPage})
              </div>
              <p className="leading-relaxed text-[var(--text-secondary)] italic">
                “{node.data.pdfSnippet}”
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3">
            <button
              type="button"
              onClick={() => onOpenPdf(node.data.linkedPage, node.data.label)}
              className="font-mono-code flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] px-3 py-2 text-[11px] font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-guidelines)]"
            >
              <FileText className="h-3.5 w-3.5 text-[var(--accent-guidelines)]" />
              PDF p.{node.data.linkedPage}
            </button>
            <button
              type="button"
              onClick={() => onOpenVideo(node.data.linkedTimestamp, node.data.label)}
              className="font-mono-code flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] px-3 py-2 text-[11px] font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-guidelines)]"
            >
              <Video className="h-3.5 w-3.5 text-[var(--accent-guidelines)]" />
              <Clock className="h-3 w-3 opacity-60" />
              {node.data.linkedTimestamp}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
