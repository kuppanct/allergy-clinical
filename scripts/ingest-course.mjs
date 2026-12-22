import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const CLASSES_DIR = path.join(ROOT, 'src', 'data', 'classes')
const MODULES_PATH = path.join(ROOT, 'src', 'data', 'modules.json')

const args = process.argv.slice(2)
const forceOverwrite = args.includes('--force')

function getArg(flag, fallback) {
  const idx = args.indexOf(flag)
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback
}

function resolveMediaDir(publicSubdir, externalFallback) {
  const pub = path.join(ROOT, 'public', publicSubdir)
  if (fs.existsSync(pub) && fs.readdirSync(pub).length > 0) return pub
  if (fs.existsSync(externalFallback)) return externalFallback
  return pub
}

const pdfDir = getArg('--pdf-dir', resolveMediaDir('pdfs', 'D:\\Allergy Course\\PDF'))
const videoDir = getArg('--video-dir', resolveMediaDir('videos', 'D:\\Allergy Course\\Video'))

function tokenize(name) {
  return name
    .replace(/\.[^.]+$/, '')
    .replace(/^chapter\s*\d+\s*/i, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((t) => t.length > 1 && !['and', 'the', 'in', 'of', 'with', 'for', '2026'].includes(t))
}

function scoreMatch(pdfTokens, videoTokens) {
  if (pdfTokens.length === 0 || videoTokens.length === 0) return 0
  const setB = new Set(videoTokens)
  let hits = 0
  for (const t of pdfTokens) {
    if (setB.has(t)) hits++
    else if (videoTokens.some((vt) => vt.startsWith(t.slice(0, 4)) || t.startsWith(vt.slice(0, 4)))) {
      hits += 0.5
    }
  }
  return hits / Math.max(pdfTokens.length, videoTokens.length)
}

function inferModule(title) {
  const t = title.toLowerCase()
  if (/(anaphylaxis|emergency|shock|epinephrine|angioedema)/.test(t)) return 'emergency-acute'
  if (/(rhinitis|nasal|laryng|otitis|eustachian|vertigo|sinus|endoscopy)/.test(t)) return 'upper-airway'
  if (/(asthma|steroid|corticosteroid|bronch|spirometry|airway|asa)/.test(t)) return 'lower-airway'
  if (/(dermatitis|eye|ocular|urticaria|patch|skin|conjunctiv)/.test(t)) return 'cutaneous-ocular'
  return 'diagnostics-immunotherapy'
}

function cleanTitle(filename) {
  return filename
    .replace(/\.[^.]+$/, '')
    .replace(/^chapter\s*\d+\s+/i, '')
    .replace(/\s*-\s*$/, '')
    .replace(/\s+2026$/, '')
    .trim()
}

function buildTemplate({ number, title, module, tags, pdfFile, videoFile }) {
  const id = `class-${String(number).padStart(2, '0')}`
  const pdfPath = pdfFile ? `/pdfs/${pdfFile}` : ''
  const videoPath = videoFile ? `/videos/${videoFile}` : ''

  return {
    id,
    number,
    title,
    module,
    tags,
    summary: `Clinical protocol, rapid-reference pearls, and decision pathway for ${title}.`,
    pdf: {
      filePath: pdfPath,
      keyPages: [
        { page: 1, label: 'Overview & Diagnostic Criteria' },
        { page: 3, label: 'Clinical Management & Dosing' },
      ],
    },
    video: {
      urlOrPath: videoPath,
      duration: '35:00',
      chapters: [
        { time: '00:00', label: 'Introduction & Clinical Presentation' },
        { time: '12:00', label: 'Diagnostic Workup & Differential' },
        { time: '24:00', label: 'Treatment Protocol & Follow-Up' },
      ],
    },
    quickRef: {
      keyPoints: [
        `Review core diagnostic criteria and allergen triggers for ${title}.`,
        'Verify severity classification before selecting first-line pharmacotherapy.',
        'Document patient-specific comorbidities and response at follow-up.',
      ],
      diagnosticCriteria: [
        `Characteristic clinical presentation consistent with ${title}`,
        'Objective confirmation (SPT, sIgE, spirometry, or endoscopy as indicated)',
      ],
      tables: [],
      redFlags: [
        'Screen for systemic involvement, airway compromise, or atypical unilateral/refractory features.',
      ],
    },
    workflowSteps: [
      {
        stepNumber: 1,
        title: 'Initial Assessment & Differential',
        action: `Evaluate symptom onset, triggers, and severity for ${title}.`,
        detail: 'Exclude red-flag mimics and document baseline objective findings before initiating therapy.',
        linkedTimestamp: '00:00',
        linkedPage: 1,
        pearls: ['Correlate clinical history with exposure timing and environmental context.'],
      },
      {
        stepNumber: 2,
        title: 'Targeted Diagnostic Confirmation',
        action: 'Select appropriate allergy or functional testing.',
        detail: 'Hold interfering medications (e.g., oral H1 antihistamines) prior to skin prick testing when applicable.',
        linkedTimestamp: '12:00',
        linkedPage: 2,
      },
      {
        stepNumber: 3,
        title: 'First-Line Management & Monitoring',
        action: 'Initiate guideline-directed therapy and patient education.',
        detail: 'Verify device/administration technique and schedule structured reassessment.',
        linkedTimestamp: '24:00',
        linkedPage: 3,
      },
    ],
    guidelineFlow: {
      nodes: [
        {
          id: 'n1',
          position: { x: 260, y: 20 },
          data: {
            label: `Suspected ${title}`,
            kind: 'entry',
            subtitle: 'Focused history & exam',
            rationale: `Confirm clinical suspicion for ${title} and screen for red flags.`,
            pdfSnippet: 'Evaluate symptom pattern, triggers, and severity.',
            linkedPage: 1,
            linkedTimestamp: '00:00',
          },
        },
        {
          id: 'n2',
          position: { x: 260, y: 160 },
          data: {
            label: 'Diagnostic Confirmation?',
            kind: 'decision',
            subtitle: 'Criteria & objective testing met?',
            rationale: 'Differentiate uncomplicated presentation from refractory or red-flag disease.',
            pdfSnippet: 'Confirm diagnosis prior to long-term escalation.',
            linkedPage: 2,
            linkedTimestamp: '12:00',
          },
        },
        {
          id: 'n3',
          position: { x: 80, y: 310 },
          data: {
            label: 'First-Line Therapy',
            kind: 'action',
            subtitle: 'Guideline-directed management',
            rationale: 'Initiate evidence-based first-line regimen and review technique.',
            pdfSnippet: 'Start first-line therapy and reassess response.',
            linkedPage: 3,
            linkedTimestamp: '24:00',
          },
        },
        {
          id: 'n4',
          position: { x: 440, y: 310 },
          data: {
            label: 'Specialist / Escalation Workup',
            kind: 'alert',
            subtitle: 'Refractory or red-flag features',
            rationale: 'Escalate diagnostics or specialist referral when atypical features are present.',
            pdfSnippet: 'Refer or escalate for refractory/red-flag presentations.',
            linkedPage: 3,
            linkedTimestamp: '28:00',
          },
        },
      ],
      edges: [
        { id: 'e1-2', source: 'n1', target: 'n2', condition: 'neutral' },
        { id: 'e2-3', source: 'n2', target: 'n3', label: 'Confirmed', condition: 'yes' },
        { id: 'e2-4', source: 'n2', target: 'n4', label: 'Atypical', condition: 'no' },
      ],
    },
  }
}

function main() {
  fs.mkdirSync(CLASSES_DIR, { recursive: true })
  const _modules = JSON.parse(fs.readFileSync(MODULES_PATH, 'utf8'))

  const pdfFiles = fs.existsSync(pdfDir)
    ? fs.readdirSync(pdfDir).filter((f) => f.toLowerCase().endsWith('.pdf')).sort()
    : []
  const videoFiles = fs.existsSync(videoDir)
    ? fs.readdirSync(videoDir).filter((f) => /\.(mp4|webm|mov)$/i.test(f)).sort()
    : []

  console.log(`PDF source:   ${pdfDir} (${pdfFiles.length} files)`)
  console.log(`Video source: ${videoDir} (${videoFiles.length} files)`)

  // Map existing classes by PDF filePath so we don't duplicate or overwrite curated files
  const existingFiles = fs.readdirSync(CLASSES_DIR).filter((f) => /^class-\d+\.json$/.test(f))
  const existingByPdf = new Set()
  let maxNumber = 0

  for (const file of existingFiles) {
    const data = JSON.parse(fs.readFileSync(path.join(CLASSES_DIR, file), 'utf8'))
    if (data.number > maxNumber) maxNumber = data.number
    if (data.pdf?.filePath) {
      existingByPdf.add(path.basename(data.pdf.filePath).toLowerCase())
    }
  }

  const usedVideos = new Set()
  let created = 0
  let skipped = 0

  for (const pdf of pdfFiles) {
    if (!forceOverwrite && existingByPdf.has(pdf.toLowerCase())) {
      skipped++
      continue
    }

    const pdfTokens = tokenize(pdf)
    let bestVideo = null
    let bestScore = 0

    for (const vid of videoFiles) {
      if (usedVideos.has(vid)) continue
      const score = scoreMatch(pdfTokens, tokenize(vid))
      if (score > bestScore) {
        bestScore = score
        bestVideo = vid
      }
    }

    if (bestVideo && bestScore >= 0.34) {
      usedVideos.add(bestVideo)
    } else {
      bestVideo = null
    }

    maxNumber++
    const title = cleanTitle(pdf)
    const module = inferModule(title)
    const tags = Array.from(new Set(tokenize(pdf).slice(0, 5)))
    const template = buildTemplate({
      number: maxNumber,
      title,
      module,
      tags,
      pdfFile: pdf,
      videoFile: bestVideo,
    })

    const outPath = path.join(CLASSES_DIR, `${template.id}.json`)
    fs.writeFileSync(outPath, JSON.stringify(template, null, 2) + '\n', 'utf8')
    created++
  }

  console.log(`Ingestion complete: ${created} created, ${skipped} existing preserved.`)
}

main()
