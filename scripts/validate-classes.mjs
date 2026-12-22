import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const CLASSES_DIR = path.join(ROOT, 'src', 'data', 'classes')
const MODULES_PATH = path.join(ROOT, 'src', 'data', 'modules.json')

function fileExists(relUrl) {
  if (!relUrl) return false
  const clean = relUrl.replace(/^\//, '')
  const pubPath = path.join(ROOT, 'public', clean)
  if (fs.existsSync(pubPath)) return true

  if (relUrl.startsWith('/pdfs/')) {
    return fs.existsSync(path.join('D:\\Allergy Course\\PDF', relUrl.slice('/pdfs/'.length)))
  }
  if (relUrl.startsWith('/videos/')) {
    return fs.existsSync(path.join('D:\\Allergy Course\\Video', relUrl.slice('/videos/'.length)))
  }
  return false
}

function validate() {
  const modules = JSON.parse(fs.readFileSync(MODULES_PATH, 'utf8'))
  const moduleIds = new Set(modules.map((m) => m.id))

  const files = fs
    .readdirSync(CLASSES_DIR)
    .filter((f) => /^class-\d+\.json$/.test(f))
    .sort()

  let errors = 0
  let warnings = 0

  for (const file of files) {
    const fullPath = path.join(CLASSES_DIR, file)
    let data
    try {
      data = JSON.parse(fs.readFileSync(fullPath, 'utf8'))
    } catch (e) {
      console.error(`[ERROR] ${file}: Invalid JSON (${e.message})`)
      errors++
      continue
    }

    const required = ['id', 'number', 'title', 'module', 'tags', 'summary', 'pdf', 'video', 'quickRef', 'workflowSteps', 'guidelineFlow']
    for (const key of required) {
      if (data[key] === undefined) {
        console.error(`[ERROR] ${file}: Missing required field "${key}"`)
        errors++
      }
    }

    if (!moduleIds.has(data.module)) {
      console.error(`[ERROR] ${file}: Unknown module "${data.module}"`)
      errors++
    }

    if (data.pdf?.filePath && !fileExists(data.pdf.filePath)) {
      console.warn(`[WARN]  ${file}: PDF not found on disk (${data.pdf.filePath})`)
      warnings++
    }

    if (data.video?.urlOrPath && !fileExists(data.video.urlOrPath)) {
      console.warn(`[WARN]  ${file}: Video not found on disk (${data.video.urlOrPath})`)
      warnings++
    }

    const nodeIds = new Set((data.guidelineFlow?.nodes ?? []).map((n) => n.id))
    for (const edge of data.guidelineFlow?.edges ?? []) {
      if (!nodeIds.has(edge.source) || !nodeIds.has(edge.target)) {
        console.error(`[ERROR] ${file}: Edge "${edge.id}" references missing node (${edge.source} -> ${edge.target})`)
        errors++
      }
    }
  }

  console.log(`Validated ${files.length} class files: ${errors} errors, ${warnings} warnings.`)
  if (errors > 0) process.exit(1)
}

validate()
