import Fuse from 'fuse.js'
import { useMemo } from 'react'
import { CLASSES } from '../data'
import type { AppMode } from '../types/course'

export interface SearchHit {
  id: string
  classId: string
  classNumber: number
  classTitle: string
  kind: 'class' | 'step' | 'redflag' | 'keypoint' | 'node'
  title: string
  snippet: string
  targetMode: AppMode
  timestamp?: string
  page?: number
  nodeId?: string
  tags: string[]
}

export function useSearch(query: string) {
  const indexItems = useMemo<SearchHit[]>(() => {
    const items: SearchHit[] = []

    for (const cls of CLASSES) {
      items.push({
        id: `cls-${cls.id}`,
        classId: cls.id,
        classNumber: cls.number,
        classTitle: cls.title,
        kind: 'class',
        title: cls.title,
        snippet: cls.summary,
        targetMode: 'quickref',
        tags: cls.tags,
      })

      for (const step of cls.workflowSteps) {
        items.push({
          id: `step-${cls.id}-${step.stepNumber}`,
          classId: cls.id,
          classNumber: cls.number,
          classTitle: cls.title,
          kind: 'step',
          title: `Step ${step.stepNumber}: ${step.title}`,
          snippet: step.action,
          targetMode: 'workflow',
          timestamp: step.linkedTimestamp,
          page: step.linkedPage,
          tags: cls.tags,
        })
      }

      for (const [idx, rf] of cls.quickRef.redFlags.entries()) {
        items.push({
          id: `rf-${cls.id}-${idx}`,
          classId: cls.id,
          classNumber: cls.number,
          classTitle: cls.title,
          kind: 'redflag',
          title: `Red Flag — ${cls.title}`,
          snippet: rf,
          targetMode: 'quickref',
          tags: [...cls.tags, 'red flag'],
        })
      }

      for (const [idx, kp] of cls.quickRef.keyPoints.entries()) {
        items.push({
          id: `kp-${cls.id}-${idx}`,
          classId: cls.id,
          classNumber: cls.number,
          classTitle: cls.title,
          kind: 'keypoint',
          title: `Key Point — ${cls.title}`,
          snippet: kp,
          targetMode: 'quickref',
          tags: cls.tags,
        })
      }

      for (const node of cls.guidelineFlow.nodes) {
        items.push({
          id: `node-${cls.id}-${node.id}`,
          classId: cls.id,
          classNumber: cls.number,
          classTitle: cls.title,
          kind: 'node',
          title: node.data.label,
          snippet: node.data.rationale,
          targetMode: 'guidelines',
          nodeId: node.id,
          timestamp: node.data.linkedTimestamp,
          page: node.data.linkedPage,
          tags: cls.tags,
        })
      }
    }

    return items
  }, [])

  const fuse = useMemo(
    () =>
      new Fuse(indexItems, {
        keys: [
          { name: 'title', weight: 0.4 },
          { name: 'snippet', weight: 0.3 },
          { name: 'tags', weight: 0.2 },
          { name: 'classTitle', weight: 0.1 },
        ],
        threshold: 0.35,
        ignoreLocation: true,
      }),
    [indexItems]
  )

  return useMemo(() => {
    const trimmed = query.trim()
    if (!trimmed) return indexItems.filter((i) => i.kind === 'class' || i.kind === 'redflag').slice(0, 10)
    return fuse.search(trimmed, { limit: 16 }).map((r) => r.item)
  }, [fuse, indexItems, query])
}
