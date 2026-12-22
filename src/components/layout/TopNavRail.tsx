import { motion } from 'framer-motion'
import {
  Activity,
  BookOpen,
  Calculator,
  GitBranch,
  Layers,
  LayoutGrid,
  Moon,
  PanelRightOpen,
  Search,
  Sun,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { CLASSES } from '../../data'
import type { AppMode } from '../../types/course'
import type { ThemeMode } from '../../hooks/useTheme'

interface TopNavRailProps {
  mode: AppMode
  onModeChange: (mode: AppMode) => void
  selectedClassId: string
  onSelectClass: (id: string) => void
  theme: ThemeMode
  onToggleTheme: () => void
  onOpenSearch: () => void
  onOpenCalculators: () => void
  onOpenIndex: () => void
  onToggleMediaDrawer: () => void
  isMediaDrawerOpen: boolean
}

const MODE_TABS: { id: AppMode; label: string; icon: typeof Activity }[] = [
  { id: 'workflow', label: 'Workflow', icon: Activity },
  { id: 'quickref', label: 'Quick Reference', icon: LayoutGrid },
  { id: 'guidelines', label: 'Guidelines Flow', icon: GitBranch },
]

export function TopNavRail({
  mode,
  onModeChange,
  selectedClassId,
  onSelectClass,
  theme,
  onToggleTheme,
  onOpenSearch,
  onOpenCalculators,
  onOpenIndex,
  onToggleMediaDrawer,
  isMediaDrawerOpen,
}: TopNavRailProps) {
  const [largeText, setLargeText] = useState(() => {
    try {
      return localStorage.getItem('allergy-text-scale') === 'large'
    } catch {
      return false
    }
  })

  useEffect(() => {
    document.documentElement.dataset.textScale = largeText ? 'large' : 'normal'
    try {
      localStorage.setItem('allergy-text-scale', largeText ? 'large' : 'normal')
    } catch {
      // ignore storage errors
    }
  }, [largeText])

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 md:flex-nowrap">
        {/* Brand + Active Class Selector */}
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex shrink-0 items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-muted)]">
              <BookOpen className="h-4 w-4 text-[var(--accent-active)]" />
            </div>
            <div className="hidden xl:block">
              <div className="font-display text-lg leading-none font-normal tracking-normal text-[var(--text-primary)]">
                AllergyClinical
              </div>
              <div className="font-mono-code mt-0.5 text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Point-of-Care · 48 Classes
              </div>
            </div>
          </div>

          <div className="hidden h-5 w-px bg-[var(--border-hairline)] xl:block" />

          <label className="sr-only" htmlFor="class-selector">
            Select Class
          </label>
          <select
            id="class-selector"
            value={selectedClassId}
            onChange={(e) => onSelectClass(e.target.value)}
            className="min-w-[160px] w-[170px] sm:w-[220px] xl:w-[250px] truncate rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-1.5 pl-3 pr-7 text-xs font-medium text-[var(--text-primary)] outline-none transition hover:border-[var(--border-strong)] focus:border-[var(--accent-active)]"
          >
            {CLASSES.map((c) => (
              <option key={c.id} value={c.id}>
                {String(c.number).padStart(2, '0')} · {c.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onOpenIndex}
            title="Browse all 48 classes by module"
            className="hidden sm:flex items-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <Layers className="h-3.5 w-3.5 text-[var(--accent-active)]" />
            <span className="font-mono-code text-[11px]">{CLASSES.length}</span>
          </button>
        </div>

        {/* 3 Primary Modes */}
        <nav
          aria-label="Primary View Modes"
          className="order-3 flex w-full shrink-0 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] p-1 md:order-2 md:w-auto"
        >
          {MODE_TABS.map((tab) => {
            const Icon = tab.icon
            const active = mode === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onModeChange(tab.id)}
                className={`relative flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors lg:flex-initial ${
                  active
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="active-mode-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-[var(--bg-surface)] shadow-sm border border-[var(--border-hairline)]"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Actions: Cmd+K Search, Media Drawer, Theme */}
        <div className="order-2 flex shrink-0 items-center gap-2 md:order-3">
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <Search className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            <span className="hidden 2xl:inline">Search protocols…</span>
            <kbd className="font-mono-code rounded border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onOpenCalculators}
            title="Bedside Dosing & Risk Calculators"
            className="flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <Calculator className="h-3.5 w-3.5 text-[var(--accent-active)]" />
            <span className="hidden xl:inline">Calc</span>
          </button>

          <button
            type="button"
            onClick={onToggleMediaDrawer}
            title="Toggle PDF & Video Drawer"
            className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition ${
              isMediaDrawerOpen
                ? 'border-[var(--accent-active)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
            }`}
          >
            <PanelRightOpen className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Media</span>
          </button>

          <button
            type="button"
            onClick={() => setLargeText((v) => !v)}
            title={largeText ? 'Switch to standard text size' : 'Increase text size for reading'}
            aria-label="Toggle reading text size"
            className={`font-mono-code flex h-8 items-center justify-center rounded-xl border px-2 text-xs font-semibold transition ${
              largeText
                ? 'border-[var(--accent-active)] bg-[var(--bg-surface-muted)] text-[var(--accent-active)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
            }`}
          >
            Aa
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    </header>
  )
}
