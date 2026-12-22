import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, ChevronDown, Clock, FileText, Sparkles, Video } from 'lucide-react'
import { useState } from 'react'
import type { WorkflowStep } from '../../types/course'
import { SpotlightCard } from '../ambient/SpotlightCard'

interface WorkflowStepCardProps {
  step: WorkflowStep
  index: number
  isActive: boolean
  onOpenPdf: (page: number, title: string) => void
  onOpenVideo: (time: string, title: string) => void
}

export function WorkflowStepCard({
  step,
  index,
  isActive,
  onOpenPdf,
  onOpenVideo,
}: WorkflowStepCardProps) {
  const [expanded, setExpanded] = useState(index === 0)
  const hasExtras = (step.pearls && step.pearls.length > 0) || (step.redFlags && step.redFlags.length > 0)

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.36, delay: Math.min(index * 0.05, 0.25), ease: [0.22, 1, 0.36, 1] }}
      className="relative pl-10 sm:pl-12"
    >
      {/* Spine Node */}
      <div
        className={`font-mono-code absolute left-0 top-5 flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold transition-all duration-300 ${
          isActive
            ? 'border-[var(--accent-workflow)] bg-[var(--accent-workflow)] text-slate-950 shadow-[0_0_0_4px_rgba(56,189,248,0.18)]'
            : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
        }`}
      >
        {step.stepNumber}
      </div>

      <SpotlightCard className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--accent-workflow)]">
              Step {String(step.stepNumber).padStart(2, '0')}
            </div>
            <h3 className="font-display mt-0.5 text-xl font-normal tracking-tight text-[var(--text-primary)] sm:text-2xl">
              {step.title}
            </h3>
          </div>

          {/* Direct PDF & Video Links */}
          <div className="flex flex-wrap items-center gap-1.5">
            {step.linkedPage && (
              <button
                type="button"
                onClick={() => onOpenPdf(step.linkedPage!, step.title)}
                className="font-mono-code inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent-workflow)] hover:text-[var(--text-primary)]"
              >
                <FileText className="h-3 w-3 text-[var(--accent-workflow)]" />
                p.{step.linkedPage}
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenVideo(step.linkedTimestamp, step.title)}
              className="font-mono-code inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent-workflow)] hover:text-[var(--text-primary)]"
            >
              <Video className="h-3 w-3 text-[var(--accent-workflow)]" />
              <Clock className="h-3 w-3 opacity-60" />
              {step.linkedTimestamp}
            </button>
          </div>
        </div>

        {/* Primary Clinical Action */}
        <p className="mt-3 text-base font-medium text-[var(--text-primary)] leading-relaxed">
          {step.action}
        </p>
        <p className="mt-1.5 text-[15px] text-[var(--text-secondary)] leading-relaxed">
          {step.detail}
        </p>

        {/* Expandable Pearls & Red Flags */}
        {hasExtras && (
          <div className="mt-4 border-t border-[var(--border-hairline)] pt-3">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] transition hover:text-[var(--text-primary)]"
            >
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  expanded ? 'rotate-180' : ''
                }`}
              />
              <span>
                {expanded ? 'Hide' : 'Show'} Clinical Pearls & Red Flags
              </span>
            </button>

            <AnimatePresence initial={false}>
              {expanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="mt-3 space-y-2.5">
                    {step.pearls?.map((pearl, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2.5 rounded-xl border border-[var(--pearl-border)] bg-[var(--pearl-bg)] px-3.5 py-2.5 text-sm text-[var(--pearl-text)]"
                      >
                        <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />
                        <span className="leading-relaxed">{pearl}</span>
                      </div>
                    ))}
                    {step.redFlags?.map((rf, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2.5 rounded-xl border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3.5 py-2.5 text-sm text-[var(--danger-text)]"
                      >
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span className="leading-relaxed font-medium">{rf}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </SpotlightCard>
    </motion.div>
  )
}
