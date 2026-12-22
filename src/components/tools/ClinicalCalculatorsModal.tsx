import { AnimatePresence, motion } from 'framer-motion'
import { Activity, Calculator, Droplets, Wind, X } from 'lucide-react'
import { useState } from 'react'

interface ClinicalCalculatorsModalProps {
  isOpen: boolean
  onClose: () => void
}

type CalcTab = 'epinephrine' | 'aria' | 'gina'

export function ClinicalCalculatorsModal({ isOpen, onClose }: ClinicalCalculatorsModalProps) {
  const [tab, setTab] = useState<CalcTab>('epinephrine')

  // Epinephrine state
  const [weightInput, setWeightInput] = useState('70')
  const [unit, setUnit] = useState<'kg' | 'lb'>('kg')

  // ARIA state
  const [ariaPersistent, setAriaPersistent] = useState(false)
  const [ariaImpacts, setAriaImpacts] = useState<Record<string, boolean>>({
    sleep: false,
    daily: false,
    work: false,
    troublesome: false,
  })

  // GINA state
  const [ginaChecks, setGinaChecks] = useState<Record<string, boolean>>({
    daytime: false,
    nocturnal: false,
    reliever: false,
    activity: false,
  })

  const rawWeight = Number.parseFloat(weightInput)
  const weightKg = Number.isFinite(rawWeight) && rawWeight > 0
    ? unit === 'kg'
      ? rawWeight
      : rawWeight * 0.453592
    : 0

  const rawImMg = weightKg * 0.01
  const maxImMg = weightKg >= 30 ? 0.5 : 0.3
  const imDoseMg = Math.min(Math.max(rawImMg, 0), maxImMg)
  const autoInjector = weightKg < 15 ? '0.1 mg / 0.15 mg (off-label <15 kg)' : weightKg < 30 ? '0.15 mg Auto-Injector' : '0.3 mg Auto-Injector (or 0.5 mg IM vial)'
  const fluidBolusMl = Math.round(weightKg * 20)
  // 4 mcg/mL drip: 0.05-0.1 mcg/kg/min => (0.05 * kg * 60) / 4 mL/hr = 0.75 * kg mL/hr
  const dripLowMlHr = (weightKg * 0.75).toFixed(1)
  const dripHighMlHr = (weightKg * 1.5).toFixed(1)

  const ariaModSevere = Object.values(ariaImpacts).some(Boolean)
  const ariaLabel = `${ariaPersistent ? 'Persistent' : 'Intermittent'} ${ariaModSevere ? 'Moderate–Severe' : 'Mild'}`
  const ariaPlan = ariaModSevere
    ? 'First-line: Daily INCS (or fixed-dose INCS + INAH for rapid <30 min relief). Consider SCIT/SLIT if refractory.'
    : ariaPersistent
      ? 'First-line: Daily INCS or 2nd-gen non-sedating oral/intranasal H1 antihistamine.'
      : 'First-line: PRN 2nd-gen oral H1 antihistamine or intranasal antihistamine (avoid 1st-gen sedating).'

  const ginaScore = Object.values(ginaChecks).filter(Boolean).length
  const ginaStatus =
    ginaScore === 0 ? 'Well Controlled' : ginaScore <= 2 ? 'Partly Controlled' : 'Uncontrolled'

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
            className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Calculator className="h-4 w-4 text-[var(--accent-active)]" />
                <h2 className="font-display text-xl font-normal text-[var(--text-primary)]">
                  Bedside Clinical Calculators
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close calculators"
                className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-1.5 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]/60 px-5 py-2">
              {[
                { id: 'epinephrine' as const, label: 'Epinephrine & Fluids', icon: Droplets },
                { id: 'aria' as const, label: 'ARIA Rhinitis', icon: Wind },
                { id: 'gina' as const, label: 'GINA Control', icon: Activity },
              ].map((t) => {
                const Icon = t.icon
                const active = tab === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm border border-[var(--border-hairline)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {t.label}
                  </button>
                )
              })}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 text-sm">
              {tab === 'epinephrine' && (
                <div className="space-y-4">
                  <div className="flex items-end gap-3">
                    <div className="flex-1">
                      <label className="font-mono-code mb-1 block text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        Patient Weight
                      </label>
                      <input
                        type="number"
                        min="1"
                        step="0.5"
                        value={weightInput}
                        onChange={(e) => setWeightInput(e.target.value)}
                        className="font-mono-code w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--accent-active)]"
                      />
                    </div>
                    <div className="flex rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] p-1">
                      {(['kg', 'lb'] as const).map((u) => (
                        <button
                          key={u}
                          type="button"
                          onClick={() => setUnit(u)}
                          className={`font-mono-code rounded-lg px-3 py-1.5 text-xs font-semibold ${
                            unit === u
                              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                              : 'text-[var(--text-muted)]'
                          }`}
                        >
                          {u}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-[var(--danger-border)] bg-[var(--danger-bg)] p-3.5">
                      <div className="font-mono-code text-[10px] uppercase tracking-wider text-[var(--danger-text)]">
                        IM Epinephrine (1:1000 = 1 mg/mL)
                      </div>
                      <div className="font-mono-code mt-1 text-2xl font-bold text-[var(--text-primary)]">
                        {imDoseMg.toFixed(2)} mg
                      </div>
                      <div className="mt-1 text-[11px] text-[var(--text-secondary)]">
                        Volume: <span className="font-mono-code font-semibold">{imDoseMg.toFixed(2)} mL</span> · Mid-anterolateral thigh q5–15m PRN
                      </div>
                    </div>

                    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]/60 p-3.5">
                      <div className="font-mono-code text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        Auto-Injector & Fluid Bolus
                      </div>
                      <div className="mt-1 text-xs font-semibold text-[var(--text-primary)]">
                        {autoInjector}
                      </div>
                      <div className="mt-1.5 text-[11px] text-[var(--text-secondary)]">
                        NS Bolus (20 mL/kg):{' '}
                        <span className="font-mono-code font-semibold text-[var(--accent-active)]">
                          {fluidBolusMl} mL
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]/40 p-3.5">
                    <div className="font-mono-code text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      Refractory Shock IV Infusion (1 mg in 250 mL NS = 4 mcg/mL)
                    </div>
                    <div className="font-mono-code mt-1 text-sm font-semibold text-[var(--text-primary)]">
                      {dripLowMlHr} – {dripHighMlHr} mL/hr{' '}
                      <span className="text-[11px] font-normal text-[var(--text-muted)]">
                        (0.05–0.1 mcg/kg/min)
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {tab === 'aria' && (
                <div className="space-y-4">
                  <div>
                    <div className="font-mono-code mb-2 text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      1. Symptom Frequency
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setAriaPersistent(false)}
                        className={`rounded-xl border px-3 py-2 text-left transition ${
                          !ariaPersistent
                            ? 'border-[var(--accent-reference)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                            : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
                        }`}
                      >
                        <div className="font-semibold">Intermittent</div>
                        <div className="text-[11px] text-[var(--text-muted)]">&lt;4 days/wk OR &lt;4 wks/yr</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setAriaPersistent(true)}
                        className={`rounded-xl border px-3 py-2 text-left transition ${
                          ariaPersistent
                            ? 'border-[var(--accent-reference)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                            : 'border-[var(--border-hairline)] text-[var(--text-secondary)]'
                        }`}
                      >
                        <div className="font-semibold">Persistent</div>
                        <div className="text-[11px] text-[var(--text-muted)]">≥4 days/wk AND ≥4 wks/yr</div>
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="font-mono-code mb-2 text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      2. Severity / Quality-of-Life Impact (any = Moderate–Severe)
                    </div>
                    <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                      {[
                        ['sleep', 'Abnormal sleep'],
                        ['daily', 'Impaired daily / sport / leisure'],
                        ['work', 'Impaired work or school'],
                        ['troublesome', 'Troublesome symptoms'],
                      ].map(([key, label]) => (
                        <label
                          key={key}
                          className="flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]/50 px-3 py-2"
                        >
                          <input
                            type="checkbox"
                            checked={ariaImpacts[key]}
                            onChange={() =>
                              setAriaImpacts((p) => ({ ...p, [key]: !p[key] }))
                            }
                          />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[var(--pearl-border)] bg-[var(--pearl-bg)] p-3.5">
                    <div className="font-mono-code text-[10px] uppercase tracking-wider text-[var(--pearl-text)]">
                      ARIA Classification
                    </div>
                    <div className="font-display mt-0.5 text-xl text-[var(--text-primary)]">
                      {ariaLabel}
                    </div>
                    <p className="mt-1 leading-relaxed text-[var(--text-secondary)]">{ariaPlan}</p>
                  </div>
                </div>
              )}

              {tab === 'gina' && (
                <div className="space-y-4">
                  <div className="font-mono-code text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    In the past 4 weeks, has the patient had:
                  </div>
                  <div className="space-y-2">
                    {[
                      ['daytime', 'Daytime asthma symptoms > 2×/week'],
                      ['nocturnal', 'Any night waking due to asthma'],
                      ['reliever', 'SABA / reliever needed > 2×/week'],
                      ['activity', 'Any activity limitation due to asthma'],
                    ].map(([key, label]) => (
                      <label
                        key={key}
                        className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)]/50 px-3.5 py-2.5"
                      >
                        <input
                          type="checkbox"
                          checked={ginaChecks[key]}
                          onChange={() =>
                            setGinaChecks((p) => ({ ...p, [key]: !p[key] }))
                          }
                        />
                        <span className="font-medium text-[var(--text-primary)]">{label}</span>
                      </label>
                    ))}
                  </div>

                  <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-muted)]/60 p-3.5">
                    <div className="font-mono-code text-[10px] uppercase tracking-wider text-[var(--accent-active)]">
                      GINA Symptom Control ({ginaScore}/4)
                    </div>
                    <div className="font-display mt-0.5 text-xl text-[var(--text-primary)]">
                      {ginaStatus}
                    </div>
                    <p className="mt-1 leading-relaxed text-[var(--text-secondary)]">
                      {ginaScore === 0
                        ? 'Maintain current step; consider stepping down after 3 months of sustained control.'
                        : 'Before stepping up: verify inhaler technique, adherence, environmental triggers, and comorbid rhinitis.'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
