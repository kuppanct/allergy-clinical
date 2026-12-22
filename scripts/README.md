# Course Batch Ingestion & Validation

## 1. Batch Ingest PDFs & Videos
Scans `public/pdfs` & `public/videos` (or falls back to `D:\Allergy Course\PDF` & `D:\Allergy Course\Video`), pairs each PDF with its matching video, and generates `src/data/classes/class-XX.json` files without overwriting existing curated classes:

```powershell
npm run ingest
```

Optional flags:
- `--pdf-dir "path/to/pdfs"`
- `--video-dir "path/to/videos"`
- `--force` (overwrite existing JSON files)

## 2. Validate Schema & Media Links
Checks every `src/data/classes/class-*.json` for required fields, valid module IDs, valid flowchart edge references, and existing PDF/video files:

```powershell
npm run validate
```
