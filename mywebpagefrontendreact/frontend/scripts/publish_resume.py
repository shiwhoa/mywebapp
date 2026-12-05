"""Convert the résumé Word file to PDF and publish it to https://pshivak.com/resume.

Steps:
  1. Pick the newest .docx in public/Resume/word/ (or the file you pass in).
  2. Convert it to PDF with Microsoft Word, into public/Resume/pdf/ (same base name).
  3. Point src/content/resume.js at that PDF if the file name changed.
  4. Run `npm run build` to make sure the site still builds.
  5. Commit ONLY the résumé files (and content/resume.js if it changed) and push to GitHub.
     Cloudflare Pages then redeploys pshivak.com automatically.
  6. Wait for the deploy and confirm the live site serves the new PDF.

Usage (from the frontend folder or anywhere):
  python scripts/publish_resume.py                 # publish the newest .docx once
  python scripts/publish_resume.py "path\\to\\file.docx"
  python scripts/publish_resume.py --watch         # keep running; publish whenever a .docx is added/changed
  python scripts/publish_resume.py --no-push       # convert + update the page locally, don't commit/push
  python scripts/publish_resume.py --force         # redo even if the .docx hasn't changed since last publish

Requirements: Windows with Microsoft Word installed, git, npm. No extra Python packages.
"""

from __future__ import annotations

import argparse
import hashlib
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.parse
import urllib.request
from pathlib import Path
from typing import NoReturn

FRONTEND = Path(__file__).resolve().parent.parent
REPO = FRONTEND.parent.parent
WORD_DIR = FRONTEND / "public" / "Resume" / "word"
PDF_DIR = FRONTEND / "public" / "Resume" / "pdf"
RESUME_CONTENT = FRONTEND / "src" / "content" / "resume.js"
SITE = "https://pshivak.com"
RESUME_URL_PATTERN = re.compile(r"(pdf: ')([^']*)(')")


def log(msg: str) -> None:
    print(f"[resume] {msg}", flush=True)


def fail(msg: str) -> NoReturn:
    print(f"[resume] ERROR: {msg}", file=sys.stderr, flush=True)
    sys.exit(1)


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def newest_docx() -> Path:
    # Ignore Word's temporary lock files (~$name.docx).
    docs = [p for p in WORD_DIR.glob("*.docx") if not p.name.startswith("~$")]
    if not docs:
        fail(f"No .docx files found in {WORD_DIR}")
    return max(docs, key=lambda p: p.stat().st_mtime)


def wait_until_stable(path: Path, seconds: float = 2.0, timeout: float = 60.0) -> None:
    """Wait until a file stops changing size (e.g. still being copied or saved)."""
    deadline = time.time() + timeout
    last = -1
    while time.time() < deadline:
        size = path.stat().st_size
        if size == last and size > 0:
            return
        last = size
        time.sleep(seconds)


def convert_to_pdf(docx: Path) -> Path:
    """Export docx -> PDF using Word via PowerShell COM. Returns the PDF path in PDF_DIR."""
    PDF_DIR.mkdir(parents=True, exist_ok=True)
    target = PDF_DIR / (docx.stem + ".pdf")
    tmp = Path(tempfile.gettempdir()) / f"resume-export-{os.getpid()}.pdf"

    # Paths go through environment variables so spaces/quotes never break the command.
    ps = r"""
$ErrorActionPreference = 'Stop'
$w = New-Object -ComObject Word.Application
$w.Visible = $false
$w.DisplayAlerts = 0
try {
    $d = $w.Documents.Open($env:RESUME_SRC, $false, $true)   # ConfirmConversions=false, ReadOnly=true
    $d.ExportAsFixedFormat($env:RESUME_TMP, 17)               # 17 = wdExportFormatPDF
    $d.Close(0)
} finally {
    $w.Quit()
}
"""
    env = {**os.environ, "RESUME_SRC": str(docx), "RESUME_TMP": str(tmp)}
    log(f"Converting '{docx.name}' with Microsoft Word...")
    result = subprocess.run(
        ["powershell", "-NoProfile", "-NonInteractive", "-Command", ps],
        env=env, capture_output=True, text=True,
    )
    if result.returncode != 0 or not tmp.exists():
        fail("Word could not convert the file. Is Microsoft Word installed?\n" + result.stderr.strip())

    # Copy into place; retry if the old PDF is open in a viewer.
    for attempt in range(1, 31):
        try:
            shutil.copyfile(tmp, target)
            break
        except PermissionError:
            if attempt == 1:
                log(f"'{target.name}' is open in another program. Close it; retrying for up to 60s...")
            time.sleep(2)
    else:
        fail(f"Could not write {target} because it is still open in another program.")
    tmp.unlink(missing_ok=True)
    log(f"PDF written: {target.relative_to(FRONTEND)}")
    return target


def pdf_url(pdf: Path) -> str:
    """Site path of the PDF plus a content-hash version, so every new résumé gets a new
    URL and Cloudflare's edge cache (4 h) or a browser cache can never serve an old copy."""
    return "/" + pdf.relative_to(FRONTEND / "public").as_posix() + "?v=" + sha256(pdf)[:8]


def point_page_at(pdf: Path) -> bool:
    """Update `pdf` in content/resume.js to the new PDF. Returns True if the file changed."""
    url = pdf_url(pdf)
    text = RESUME_CONTENT.read_text(encoding="utf-8")
    match = RESUME_URL_PATTERN.search(text)
    if not match:
        fail(f"Could not find `pdf: '...'` in {RESUME_CONTENT}")
    if match.group(2) == url:
        return False
    RESUME_CONTENT.write_text(RESUME_URL_PATTERN.sub(lambda m: m.group(1) + url + m.group(3), text, count=1), encoding="utf-8")
    log(f"Resume page now points to {url}")
    return True


def run(cmd: list[str], cwd: Path, check: bool = True, input: str | None = None) -> subprocess.CompletedProcess:
    result = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, encoding="utf-8", errors="replace",
                            input=input, shell=(os.name == "nt" and cmd[0] == "npm"))
    if check and result.returncode != 0:
        fail(f"`{' '.join(cmd)}` failed:\n{result.stdout}\n{result.stderr}")
    return result


def build_site() -> None:
    log("Building the site (npm run build)...")
    run(["npm", "run", "build"], cwd=FRONTEND)
    log("Build OK.")


def commit_and_push(docx: Path, pdf: Path, page_changed: bool) -> bool:
    """Stage only the résumé files; commit and push. Returns False if nothing changed."""
    files = [docx, pdf] + ([RESUME_CONTENT] if page_changed else [])
    rel = [str(f.relative_to(REPO)) for f in files]
    run(["git", "add", "--", *rel], cwd=REPO)
    staged = run(["git", "diff", "--cached", "--quiet", "--", *rel], cwd=REPO, check=False)
    if staged.returncode == 0:
        log("Nothing changed compared to the published résumé; skipping commit.")
        return False
    run(["git", "commit", "-m", f"Update résumé: {docx.stem}", "--", *rel], cwd=REPO)
    log("Pushing to GitHub...")
    run(["git", "push"], cwd=REPO)
    log("Pushed. Cloudflare Pages is deploying...")
    return True


def verify_live(pdf: Path, timeout: int = 420) -> None:
    """Poll the live site until it serves the new PDF (byte-for-byte)."""
    # Fetch the exact (versioned) URL the Resume page uses.
    url = SITE + urllib.parse.quote(pdf_url(pdf), safe="/?=")
    want = sha256(pdf)
    # Cloudflare blocks Python's default "Python-urllib" user agent with 403, so send a browser one.
    headers = {"User-Agent": "Mozilla/5.0 (publish_resume.py)", "Cache-Control": "no-cache"}
    deadline = time.time() + timeout
    last = "no response yet"
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=20) as resp:
                if hashlib.sha256(resp.read()).hexdigest() == want:
                    log(f"Live! {SITE}/resume now shows the new résumé.")
                    return
                last = "site still serves the previous PDF (deploy in progress)"
        except Exception as exc:  # keep polling, but remember why
            last = str(exc)
        time.sleep(15)
    log(f"Not live after {timeout // 60} min (last check: {last}). Check the Cloudflare dashboard.")


def already_published(docx: Path) -> bool:
    """True if this .docx is committed, unchanged, and already has its PDF."""
    status = run(["git", "status", "--porcelain", "--", str(docx.relative_to(REPO))], cwd=REPO, check=False)
    tracked = run(["git", "ls-files", "--error-unmatch", "--", str(docx.relative_to(REPO))], cwd=REPO, check=False)
    return tracked.returncode == 0 and status.stdout.strip() == "" and (PDF_DIR / (docx.stem + ".pdf")).exists()


def publish(docx: Path, push: bool, force: bool = False) -> None:
    wait_until_stable(docx)
    # Word stamps the time into every PDF, so re-exporting an unchanged .docx would
    # still look like a change. Skip unless the Word file is new/edited or --force.
    if not force and already_published(docx):
        log(f"'{docx.name}' hasn't changed since it was last published. Nothing to do (use --force to redo).")
        return
    pdf = convert_to_pdf(docx)
    page_changed = point_page_at(pdf)
    build_site()
    if not push:
        log("--no-push: done locally. Run without --no-push to publish.")
        return
    if commit_and_push(docx, pdf, page_changed):
        verify_live(pdf)


def watch(push: bool, interval: float) -> None:
    log(f"Watching {WORD_DIR} for new or updated .docx files (Ctrl+C to stop)...")

    def snapshot() -> dict[Path, float]:
        return {p: p.stat().st_mtime for p in WORD_DIR.glob("*.docx") if not p.name.startswith("~$")}

    seen = snapshot()
    while True:
        time.sleep(interval)
        current = snapshot()
        changed = [p for p, m in current.items() if seen.get(p) != m]
        seen = current
        if changed:
            newest = max(changed, key=lambda p: current[p])
            log(f"Detected '{newest.name}'.")
            try:
                publish(newest, push)
            except SystemExit:
                log("Publish failed; still watching.")
            seen = snapshot()  # ignore changes made while publishing


def main() -> None:
    parser = argparse.ArgumentParser(description="Convert the résumé .docx to PDF and publish it to pshivak.com/resume.")
    parser.add_argument("docx", nargs="?", help="Path to a .docx (default: newest in public/Resume/word/)")
    parser.add_argument("--watch", action="store_true", help="Keep running and publish whenever a .docx is added or changed")
    parser.add_argument("--no-push", action="store_true", help="Convert and update locally only; don't commit or push")
    parser.add_argument("--interval", type=float, default=5, help="Seconds between folder checks in --watch mode (default 5)")
    parser.add_argument("--force", action="store_true", help="Re-convert and publish even if the .docx hasn't changed")
    args = parser.parse_args()

    if args.watch:
        watch(push=not args.no_push, interval=args.interval)
        return
    docx = Path(args.docx).resolve() if args.docx else newest_docx()
    if not docx.exists() or docx.suffix.lower() != ".docx":
        fail(f"Not a .docx file: {docx}")
    publish(docx, push=not args.no_push, force=args.force)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        log("Stopped.")
