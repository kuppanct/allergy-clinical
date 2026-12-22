import {
  Background,
  Controls,
  MarkerType,
  ReactFlow,
  type Edge,
  type Node,
} from '@xyflow/react'
import { useEffect, useMemo, useState } from 'react'
import type { ClassData, GuidelineFlowEdge, GuidelineFlowNode } from '../../types/course'
import { ClinicalNode } from './ClinicalNode'
import { NodeInspector } from './NodeInspector'

interface GuidelinesFlowViewProps {
  activeClass: ClassData
  initialSelectedNodeId?: string | null
  onOpenPdf: (classId: string, page: number, title: string) => void
  onOpenVideo: (classId: string, time: string, title: string) => void
}

const nodeTypes = {
  clinical: ClinicalNode,
}

function getConnectedPathway(
  focusId: string | null,
  edges: GuidelineFlowEdge[]
): { nodeIds: Set<string>; edgeIds: Set<string> } {
  if (!focusId) return { nodeIds: new Set(), edgeIds: new Set() }

  const nodeIds = new Set<string>([focusId])
  const edgeIds = new Set<string>()

  // Traverse upstream
  const upQueue = [focusId]
  while (upQueue.length > 0) {
    const cur = upQueue.shift()!
    for (const e of edges) {
      if (e.target === cur) {
        edgeIds.add(e.id)
        if (!nodeIds.has(e.source)) {
          nodeIds.add(e.source)
          upQueue.push(e.source)
        }
      }
    }
  }

  // Traverse downstream
  const downQueue = [focusId]
  while (downQueue.length > 0) {
    const cur = downQueue.shift()!
    for (const e of edges) {
      if (e.source === cur) {
        edgeIds.add(e.id)
        if (!nodeIds.has(e.target)) {
          nodeIds.add(e.target)
          downQueue.push(e.target)
        }
      }
    }
  }

  return { nodeIds, edgeIds }
}

export function GuidelinesFlowView({
  activeClass,
  initialSelectedNodeId,
  onOpenPdf,
  onOpenVideo,
}: GuidelinesFlowViewProps) {
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    initialSelectedNodeId ?? null
  )

  useEffect(() => {
    setSelectedNodeId(initialSelectedNodeId ?? null)
    setHoveredNodeId(null)
  }, [activeClass.id, initialSelectedNodeId])

  const focusId = hoveredNodeId ?? selectedNodeId
  const { nodeIds: activeNodes, edgeIds: activeEdges } = useMemo(
    () => getConnectedPathway(focusId, activeClass.guidelineFlow.edges),
    [focusId, activeClass.guidelineFlow.edges]
  )

  const rfNodes: Node[] = useMemo(
    () =>
      activeClass.guidelineFlow.nodes.map((n) => {
        const hasFocus = focusId !== null
        const isHighlighted = hasFocus && activeNodes.has(n.id)
        const isDimmed = hasFocus && !activeNodes.has(n.id)
        return {
          id: n.id,
          type: 'clinical',
          position: n.position,
          data: {
            ...n.data,
            isHighlighted,
            isDimmed,
            isSelected: selectedNodeId === n.id,
          },
        }
      }),
    [activeClass.guidelineFlow.nodes, activeNodes, focusId, selectedNodeId]
  )

  const rfEdges: Edge[] = useMemo(
    () =>
      activeClass.guidelineFlow.edges.map((e) => {
        const hasFocus = focusId !== null
        const isHighlighted = hasFocus && activeEdges.has(e.id)
        const strokeColor = isHighlighted
          ? 'var(--accent-guidelines)'
          : e.condition === 'yes'
            ? '#10b981'
            : e.condition === 'no'
              ? '#f43f5e'
              : 'var(--border-strong)'

        return {
          id: e.id,
          source: e.source,
          target: e.target,
          label: e.label,
          animated: isHighlighted,
          style: {
            stroke: strokeColor,
            strokeWidth: isHighlighted ? 2.5 : 1.5,
            opacity: hasFocus && !isHighlighted ? 0.2 : 0.9,
            transition: 'opacity 180ms ease, stroke-width 180ms ease',
          },
          labelStyle: {
            fill: 'var(--text-primary)',
            fontSize: 11,
            fontFamily: 'JetBrains Mono, monospace',
            fontWeight: 600,
          },
          labelBgStyle: {
            fill: 'var(--bg-surface)',
            fillOpacity: 0.9,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: strokeColor,
          },
        }
      }),
    [activeClass.guidelineFlow.edges, activeEdges, focusId]
  )

  const selectedNode: GuidelineFlowNode | null =
    activeClass.guidelineFlow.nodes.find((n) => n.id === selectedNodeId) ?? null

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--accent-guidelines)]">
            Interactive Decision Tree · Class {String(activeClass.number).padStart(2, '0')}
          </div>
          <h1 className="font-display text-2xl font-normal tracking-tight text-[var(--text-primary)] sm:text-3xl">
            {activeClass.title}
          </h1>
        </div>
        <p className="text-xs text-[var(--text-muted)]">
          Hover a node to trace upstream/downstream pathways · Click to inspect guideline rationale
        </p>
      </div>

      <div className="relative h-[calc(100vh-220px)] min-h-[540px] w-full overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] shadow-xl backdrop-blur-md">
        <ReactFlow
          nodes={rfNodes}
          edges={rfEdges}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          onNodeMouseEnter={(_, node) => setHoveredNodeId(node.id)}
          onNodeMouseLeave={() => setHoveredNodeId(null)}
          onNodeClick={(_, node) => setSelectedNodeId(node.id)}
          onPaneClick={() => setSelectedNodeId(null)}
          proOptions={{ hideAttribution: true }}
        >
          <Background gap={22} size={1} color="var(--border-hairline)" />
          <Controls showInteractive={false} />
        </ReactFlow>

        <NodeInspector
          node={selectedNode}
          onClose={() => setSelectedNodeId(null)}
          onOpenPdf={(page, title) => onOpenPdf(activeClass.id, page, title)}
          onOpenVideo={(time, title) => onOpenVideo(activeClass.id, time, title)}
        />
      </div>
    </div>
  )
}
