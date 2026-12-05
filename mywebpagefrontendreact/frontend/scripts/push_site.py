"""Publish every local change to https://pshivak.com (what "push it" does).

Steps:
  1. List every changed, new and deleted file in the repo.
  2. Stop if anything looks like a secret (.env, keys, credentials) or is very large.
  3. Run `npm run build` and `npm test`; stop if either fails.
  4. Show the files and ask "Push these changes?" (skip with --yes).
  5. Commit everything with your message and push to GitHub.
  6. Wait until Cloudflare Pages is serving exactly the build from step 3.

Usage (from the repo root, the frontend folder, or anywhere):
  python mywebpagefrontendreact\\frontend\\scripts\\push_site.py
  python mywebpagefrontendreact\\frontend\\scripts\\push_site.py -m "Fix typo on About page"
  python mywebpagefrontendreact\\frontend\\scripts\\push_site.py --yes      # don't ask
  python mywebpagefrontendreact\\frontend\\scripts\\push_site.py --no-wait  # don't wait for the deploy

Without -m it asks for a commit message (Enter accepts a suggested one).
Requirements: git and npm. No extra Python packages.
"""

from __future__ import annotations

import argparse
import re
import sys
import time
import urllib.request
from pathlib import Path
from typing import NoReturn

from publish_resume import FRONTEND, REPO, SITE, run

ASSET_PATTERN = re.compile(r"assets/index-[\w-]+\.js")
SECRET_PATTERN = re.compile(
    r"(^|/)(\.env(\..*)?|.*\.(pem|key|pfx|p12)|id_rsa.*|credentials.*\.json|secrets?\..*|settings\.local\.json)$",
    re.I,
)
MAX_FILE_MB = 25  # Cloudflare Pages rejects files over 25 MiB


def log(msg: str) -> None:
    print(f"[push] {msg}", flush=True)


def fail(msg: str) -> NoReturn:
    print(f"[push] ERROR: {msg}", file=sys.stderr, flush=True)
    sys.exit(1)


def changed_files() -> list[tuple[str, str]]:
    """(status, path) for every change git would commit with `git add -A`."""
    out = run(["git", "-c", "core.quotepath=off", "status", "--porcelain", "-uall"], cwd=REPO).stdout
    files = []
    for line in out.splitlines():
        status, path = line[:2].strip() or "?", line[3:]
        if " -> " in path:  # rename: "old -> new"
            path = path.split(" -> ", 1)[1]
        files.append((status, path.strip('"')))
    return files


def check_safe(files: list[tuple[str, str]]) -> None:
    problems = []
    for status, path in files:
        if SECRET_PATTERN.search(path):
            problems.append(f"{path} looks like a secret; add it to .gitignore instead of pushing it")
        full = REPO / path
        if status != "D" and full.is_file() and full.stat().st_size > MAX_FILE_MB * 1024 * 1024:
            problems.append(f"{path} is over {MAX_FILE_MB} MB; Cloudflare Pages can't serve it")
    if problems:
        fail("Not pushing:\n  " + "\n  ".join(problems))


def describe(files: list[tuple[str, str]]) -> None:
    names = {"M": "changed", "A": "new", "?": "new", "??": "new", "D": "deleted", "R": "renamed"}
    log("Files to push:")
    for status, path in files:
        print(f"  {names.get(status[0], status):8} {path}", flush=True)


def suggested_message(files: list[tuple[str, str]]) -> str:
    stems = sorted({Path(p).stem for _, p in files})
    shown = ", ".join(stems[:4]) + (f" and {len(stems) - 4} more" if len(stems) > 4 else "")
    return f"Update {shown}"


def ask(prompt: str) -> str:
    if not sys.stdin.isatty():
        fail("Can't ask (no terminal). Re-run with --yes and -m \"message\".")
    try:
        return input(f"[push] {prompt}").strip()
    except EOFError:
        return ""


def built_asset() -> str:
    match = ASSET_PATTERN.search((FRONTEND / "dist" / "index.html").read_text(encoding="utf-8"))
    if not match:
        fail("Couldn't find the built JavaScript file in dist/index.html")
    return match.group(0)


def live_asset() -> str | None:
    # Cloudflare blocks Python's default user agent, so send a browser one.
    req = urllib.request.Request(f"{SITE}/?nocache={time.time_ns()}", headers={"User-Agent": "Mozilla/5.0 (push_site.py)"})
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            match = ASSET_PATTERN.search(resp.read().decode("utf-8", "replace"))
            return match.group(0) if match else None
    except Exception as exc:
        log(f"  (couldn't reach {SITE}: {exc})")
        return None


def wait_for_deploy(want: str, timeout: int = 600) -> None:
    log(f"Waiting for Cloudflare Pages to deploy (usually 1-3 minutes; up to {timeout // 60})...")
    start = time.time()
    next_note = start + 30
    while time.time() - start < timeout:
        if live_asset() == want:
            log(f"Live! {SITE} is serving the new version ({int(time.time() - start)}s).")
            return
        if time.time() >= next_note:
            log(f"  still deploying... {int(time.time() - start)}s")
            next_note += 30
        time.sleep(10)
    log("Not live yet. Check the Cloudflare Pages dashboard for the build log.")


def main() -> None:
    parser = argparse.ArgumentParser(description="Build, test, commit and push all changes, then wait for pshivak.com to update.")
    parser.add_argument("-m", "--message", help="Commit message (asked for if omitted)")
    parser.add_argument("--yes", "-y", action="store_true", help="Don't ask for confirmation")
    parser.add_argument("--no-wait", action="store_true", help="Don't wait for the live site to update")
    args = parser.parse_args()

    files = changed_files()
    if not files:
        log("Nothing to push: no changes since the last commit.")
        return
    check_safe(files)

    log("Building the site (npm run build)...")
    run(["npm", "run", "build"], cwd=FRONTEND)
    log("Running tests (npm test)...")
    run(["npm", "test"], cwd=FRONTEND)
    log("Build and tests OK.")
    want = built_asset()
    site_changes = live_asset() != want

    describe(files)
    if not site_changes:
        log("(These changes don't alter the website's code, e.g. scripts/docs/images only.)")

    message = args.message
    if not message:
        default = suggested_message(files)
        message = default if args.yes else (ask(f"Commit message [{default}]: ") or default)
    if not args.yes and ask("Push these changes to GitHub and the live site? [y/N] ").lower() not in ("y", "yes"):
        log("Cancelled. Nothing was committed or pushed.")
        return

    run(["git", "add", "-A"], cwd=REPO)
    commit = run(["git", "commit", "-F", "-"], cwd=REPO, check=False, input=f"{message}\n")
    if commit.returncode != 0:
        fail(f"git commit failed:\n{commit.stdout}\n{commit.stderr}")
    log("Pushing to GitHub...")
    pushed = run(["git", "push"], cwd=REPO, check=False)
    if pushed.returncode != 0:
        fail(
            "git push failed (your commit is saved locally). If GitHub has newer commits, run\n"
            f"  git pull --rebase\nthen this script again.\n{pushed.stderr}"
        )
    log("Pushed.")

    if args.no_wait:
        log("--no-wait: Cloudflare Pages will deploy in a minute or two.")
    elif site_changes:
        wait_for_deploy(want)
    else:
        log("Website code unchanged, so there's nothing new to wait for. Files in public/ update with the deploy.")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        log("Stopped.")
