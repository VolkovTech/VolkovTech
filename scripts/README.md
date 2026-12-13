## Updating the website and resume

The website is the source for the downloadable resume. Edit the content in
`volkov.tech/index.html`; print-specific formatting lives in the `@media print`
section of `volkov.tech/main.css`.

After an update, run this from the repository folder:

```sh
python3 scripts/build_resume.py
```

This replaces `volkov.tech/cv_andrey_volkov.pdf` with a PDF of the current site,
expands every resume section, and omits the browser's date, URL and page headers.
The website's **Download resume PDF** link serves that static file directly.
Deploy the updated HTML, CSS, JavaScript and PDF together.

Requires Python 3.8+ and Google Chrome (already installed on this Mac). No server,
Python packages, or print-dialog settings are needed. The script also detects
Chrome/Chromium on Linux; use `CHROME_BIN` for a custom browser executable path.
If generation fails, the previous PDF is kept.
