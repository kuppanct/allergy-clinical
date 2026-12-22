import { AnimatePresence, motion } from 'framer-motion'
import { FileText, Layers, Video, X } from 'lucide-react'
import { CLASSES, MODULES } from '../../data'

interface CourseIndexModalProps {
  isOpen: boolean
  selectedClassId: string
  onClose: () => void
  onSelectClass: (classId: string) => void
}

export function CourseIndexModal({
  isOpen,
  selectedClassId,
  onClose,
  onSelectClass,
}: CourseIndexModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 py-6 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[86vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[var(--accent-active)]" />
                <h2 className="font-display text-xl font-normal text-[var(--text-primary)]">
                  Course Module Index
                </h2>
                <span className="font-mono-code rounded-md bg-[var(--bg-surface-muted)] px-2 py-0.5 text-[10px] text-[var(--text-muted)]">
                  {CLASSES.length} classes
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close module index"
                className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-5">
              {MODULES.map((mod) => {
                const modClasses = CLASSES.filter((c) => c.module === mod.id)
                if (modClasses.length === 0) return null
                return (
                  <section key={mod.id}>
                    <div className="mb-2.5 flex items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-1.5">
                      <h3 className="font-display text-lg font-normal text-[var(--text-primary)]">
                        <span className="font-mono-code mr-2 text-xs text-[var(--accent-active)]">
                          M{mod.number}
                        </span>
                        {mod.title}
                      </h3>
                      <span className="font-mono-code text-[11px] text-[var(--text-muted)]">
                        {modClasses.length} classes
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {modClasses.map((cls) => {
                        const active = cls.id === selectedClassId
                        return (
                          <button
                            key={cls.id}
                            type="button"
                            onClick={() => {
                              onSelectClass(cls.id)
                              onClose()
                            }}
                            className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition ${
                              active
                                ? 'border-[var(--accent-active)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                            }`}
                          >
                            <div className="min-w-0 flex-1 truncate">
                              <span className="font-mono-code mr-1.5 text-[10px] text-[var(--text-muted)]">
                                {String(cls.number).padStart(2, '0')}
                              </span>
                              <span className="font-medium">{cls.title}</span>
                            </div>

                            <div className="flex shrink-0 items-center gap-1">
                              {cls.pdf.filePath && (
                                <span
                                  title="PDF available"
                                  className="rounded bg-[var(--bg-surface-muted)] p-1 text-[var(--accent-workflow)]"
                                >
                                  <FileText className="h-3 w-3" />
                                </span>
                              )}
                              {cls.video.urlOrPath && (
                                <span
                                  title="Video available"
                                  className="rounded bg-[var(--bg-surface-muted)] p-1 text-[var(--accent-reference)]"
                                >
                                  <Video className="h-3 w-3" />
                                </span>
                              )}
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </section>
                )
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
