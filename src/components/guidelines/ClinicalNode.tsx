import { Handle, Position, type NodeProps } from '@xyflow/react'
import { AlertOctagon, CheckCircle2, Compass, GitFork, PlayCircle } from 'lucide-react'
import type { ClinicalNodeKind, GuidelineFlowNodeData } from '../../types/course'

export interface RenderClinicalNodeData extends GuidelineFlowNodeData {
  isHighlighted?: boolean
  isDimmed?: boolean
  isSelected?: boolean
}

const KIND_STYLES: Record<
  ClinicalNodeKind,
  { badge: string; border: string; icon: typeof Compass }
> = {
  entry: {
    badge: 'text-sky-400 bg-sky-500/10 border-sky-500/30',
    border: 'border-sky-500/40',
    icon: PlayCircle,
  },
  decision: {
    badge: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30',
    border: 'border-indigo-500/45',
    icon: GitFork,
  },
  action: {
    badge: 'text-teal-400 bg-teal-500/10 border-teal-500/30',
    border: 'border-teal-500/40',
    icon: Compass,
  },
  alert: {
    badge: 'text-rose-400 bg-rose-500/10 border-rose-500/35',
    border: 'border-rose-500/50',
    icon: AlertOctagon,
  },
  outcome: {
    badge: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
    border: 'border-emerald-500/40',
    icon: CheckCircle2,
  },
}

export function ClinicalNode({ data }: NodeProps) {
  const nodeData = data as unknown as RenderClinicalNodeData
  const style = KIND_STYLES[nodeData.kind] ?? KIND_STYLES.action
  const Icon = style.icon

  return (
    <div
      className={`group relative w-[250px] rounded-2xl border bg-[var(--bg-surface)] px-3.5 py-3 shadow-lg transition-all duration-200 ${
        style.border
      } ${
        nodeData.isDimmed ? 'opacity-25 scale-[0.98]' : 'opacity-100'
      } ${
        nodeData.isSelected
          ? 'ring-2 ring-[var(--accent-guidelines)] ring-offset-2 ring-offset-[var(--bg-canvas)] scale-[1.03]'
          : nodeData.isHighlighted
            ? 'ring-1 ring-[var(--accent-guidelines)]/70'
            : 'hover:scale-[1.02] hover:ring-1 hover:ring-[var(--accent-guidelines)]/50'
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-2 !w-2 !border-none !bg-[var(--border-strong)]"
      />

      <div className="flex items-center justify-between gap-2">
        <span
          className={`font-mono-code inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${style.badge}`}
        >
          <Icon className="h-3 w-3" />
          {nodeData.kind}
        </span>
        <span className="font-mono-code text-[10px] text-[var(--text-muted)]">
          p.{nodeData.linkedPage}
        </span>
      </div>

      <div className="mt-2 text-xs font-semibold leading-snug text-[var(--text-primary)]">
        {nodeData.label}
      </div>
      {nodeData.subtitle && (
        <div className="mt-1 text-[11px] leading-snug text-[var(--text-muted)]">
          {nodeData.subtitle}
        </div>
      )}

      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2 !w-2 !border-none !bg-[var(--border-strong)]"
      />
    </div>
  )
}
