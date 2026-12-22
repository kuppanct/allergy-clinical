"""
Enrich templated class-*.json files (class-04 .. class-NN) with real clinical
content, exact page references, key points, red flags, workflow steps, and
guideline decision-tree snippets extracted from the corresponding PDFs.

Curated classes (class-01, class-02, class-03) are preserved unless --all is passed.
"""

from __future__ import annotations

import glob
import json
import os
import re
import sys
from pathlib import Path

import fitz  # PyMuPDF

ROOT = Path(__file__).resolve().parent.parent
CLASSES_DIR = ROOT / "src" / "data" / "classes"
PDF_ROOT = Path(r"D:\Allergy Course\PDF")
PUBLIC_PDF_ROOT = ROOT / "public" / "pdfs"

CURATED_IDS = {"class-01", "class-02", "class-03"}

CLINICAL_STOP_PREFIXES = (
    "figure ",
    "fig.",
    "table ",
    "copyright",
    "all rights reserved",
    "page ",
    "slide ",
    "www.",
    "http",
    "doi:",
    "references",
    "bibliography",
)


def resolve_pdf_path(file_path: str) -> Path | None:
    name = os.path.basename(file_path)
    pub = PUBLIC_PDF_ROOT / name
    if pub.exists():
        return pub
    ext = PDF_ROOT / name
    if ext.exists():
        return ext
    return None


def clean_text(raw: str) -> str:
    txt = re.sub(r"\s+", " ", raw).strip()
    txt = re.sub(r"[•●▪▫◦‣⁃]+", " ", txt)
    return re.sub(r"\s+", " ", txt).strip()


def is_good_sentence(s: str) -> bool:
    if len(s) < 38 or len(s) > 280:
        return False
    low = s.lower()
    if any(low.startswith(p) for p in CLINICAL_STOP_PREFIXES):
        return False
    if sum(c.isalpha() for c in s) < 25:
        return False
    # Avoid author affiliation / citation lines
    if re.search(r"\b(et al\.|isbn|issn|elsevier|springer|wiley|university of)\b", low):
        return False
    return True


def extract_sentences(text: str) -> list[str]:
    cleaned = clean_text(text)
    parts = re.split(r"(?<=[.!?])\s+(?=[A-Z0-9])", cleaned)
    seen = set()
    out = []
    for p in parts:
        p = p.strip(" -–—:;,")
        if not is_good_sentence(p):
            continue
        key = p.lower()[:60]
        if key in seen:
            continue
        seen.add(key)
        out.append(p)
    return out


def extract_page_heading(raw_page_text: str, page_num: int, fallback_title: str) -> str:
    lines = [clean_text(l) for l in raw_page_text.splitlines() if clean_text(l)]
    for line in lines[:8]:
        if 6 <= len(line) <= 72 and not line.endswith(".") and not re.match(r"^\d+$", line):
            low = line.lower()
            if not any(low.startswith(p) for p in CLINICAL_STOP_PREFIXES):
                return line
    return f"{fallback_title} — Section p.{page_num}"


def score_clinical_relevance(s: str) -> int:
    low = s.lower()
    score = 0
    for kw in (
        "first-line",
        "treatment",
        "therapy",
        "management",
        "diagnosis",
        "diagnostic",
        "criteria",
        "dose",
        "dosing",
        "mg",
        "mcg",
        "ige",
        "skin prick",
        "patch test",
        "steroid",
        "antihistamine",
        "immunotherapy",
        "eosinophil",
        "mast cell",
        "histamine",
        "avoidance",
        "indication",
        "mechanism",
    ):
        if kw in low:
            score += 2
    if re.search(r"\d+%|\d+\s*(mg|mcg|ml|min|hr|hrs|days|weeks)", low):
        score += 2
    return score


def is_red_flag(s: str) -> bool:
    low = s.lower()
    return bool(
        re.search(
            r"\b(contraindicat|avoid|fatal|anaphylax|emergency|warning|caution|toxicity|adverse|severe|unilateral|hemorrhag|epistaxis|airway|obstruction|risk of|do not|never)\b",
            low,
        )
    )


def is_diagnostic(s: str) -> bool:
    low = s.lower()
    return bool(
        re.search(
            r"\b(diagnos|criteria|test|testing|spt|ige|endoscop|spiromet|patch|biopsy|history|symptom|classif|grading|score)\b",
            low,
        )
    )


def enrich_class(json_path: Path) -> bool:
    data = json.loads(json_path.read_text(encoding="utf-8"))
    pdf_path = resolve_pdf_path(data.get("pdf", {}).get("filePath", ""))
    if not pdf_path:
        return False

    doc = fitz.open(str(pdf_path))
    num_pages = len(doc)
    page_records = []
    all_sentences: list[tuple[int, str]] = []

    for i, page in enumerate(doc):
        pnum = i + 1
        raw = page.get_text("text")
        heading = extract_page_heading(raw, pnum, data["title"])
        sents = extract_sentences(raw)
        page_records.append({"page": pnum, "heading": heading, "sentences": sents})
        for s in sents:
            all_sentences.append((pnum, s))

    if not all_sentences:
        doc.close()
        return False

    # 1. Summary from top early clinical sentences
    early_sents = [s for pnum, s in all_sentences if pnum <= min(4, num_pages)]
    early_sents.sort(key=score_clinical_relevance, reverse=True)
    if early_sents:
        data["summary"] = " ".join(early_sents[:2])

    # 2. Key pages (4-5 evenly spaced substantive pages)
    substantive = [pr for pr in page_records if len(pr["sentences"]) >= 1]
    if substantive:
        step = max(1, len(substantive) // 4)
        picked = substantive[::step][:4]
        data["pdf"]["keyPages"] = [
            {"page": pr["page"], "label": pr["heading"][:55]} for pr in picked
        ]

    # 3. QuickRef: keyPoints, diagnosticCriteria, redFlags
    ranked = sorted(all_sentences, key=lambda x: score_clinical_relevance(x[1]), reverse=True)
    key_points = []
    seen_kp = set()
    for pnum, s in ranked:
        if s not in seen_kp and not is_red_flag(s):
            seen_kp.add(s)
            key_points.append(f"{s} (p.{pnum})")
        if len(key_points) >= 5:
            break
    if key_points:
        data["quickRef"]["keyPoints"] = key_points

    diag_list = []
    for pnum, s in ranked:
        if is_diagnostic(s) and s not in seen_kp:
            diag_list.append(f"{s} (p.{pnum})")
        if len(diag_list) >= 4:
            break
    if diag_list:
        data["quickRef"]["diagnosticCriteria"] = diag_list

    red_flags = []
    seen_rf = set()
    for pnum, s in all_sentences:
        if is_red_flag(s) and s not in seen_rf:
            seen_rf.add(s)
            red_flags.append(f"{s} (p.{pnum})")
        if len(red_flags) >= 3:
            break
    if red_flags:
        data["quickRef"]["redFlags"] = red_flags

    # 4. Workflow steps anchored to real PDF pages
    chapters = data.get("video", {}).get("chapters", [])
    step_pages = picked if substantive else page_records[:4]
    new_steps = []
    for idx, pr in enumerate(step_pages[:5]):
        sents = pr["sentences"]
        action = sents[0] if sents else f"Review {pr['heading']}."
        detail = " ".join(sents[1:3]) if len(sents) > 1 else action
        ts = chapters[idx]["time"] if idx < len(chapters) else f"{idx * 8:02d}:00"
        step_obj = {
            "stepNumber": idx + 1,
            "title": pr["heading"][:64],
            "action": action,
            "detail": detail,
            "linkedTimestamp": ts,
            "linkedPage": pr["page"],
        }
        pearls = [s for s in sents[3:5] if not is_red_flag(s)]
        rfs = [s for s in sents if is_red_flag(s)][:2]
        if pearls:
            step_obj["pearls"] = pearls
        if rfs:
            step_obj["redFlags"] = rfs
        new_steps.append(step_obj)

    if new_steps:
        data["workflowSteps"] = new_steps

    # 5. Guideline Flow nodes grounded in extracted PDF snippets
    p1 = step_pages[0] if len(step_pages) > 0 else page_records[0]
    p2 = step_pages[1] if len(step_pages) > 1 else p1
    p3 = step_pages[2] if len(step_pages) > 2 else p2
    p4 = step_pages[3] if len(step_pages) > 3 else p3

    rf_snippet = red_flags[0] if red_flags else (p4["sentences"][0] if p4["sentences"] else "Escalate care if red flags present.")

    data["guidelineFlow"] = {
        "nodes": [
            {
                "id": "n1",
                "position": {"x": 270, "y": 20},
                "data": {
                    "label": data["title"][:46],
                    "kind": "entry",
                    "subtitle": f"Source p.{p1['page']} · Initial Presentation",
                    "rationale": p1["sentences"][0] if p1["sentences"] else data["summary"],
                    "pdfSnippet": p1["sentences"][0] if p1["sentences"] else p1["heading"],
                    "linkedPage": p1["page"],
                    "linkedTimestamp": "00:00",
                },
            },
            {
                "id": "n2",
                "position": {"x": 270, "y": 160},
                "data": {
                    "label": "Diagnostic & Severity Triage",
                    "kind": "decision",
                    "subtitle": p2["heading"][:42],
                    "rationale": p2["sentences"][0] if p2["sentences"] else "Confirm diagnosis and evaluate severity.",
                    "pdfSnippet": p2["sentences"][0] if p2["sentences"] else p2["heading"],
                    "linkedPage": p2["page"],
                    "linkedTimestamp": chapters[1]["time"] if len(chapters) > 1 else "10:00",
                    "criteria": [s[:95] for s in diag_list[:2]] if diag_list else None,
                },
            },
            {
                "id": "n3",
                "position": {"x": 60, "y": 310},
                "data": {
                    "label": "Standard Management Protocol",
                    "kind": "action",
                    "subtitle": p3["heading"][:42],
                    "rationale": p3["sentences"][0] if p3["sentences"] else "Initiate guideline-directed first-line management.",
                    "pdfSnippet": p3["sentences"][0] if p3["sentences"] else p3["heading"],
                    "linkedPage": p3["page"],
                    "linkedTimestamp": chapters[2]["time"] if len(chapters) > 2 else "20:00",
                },
            },
            {
                "id": "n4",
                "position": {"x": 460, "y": 310},
                "data": {
                    "label": "Red Flags / Escalation Pathway",
                    "kind": "alert",
                    "subtitle": "Refractory or high-risk features",
                    "rationale": rf_snippet,
                    "pdfSnippet": rf_snippet,
                    "linkedPage": p4["page"],
                    "linkedTimestamp": chapters[-1]["time"] if chapters else "28:00",
                },
            },
        ],
        "edges": [
            {"id": "e1-2", "source": "n1", "target": "n2", "condition": "neutral"},
            {"id": "e2-3", "source": "n2", "target": "n3", "label": "Confirmed", "condition": "yes"},
            {"id": "e2-4", "source": "n2", "target": "n4", "label": "Red Flag", "condition": "no"},
        ],
    }

    # Remove None criteria key if unused
    if data["guidelineFlow"]["nodes"][1]["data"].get("criteria") is None:
        del data["guidelineFlow"]["nodes"][1]["data"]["criteria"]

    doc.close()
    json_path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return True


def main() -> None:
    include_all = "--all" in sys.argv
    files = sorted(glob.glob(str(CLASSES_DIR / "class-*.json")))
    enriched = 0
    preserved = 0

    for f in files:
        p = Path(f)
        if not include_all and p.stem in CURATED_IDS:
            preserved += 1
            continue
        if enrich_class(p):
            enriched += 1

    print(f"Enriched {enriched} class files from PDF text ({preserved} curated files preserved).")


if __name__ == "__main__":
    main()
