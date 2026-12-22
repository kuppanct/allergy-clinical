import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useState } from 'react'
import { LaminarShaderCanvas } from './components/ambient/LaminarShaderCanvas'
import { GuidelinesFlowView } from './components/guidelines/GuidelinesFlowView'
import { CommandPalette } from './components/layout/CommandPalette'
import { CourseIndexModal } from './components/layout/CourseIndexModal'
import { MediaDrawer } from './components/layout/MediaDrawer'
import { QuickPinBar } from './components/layout/QuickPinBar'
import { TopNavRail } from './components/layout/TopNavRail'
import { QuickRefView } from './components/quickref/QuickRefView'
import { ClinicalCalculatorsModal } from './components/tools/ClinicalCalculatorsModal'
import { WorkflowView } from './components/workflow/WorkflowView'
import { CLASSES, getClassById } from './data'
import { usePinnedRefs } from './hooks/usePinnedRefs'
import type { SearchHit } from './hooks/useSearch'
import { useTheme } from './hooks/useTheme'
import type { AppMode, MediaDrawerState } from './types/course'

export function App() {
  const { theme, toggleTheme } = useTheme()
  const { pinnedIds, togglePin, isPinned } = usePinnedRefs()

  const [mode, setMode] = useState<AppMode>('workflow')
  const [selectedClassId, setSelectedClassId] = useState<string>(CLASSES[0]?.id ?? 'class-01')
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [isCalcOpen, setIsCalcOpen] = useState(false)
  const [isIndexOpen, setIsIndexOpen] = useState(false)

  const [mediaDrawer, setMediaDrawer] = useState<MediaDrawerState>({
    isOpen: false,
    activeTab: 'pdf',
    classId: CLASSES[0]?.id ?? 'class-01',
    pdfPage: 1,
    videoTime: '00:00',
    title: CLASSES[0]?.title ?? '',
  })

  const activeClass = getClassById(selectedClassId) ?? CLASSES[0]

  // Global Cmd/Ctrl + K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setIsSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const openPdf = useCallback((classId: string, page: number, title: string) => {
    setMediaDrawer({
      isOpen: true,
      activeTab: 'pdf',
      classId,
      pdfPage: page,
      videoTime: '00:00',
      title,
    })
  }, [])

  const openVideo = useCallback((classId: string, time: string, title: string) => {
    setMediaDrawer((prev) => ({
      ...prev,
      isOpen: true,
      activeTab: 'video',
      classId,
      videoTime: time,
      title,
    }))
  }, [])

  const handleSelectHit = useCallback(
    (hit: SearchHit) => {
      setSelectedClassId(hit.classId)
      setMode(hit.targetMode)
      setSelectedNodeId(hit.nodeId ?? null)
    },
    []
  )

  if (!activeClass) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-[var(--text-muted)]">
        No class data found in src/data/classes/.
      </div>
    )
  }

  return (
    <div className="relative min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Ambient 60fps Laminar Shader Backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <LaminarShaderCanvas mode={mode} theme={theme} />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        <TopNavRail
          mode={mode}
          onModeChange={(nextMode) => {
            setMode(nextMode)
            if (nextMode !== 'guidelines') setSelectedNodeId(null)
          }}
          selectedClassId={activeClass.id}
          onSelectClass={(id) => {
            setSelectedClassId(id)
            setSelectedNodeId(null)
          }}
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenCalculators={() => setIsCalcOpen(true)}
          onOpenIndex={() => setIsIndexOpen(true)}
          onToggleMediaDrawer={() =>
            setMediaDrawer((prev) => ({
              ...prev,
              isOpen: !prev.isOpen,
              classId: activeClass.id,
              title: activeClass.title,
            }))
          }
          isMediaDrawerOpen={mediaDrawer.isOpen}
        />

        <QuickPinBar
          pinnedIds={pinnedIds}
          selectedClassId={activeClass.id}
          onSelectPinned={(id) => {
            setSelectedClassId(id)
            if (mode === 'quickref') setMode('workflow')
          }}
          onUnpin={togglePin}
        />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            {mode === 'workflow' && (
              <motion.div
                key={`workflow-${activeClass.id}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                <WorkflowView
                  activeClass={activeClass}
                  onSelectClass={setSelectedClassId}
                  isPinned={isPinned}
                  onTogglePin={togglePin}
                  onOpenPdf={openPdf}
                  onOpenVideo={openVideo}
                />
              </motion.div>
            )}

            {mode === 'quickref' && (
              <motion.div
                key="quickref"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                <QuickRefView
                  isPinned={isPinned}
                  onTogglePin={togglePin}
                  onOpenPdf={openPdf}
                  onOpenVideo={openVideo}
                  onJumpToWorkflow={(id) => {
                    setSelectedClassId(id)
                    setMode('workflow')
                  }}
                />
              </motion.div>
            )}

            {mode === 'guidelines' && (
              <motion.div
                key={`guidelines-${activeClass.id}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                <GuidelinesFlowView
                  activeClass={activeClass}
                  initialSelectedNodeId={selectedNodeId}
                  onOpenPdf={openPdf}
                  onOpenVideo={openVideo}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      <CommandPalette
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectHit={handleSelectHit}
      />

      <ClinicalCalculatorsModal
        isOpen={isCalcOpen}
        onClose={() => setIsCalcOpen(false)}
      />

      <CourseIndexModal
        isOpen={isIndexOpen}
        selectedClassId={activeClass.id}
        onClose={() => setIsIndexOpen(false)}
        onSelectClass={(id) => {
          setSelectedClassId(id)
          setSelectedNodeId(null)
        }}
      />

      <MediaDrawer
        state={mediaDrawer}
        onClose={() => setMediaDrawer((prev) => ({ ...prev, isOpen: false }))}
        onSwitchTab={(tab) => setMediaDrawer((prev) => ({ ...prev, activeTab: tab }))}
        onJumpPage={(page) => setMediaDrawer((prev) => ({ ...prev, pdfPage: page }))}
        onJumpTime={(time) => setMediaDrawer((prev) => ({ ...prev, videoTime: time }))}
      />
    </div>
  )
}

export default App
