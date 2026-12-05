"""Update the website's Technical Skills page from the TECHNICAL SKILLS section of the résumé.

Steps:
  1. Pick the newest .docx in public/Resume/word/ (or the file you pass in).
  2. Read its TECHNICAL SKILLS section: one "Label: item, item, ..." line per group,
     ending at the first blank line or the next heading (e.g. CERTIFICATIONS).
  3. Rewrite src/content/skills.js with those groups, in the same order.
  4. Run `npm run build` to make sure the site still builds.
  5. Commit ONLY src/content/skills.js and push. Cloudflare Pages redeploys pshivak.com.

Usage (from the frontend folder or anywhere):
  python scripts/sync_skills.py                 # show the changes, ask, then update the site
  python scripts/sync_skills.py "path\\to\\file.docx"
  python scripts/sync_skills.py --dry-run       # just show what would change
  python scripts/sync_skills.py --no-push       # update skills.js and build locally; don't commit/push
  python scripts/sync_skills.py --yes           # push without asking (for automation)

Before pushing it lists what changes on the live page (rows/skills added, removed or
reordered, compared with the last commit) and asks "Push these changes?"; anything
but y/yes cancels without changing a file.

The résumé uses short labels ("Programming Lang", "GraphDB"); GROUP_NAMES below turns them
into the website's names. A label not listed there is used as written. ITEM_NAMES fixes the
spelling of individual skills. Edit both freely.

Requirements: git and npm. No Microsoft Word or extra Python packages needed.
"""

from __future__ import annotations

import argparse
import re
import sys
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import NoReturn

from publish_resume import FRONTEND, REPO, newest_docx, run

SKILLS_CONTENT = FRONTEND / "src" / "content" / "skills.js"
SECTION_HEADING = "TECHNICAL SKILLS"

# Résumé label -> website group name.
GROUP_NAMES = {
    "Programming Lang": "Programming Languages",
    "Query Lang": "Query Languages",
    "GraphDB": "Graph Databases",
    "VectorDB": "Vector Databases",
    "RelationalDB": "Relational Databases",
    "IaC": "Infrastructure as Code",
    "Front End Frameworks": "Frontend",
    "Back End Frameworks": "Backend",
}

# Résumé spelling -> website spelling, for individual skills.
ITEM_NAMES = {
    "Typescript": "TypeScript",
    "PostGres": "PostgreSQL",
}

W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"


def log(msg: str) -> None:
    print(f"[skills] {msg}", flush=True)


def fail(msg: str) -> NoReturn:
    print(f"[skills] ERROR: {msg}", file=sys.stderr, flush=True)
    sys.exit(1)


def paragraphs(docx: Path) -> list[str]:
    """Text of every paragraph in the document, in order (tabs kept as \\t)."""
    try:
        with zipfile.ZipFile(docx) as z:
            root = ET.fromstring(z.read("word/document.xml"))
    except (zipfile.BadZipFile, KeyError, OSError) as exc:
        fail(f"Could not read {docx.name}: {exc}")
    out = []
    for p in root.iter(W + "p"):
        parts = []
        for el in p.iter():
            if el.tag == W + "t":
                parts.append(el.text or "")
            elif el.tag == W + "tab":
                parts.append("\t")
            elif el.tag in (W + "br", W + "cr"):
                parts.append(" ")
        out.append("".join(parts).replace("\xa0", " "))
    return out


def clean(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def split_items(text: str) -> list[str]:
    """Split on commas that aren't inside parentheses, so
    'Ensemble Learning (Bagging, Boosting, Stacking)' stays one item."""
    items: list[str] = []
    current: list[str] = []
    depth = 0
    for ch in text:
        if ch == "(":
            depth += 1
        elif ch == ")":
            depth = max(depth - 1, 0)
        if ch == "," and depth == 0:
            items.append("".join(current))
            current = []
        else:
            current.append(ch)
    items.append("".join(current))
    return [ITEM_NAMES.get(c, c) for c in (clean(i) for i in items) if c]


def is_heading(line: str) -> bool:
    letters = re.sub(r"[^A-Za-z]", "", line)
    return bool(letters) and letters.isupper() and ":" not in line


def read_skills(docx: Path) -> list[tuple[str, list[str]]]:
    lines = paragraphs(docx)
    start = next((i for i, t in enumerate(lines) if clean(t).upper() == SECTION_HEADING), None)
    if start is None:
        fail(f"No '{SECTION_HEADING}' heading found in {docx.name}")

    groups: list[tuple[str, list[str]]] = []
    for raw in lines[start + 1:]:
        line = clean(raw)
        if not line:
            if groups:
                break  # blank line ends the section
            continue
        if is_heading(line):
            break
        label, sep, rest = line.partition(":")
        if sep and label.strip():
            name = GROUP_NAMES.get(clean(label), clean(label))
            groups.append((name, split_items(rest)))
        elif groups:
            groups[-1][1].extend(split_items(line))  # wrapped continuation of the previous line
        else:
            fail(f"Unexpected line at the start of {SECTION_HEADING}: {line!r}")

    groups = [(name, items) for name, items in groups if items]
    if not groups:
        fail(f"'{SECTION_HEADING}' in {docx.name} has no 'Label: items' lines")
    return groups


def js_string(s: str) -> str:
    return "'" + s.replace("\\", "\\\\").replace("'", "\\'") + "'"


def render(groups: list[tuple[str, list[str]]], docx: Path) -> str:
    rows = ",\n".join(
        f"  [{js_string(name)}, [{', '.join(js_string(i) for i in items)}]]" for name, items in groups
    )
    return (
        "// Technical Skills page: each row is [group name, [skills...]].\n"
        f"// Generated by scripts/sync_skills.py from {docx.name}; edits here are\n"
        "// overwritten the next time it runs (change the résumé or the script's name maps instead).\n"
        "\n"
        "export const skillGroups = [\n"
        f"{rows}\n"
        "];\n"
    )


def parse_js(text: str) -> list[tuple[str, list[str]]]:
    """Read the groups back out of a skills.js (the format render() writes)."""
    def strings(s: str) -> list[str]:
        return [re.sub(r"\\(.)", r"\1", m) for m in re.findall(r"'((?:[^'\\]|\\.)*)'", s)]

    groups = []
    for row in re.findall(r"^\s*\[(.*)\],?\s*$", text, re.M):
        values = strings(row)
        if values:
            groups.append((values[0], values[1:]))
    return groups


def published_groups() -> list[tuple[str, list[str]]]:
    """Skills as last committed (what the live site shows), falling back to the file on disk."""
    rel = SKILLS_CONTENT.relative_to(REPO).as_posix()
    shown = run(["git", "show", f"HEAD:{rel}"], cwd=REPO, check=False)
    if shown.returncode == 0:
        return parse_js(shown.stdout)
    return parse_js(SKILLS_CONTENT.read_text(encoding="utf-8")) if SKILLS_CONTENT.exists() else []


def describe_changes(old: list[tuple[str, list[str]]], new: list[tuple[str, list[str]]]) -> list[str]:
    """Human-readable list of what changes on the Technical Skills page."""
    old_map, new_map = dict(old), dict(new)
    lines = []
    for name, items in new:
        if name not in old_map:
            lines.append(f"  + New row '{name}': {', '.join(items)}")
            continue
        before = old_map[name]
        added = [i for i in items if i not in before]
        removed = [i for i in before if i not in items]
        if added:
            lines.append(f"  {name}: + {', '.join(added)}")
        if removed:
            lines.append(f"  {name}: - {', '.join(removed)}")
        if not added and not removed and items != before:
            lines.append(f"  {name}: items reordered")
    for name, items in old:
        if name not in new_map:
            lines.append(f"  - Removed row '{name}': {', '.join(items)}")
    common_old = [n for n, _ in old if n in new_map]
    common_new = [n for n, _ in new if n in old_map]
    if common_old != common_new:
        lines.append("  Row order changed to: " + ", ".join(n for n, _ in new))
    return lines


def confirm(question: str) -> bool:
    if not sys.stdin.isatty():
        fail("Can't ask for confirmation (no terminal). Re-run with --yes to push without asking.")
    try:
        return input(f"[skills] {question} [y/N] ").strip().lower() in ("y", "yes")
    except EOFError:
        return False


def main() -> None:
    parser = argparse.ArgumentParser(description="Update the Technical Skills page from the résumé .docx.")
    parser.add_argument("docx", nargs="?", help="Path to a .docx (default: newest in public/Resume/word/)")
    parser.add_argument("--dry-run", action="store_true", help="Show what would change; change nothing")
    parser.add_argument("--no-push", action="store_true", help="Update skills.js and build locally; don't commit or push")
    parser.add_argument("--yes", "-y", action="store_true", help="Push without asking for confirmation")
    args = parser.parse_args()

    docx = Path(args.docx).resolve() if args.docx else newest_docx()
    if not docx.exists() or docx.suffix.lower() != ".docx":
        fail(f"Not a .docx file: {docx}")
    log(f"Reading {docx.name}")

    groups = read_skills(docx)
    new_text = render(groups, docx)
    changes = describe_changes(published_groups(), groups)
    on_disk = SKILLS_CONTENT.read_text(encoding="utf-8") if SKILLS_CONTENT.exists() else ""

    if not changes:
        log("Technical skills on the site already match the résumé. Nothing to push.")
        if on_disk != new_text and not args.dry_run:
            SKILLS_CONTENT.write_text(new_text, encoding="utf-8", newline="\n")
        return

    log("Changes to https://pshivak.com/technical compared with what's published:")
    for line in changes:
        print(line, flush=True)

    if args.dry_run:
        log("--dry-run: nothing written.")
        return
    if not args.no_push and not args.yes and not confirm("Push these changes to the live site?"):
        log("Cancelled. Nothing was changed.")
        return

    SKILLS_CONTENT.write_text(new_text, encoding="utf-8", newline="\n")
    log(f"Updated {SKILLS_CONTENT.relative_to(FRONTEND)}")

    log("Building the site (npm run build)...")
    run(["npm", "run", "build"], cwd=FRONTEND)
    log("Build OK.")
    if args.no_push:
        log("--no-push: done locally. Run without --no-push to publish.")
        return

    rel = str(SKILLS_CONTENT.relative_to(REPO))
    run(["git", "add", "--", rel], cwd=REPO)
    if run(["git", "diff", "--cached", "--quiet", "--", rel], cwd=REPO, check=False).returncode == 0:
        log("Nothing changed compared to what's committed; skipping commit.")
        return
    run(["git", "commit", "-m", f"Update technical skills from {docx.stem}", "--", rel], cwd=REPO)
    log("Pushing to GitHub...")
    run(["git", "push"], cwd=REPO)
    log("Pushed. Cloudflare Pages will update https://pshivak.com/technical in a minute or two.")


if __name__ == "__main__":
    main()
