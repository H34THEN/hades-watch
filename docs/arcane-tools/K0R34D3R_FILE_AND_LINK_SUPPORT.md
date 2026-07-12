# K0R34D3R — File and Link Support

## PDF

- Max 10 MB
- Server extraction via `pdf-parse`
- Scanned/image-only PDFs fail with friendly message (no OCR in MVP)
- Optional file retained on save (`storageKey`)

## EPUB

- Max 20 MB
- Spine HTML stripped to plain text via `sanitize-html`
- Chapter breaks preserved as paragraph gaps

## Article links

- http/https only
- Blocks localhost, private IPs, internal hostnames
- DNS resolution checked before fetch
- Max 5 MB response, 10s timeout, limited redirects
- Extraction tries `<article>`, `<main>`, role=main, then `<body>`
- Failure copy allows manual paste fallback
- No paywall bypass, no user cookies

## Limits

- Extracted text max 500,000 characters per item
- Article extracted text max 200,000 characters

## Storage env

```
K0R34D3R_UPLOAD_DIR=/var/lib/hades-watch/k0r34d3r
```

Dev default: `./storage/uploads/k0r34d3r`
