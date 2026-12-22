import { motion, useScroll, useSpring } from 'framer-motion'
import { FileText, Pin, Printer, Video } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { CLASSES, getModuleById, MODULES } from '../../data'
import type { ClassData } from '../../types/course'
import { SpotlightCard } from '../ambient/SpotlightCard'
import { WorkflowStepCard } from './WorkflowStepCard'

interface WorkflowViewProps {
  activeClass: ClassData
  onSelectClass: (id: string) => void
  isPinned: (id: string) => boolean
  onTogglePin: (id: string) => void
  onOpenPdf: (classId: string, page: number, title: string) => void
  onOpenVideo: (classId: string, time: string, title: string) => void
}

export function WorkflowView({
  activeClass,
  onSelectClass,
  isPinned,
  onTogglePin,
  onOpenPdf,
  onOpenVideo,
}: WorkflowViewProps) {
  const spineContainerRef = useRef<HTMLDivElement | null>(null)
  const [activeStepIndex, setActiveStepIndex] = useState(0)

  const { scrollYProgress } = useScroll({
    target: spineContainerRef,
    offset: ['start 25%', 'end 75%'],
  })
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 28, mass: 0.4 })

  useEffect(() => {
    return smoothProgress.on('change', (v) => {
      const total = activeClass.workflowSteps.length
      if (total === 0) return
      const idx = Math.min(total - 1, Math.max(0, Math.floor(v * total)))
      setActiveStepIndex(idx)
    })
  }, [smoothProgress, activeClass.workflowSteps.length])

  const mod = getModuleById(activeClass.module)
  const pinned = isPinned(activeClass.id)

  return (
    <div className="mx-auto max-w-[1160px] px-4 py-6 sm:px-6">
      {/* Module Stage Pills */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {MODULES.map((m) => {
          const matchingClasses = CLASSES.filter((c) => c.module === m.id)
          const isCurrentMod = activeClass.module === m.id
          return (
            <button
              key={m.id}
              type="button"
              disabled={matchingClasses.length === 0}
              onClick={() => matchingClasses[0] && onSelectClass(matchingClasses[0].id)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                isCurrentMod
                  ? 'border-[var(--accent-workflow)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                  : matchingClasses.length > 0
                    ? 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]/40 text-[var(--text-muted)] opacity-50 cursor-not-allowed'
              }`}
            >
              <span className="font-mono-code mr-1.5 text-[10px] text-[var(--text-muted)]">
                M{m.number}
              </span>
              {m.title}
            </button>
          )
        })}
      </div>

      {/* Protocol Header Card */}
      <SpotlightCard className="mb-6 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-code rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-workflow)]">
                CLASS {String(activeClass.number).padStart(2, '0')}
              </span>
              {mod && (
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  {mod.title}
                </span>
              )}
            </div>
            <h1 className="font-display mt-2 text-3xl font-normal tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
              {activeClass.title}
            </h1>
            <p className="font-serif-prose mt-2.5 text-base leading-relaxed text-[var(--text-secondary)] sm:text-[17px]">
              {activeClass.summary}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {activeClass.tags.map((tag) => (
                <span
                  key={tag}
                  className="font-mono-code rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onTogglePin(activeClass.id)}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                pinned
                  ? 'border-[var(--accent-workflow)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              <Pin className="h-3.5 w-3.5" />
              {pinned ? 'Pinned' : 'Pin'}
            </button>
            {activeClass.pdf.filePath && (
              <button
                type="button"
                onClick={() => onOpenPdf(activeClass.id, 1, activeClass.title)}
                className="flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-workflow)]"
              >
                <FileText className="h-3.5 w-3.5 text-[var(--accent-workflow)]" />
                Open PDF
              </button>
            )}
            {activeClass.video.urlOrPath && (
              <button
                type="button"
                onClick={() => onOpenVideo(activeClass.id, '00:00', activeClass.title)}
                className="flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-workflow)]"
              >
                <Video className="h-3.5 w-3.5 text-[var(--accent-workflow)]" />
                Watch ({activeClass.video.duration})
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              title="Print or Save Protocol as PDF"
              className="no-print flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
          </div>
        </div>
      </SpotlightCard>

      {/* Sticky Micro-Progress Indicator */}
      <div className="sticky top-[62px] z-20 mb-6 flex items-center justify-between gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-4 py-2 backdrop-blur-md">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono-code text-[11px] font-semibold text-[var(--accent-workflow)]">
            STEP {activeStepIndex + 1}/{activeClass.workflowSteps.length}
          </span>
          <span className="truncate text-xs font-medium text-[var(--text-secondary)]">
            {activeClass.workflowSteps[activeStepIndex]?.title}
          </span>
        </div>
        <div className="h-1.5 w-28 sm:w-44 overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
          <motion.div
            className="h-full origin-left bg-[var(--accent-workflow)]"
            style={{ scaleX: smoothProgress }}
          />
        </div>
      </div>

      {/* Sequential Protocol Steps with Vertical Progress Spine */}
      <div ref={spineContainerRef} className="relative space-y-5 pb-12">
        {/* Background Rail */}
        <div
          aria-hidden="true"
          className="absolute left-[13px] top-6 bottom-6 w-[2px] bg-[var(--border-hairline)]"
        />
        {/* Illuminated Scroll-Linked Progress Spine */}
        <motion.div
          aria-hidden="true"
          className="absolute left-[13px] top-6 bottom-6 w-[2px] origin-top bg-[var(--accent-workflow)]"
          style={{ scaleY: smoothProgress }}
        />

        {activeClass.workflowSteps.map((step, idx) => (
          <WorkflowStepCard
            key={step.stepNumber}
            step={step}
            index={idx}
            isActive={idx <= activeStepIndex}
            onOpenPdf={(page, title) => onOpenPdf(activeClass.id, page, title)}
            onOpenVideo={(time, title) => onOpenVideo(activeClass.id, time, title)}
          />
        ))}
      </div>
    </div>
  )
}
