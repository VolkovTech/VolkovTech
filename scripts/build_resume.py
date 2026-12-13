#!/usr/bin/env python3
"""Generate the static resume PDF using local Chrome; no Python packages needed."""
from pathlib import Path
import os
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / 'volkov.tech'
OUTPUT = SITE / 'cv_andrey_volkov.pdf'


def find_browser():
    candidates = [
        os.environ.get('CHROME_BIN'),
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        shutil.which('google-chrome'),
        shutil.which('chromium'),
        shutil.which('chromium-browser'),
    ]
    for candidate in candidates:
        if candidate and Path(candidate).is_file():
            return str(candidate)
    raise RuntimeError('Install Google Chrome, or set CHROME_BIN to your Chrome/Chromium executable.')


def main():
    browser = find_browser()
    # Use a temporary profile so your normal browser stays untouched. Only
    # replace the published file after Chrome has produced a valid PDF.
    with tempfile.TemporaryDirectory(prefix='volkov-resume-') as work:
        work = Path(work)
        pdf = work / 'resume.pdf'
        result = subprocess.run([
            browser, '--headless', '--disable-gpu', '--no-first-run',
            '--no-default-browser-check', '--disable-background-networking',
            '--host-resolver-rules=MAP * ~NOTFOUND',
            '--no-pdf-header-footer',
            f'--user-data-dir={work / "profile"}',
            f'--print-to-pdf={pdf}',
            (SITE / 'index.html').as_uri(),
        ], capture_output=True, text=True, timeout=60)
        if result.returncode or not pdf.exists():
            raise RuntimeError(f'Chrome could not generate the PDF.\n{result.stderr[-2000:]}')
        data = pdf.read_bytes()
        if not data.startswith(b'%PDF-') or len(data) < 1000:
            raise RuntimeError('Chrome produced an invalid PDF; the existing resume was kept.')
        # Write alongside the destination for an atomic replacement.
        staged = OUTPUT.with_suffix('.pdf.tmp')
        try:
            staged.write_bytes(data)
            staged.replace(OUTPUT)
        finally:
            staged.unlink(missing_ok=True)
    print(f'Updated {OUTPUT.relative_to(ROOT)}')
    print('Ready to download from your website. Deploy this PDF with the site.')


if __name__ == '__main__':
    try:
        main()
    except (RuntimeError, OSError, subprocess.TimeoutExpired) as error:
        print(f'PDF generation failed: {error}', file=sys.stderr)
        sys.exit(1)
