export type AppMode = 'workflow' | 'quickref' | 'guidelines'

export interface CourseModule {
  id: string
  number: number
  title: string
  description: string
  accent: string
}

export interface KeyPageRef {
  page: number
  label: string
}

export interface VideoChapter {
  time: string
  label: string
}

export interface QuickRefTable {
  title: string
  headers: string[]
  rows: string[][]
}

export interface QuickRefData {
  keyPoints: string[]
  tables: QuickRefTable[]
  redFlags: string[]
  diagnosticCriteria?: string[]
}

export interface WorkflowStep {
  stepNumber: number
  title: string
  action: string
  detail: string
  linkedTimestamp: string
  linkedPage?: number
  pearls?: string[]
  redFlags?: string[]
}

export type ClinicalNodeKind = 'entry' | 'decision' | 'action' | 'alert' | 'outcome'

export interface GuidelineFlowNodeData extends Record<string, unknown> {
  label: string
  kind: ClinicalNodeKind
  subtitle?: string
  rationale: string
  pdfSnippet: string
  linkedPage: number
  linkedTimestamp: string
  criteria?: string[]
}

export interface GuidelineFlowNode {
  id: string
  type?: string
  position: { x: number; y: number }
  data: GuidelineFlowNodeData
}

export interface GuidelineFlowEdge {
  id: string
  source: string
  target: string
  label?: string
  condition?: 'yes' | 'no' | 'neutral'
}

export interface ClassData {
  id: string
  number: number
  title: string
  module: string
  tags: string[]
  summary: string
  pdf: {
    filePath: string
    keyPages: KeyPageRef[]
  }
  video: {
    urlOrPath: string
    duration: string
    chapters: VideoChapter[]
  }
  quickRef: QuickRefData
  workflowSteps: WorkflowStep[]
  guidelineFlow: {
    nodes: GuidelineFlowNode[]
    edges: GuidelineFlowEdge[]
  }
}

export interface MediaDrawerState {
  isOpen: boolean
  activeTab: 'pdf' | 'video'
  classId: string
  pdfPage: number
  videoTime: string
  title: string
}
