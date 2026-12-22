import { AnimatePresence, motion } from 'framer-motion'
import { Clock, ExternalLink, FileText, GripVertical, Maximize2, Minimize2, Video, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { getClassById } from '../../data'
import type { MediaDrawerState } from '../../types/course'

interface MediaDrawerProps {
  state: MediaDrawerState
  onClose: () => void
  onSwitchTab: (tab: 'pdf' | 'video') => void
  onJumpPage: (page: number) => void
  onJumpTime: (time: string) => void
}

function parseTimestampToSeconds(ts: string): number {
  const parts = ts.split(':').map((n) => Number.parseInt(n, 10))
  if (parts.some(Number.isNaN)) return 0
  if (parts.length === 2) return parts[0] * 60 + parts[1]
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2]
  return 0
}

export function MediaDrawer({
  state,
  onClose,
  onSwitchTab,
  onJumpPage,
  onJumpTime,
}: MediaDrawerProps) {
  const [width, setWidth] = useState(520)
  const [isExpanded, setIsExpanded] = useState(false)
  const [videoError, setVideoError] = useState(false)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const draggingRef = useRef(false)

  const cls = getClassById(state.classId)

  useEffect(() => {
    setVideoError(false)
  }, [state.classId, state.videoTime])

  useEffect(() => {
    if (!state.isOpen || state.activeTab !== 'video' || !videoRef.current) return
    const sec = parseTimestampToSeconds(state.videoTime)
    const el = videoRef.current
    const seek = () => {
      try {
        el.currentTime = sec
      } catch {
        // ignore if metadata not ready yet
      }
    }
    if (el.readyState >= 1) {
      seek()
    } else {
      el.addEventListener('loadedmetadata', seek, { once: true })
    }
  }, [state.isOpen, state.activeTab, state.videoTime, state.classId])

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!draggingRef.current) return
      const next = Math.min(Math.max(window.innerWidth - e.clientX, 360), window.innerWidth - 120)
      setWidth(next)
    }
    const onMouseUp = () => {
      draggingRef.current = false
    }
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
    }
  }, [])

  if (!cls) return null

  const drawerWidth = isExpanded ? 'min(92vw, 960px)' : `${width}px`
  const baseUrl = import.meta.env.BASE_URL || '/'
  const videoBase = (import.meta.env.VITE_VIDEO_BASE_URL as string | undefined)?.trim()
  const resolveAssetUrl = (p: string) =>
    p.startsWith('http') ? p : `${baseUrl}${p.replace(/^\//, '')}`
  const resolveVideoUrl = (p: string) => {
    if (!p || p.startsWith('http')) return p
    if (videoBase) {
      const cleanBase = videoBase.replace(/\/+$/, '')
      const rel = p.replace(/^\/?videos\//, '').replace(/^\//, '')
      return `${cleanBase}/${rel}`
    }
    return resolveAssetUrl(p)
  }
  const pdfSrc = `${encodeURI(resolveAssetUrl(cls.pdf.filePath))}#page=${state.pdfPage}`
  const videoSrc = encodeURI(resolveVideoUrl(cls.video.urlOrPath))

  return (
    <AnimatePresence>
      {state.isOpen && (
        <motion.aside
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          style={{ width: drawerWidth }}
          className="fixed right-0 top-0 bottom-0 z-50 flex max-w-full flex-col border-l border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
        >
          {/* Resize Handle */}
          <div
            onMouseDown={() => {
              draggingRef.current = true
            }}
            title="Drag to resize drawer"
            className="absolute left-0 top-0 bottom-0 hidden w-2 cursor-ew-resize items-center justify-center hover:bg-[var(--accent-active)]/20 md:flex"
          >
            <GripVertical className="h-4 w-4 text-[var(--text-muted)]" />
          </div>

          {/* Drawer Header */}
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-2.5">
            <div className="min-w-0">
              <div className="font-mono-code text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Source Media · Class {String(cls.number).padStart(2, '0')}
              </div>
              <div className="truncate text-sm font-semibold text-[var(--text-primary)]">
                {state.title || cls.title}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsExpanded((v) => !v)}
                aria-label={isExpanded ? 'Collapse drawer' : 'Expand drawer'}
                className="rounded-lg border border-[var(--border-hairline)] p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]"
              >
                {isExpanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close media drawer"
                className="rounded-lg border border-[var(--border-hairline)] p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Tab Bar */}
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]/60 px-4 py-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onSwitchTab('pdf')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition ${
                  state.activeTab === 'pdf'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm border border-[var(--border-hairline)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                PDF · p.{state.pdfPage}
              </button>
              <button
                type="button"
                onClick={() => onSwitchTab('video')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition ${
                  state.activeTab === 'video'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm border border-[var(--border-hairline)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Video className="h-3.5 w-3.5" />
                Video · {state.videoTime}
              </button>
            </div>

            <a
              href={state.activeTab === 'pdf' ? pdfSrc : videoSrc}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--accent-active)]"
            >
              Open tab <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {/* Active Viewer */}
          <div className="flex-1 overflow-y-auto p-4">
            {state.activeTab === 'pdf' ? (
              cls.pdf.filePath ? (
                <div className="flex h-full flex-col gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {cls.pdf.keyPages.map((kp) => (
                      <button
                        key={`${kp.page}-${kp.label}`}
                        type="button"
                        onClick={() => onJumpPage(kp.page)}
                        className={`font-mono-code rounded-lg border px-2 py-1 text-[11px] transition ${
                          state.pdfPage === kp.page
                            ? 'border-[var(--accent-active)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        p.{kp.page} · {kp.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex-1 min-h-[460px] overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]">
                    <iframe
                      key={pdfSrc}
                      src={pdfSrc}
                      title={`${cls.title} PDF`}
                      className="h-full w-full"
                      loading="lazy"
                    />
                  </div>
                </div>
              ) : (
                <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-[var(--border-hairline)] text-xs text-[var(--text-muted)]">
                  No PDF attached to this video-only class. Switch to the Video tab.
                </div>
              )
            ) : cls.video.urlOrPath ? (
              <div className="flex flex-col gap-4">
                <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-black">
                  {videoError ? (
                    <div className="flex aspect-video flex-col items-center justify-center gap-2 px-6 text-center text-xs text-slate-300">
                      <p className="font-semibold text-white">Video stream unavailable on this host</p>
                      <p className="text-slate-400">
                        Upload <code className="font-mono-code">D:\Allergy Course\Video</code> to Cloudflare R2 and set{' '}
                        <code className="font-mono-code">VITE_VIDEO_BASE_URL</code> in GitHub Actions variables, or run{' '}
                        <code className="font-mono-code">npm run dev</code> locally.
                      </p>
                    </div>
                  ) : (
                    <video
                      ref={videoRef}
                      key={videoSrc}
                      src={videoSrc}
                      controls
                      preload="metadata"
                      onError={() => setVideoError(true)}
                      className="aspect-video w-full"
                    />
                  )}
                </div>

                <div>
                  <div className="font-mono-code mb-2 flex items-center justify-between text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    <span>Chapter Timestamps</span>
                    <span>Total {cls.video.duration}</span>
                  </div>
                  <div className="space-y-1.5">
                    {cls.video.chapters.map((ch) => {
                      const active = state.videoTime === ch.time
                      return (
                        <button
                          key={ch.time}
                          type="button"
                          onClick={() => onJumpTime(ch.time)}
                          className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                            active
                              ? 'border-[var(--accent-active)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <span className="font-medium">{ch.label}</span>
                          <span className="font-mono-code flex items-center gap-1 text-[11px] text-[var(--accent-active)]">
                            <Clock className="h-3 w-3" />
                            {ch.time}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-[var(--border-hairline)] text-xs text-[var(--text-muted)]">
                No video file linked to this PDF-only class. Switch to the PDF tab.
              </div>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
