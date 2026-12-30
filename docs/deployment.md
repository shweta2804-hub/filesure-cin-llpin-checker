# Deployment

## Deployment target

- Production URL (existing project): https://filesure-cin-llpin-checker-two.vercel.app
- GitHub repository: https://github.com/shweta2804-hub/filesure-cin-llpin-checker
- Branch: `master`

## Build configuration (Vercel auto-detection)

- Framework preset: Vite (auto-detected; also declared in `vercel.json`)
- Install command: `npm ci` (requires committed `package-lock.json`)
- Build command: `npm run build`
- Output directory: `dist`
- Node version: >=20 (declared in `package.json` `engines`)
- Environment variables: none required
- SPA routing: not required; the app uses in-page anchor navigation only

`vercel.json` (committed, not yet deployed) declares the framework preset, build command, output directory, and security headers:

```json
{
  "framework": "Vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()" }
      ]
    }
  ]
}
```

## Content-Security-Policy

CSP is delivered through a single `<meta http-equiv="Content-Security-Policy">` tag in `index.html`:

```
default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';
img-src 'self' data:; font-src 'self' data:; connect-src 'self';
object-src 'none'; base-uri 'self'; frame-ancestors 'none'
```

`frame-ancestors` is ignored by browsers when CSP is delivered via `<meta>`, so clickjacking protection on production is provided by `X-Frame-Options: DENY` from `vercel.json`.

## Vercel Analytics / Speed Insights

The repository contains no analytics code and `index.html` loads no analytics scripts. Whether Vercel Analytics or Speed Insights is enabled is a Vercel project-dashboard setting and cannot be confirmed from the repository.

- If **disabled**: privacy copy stating "The application does not use analytics or advertising trackers" is accurate.
- If **enabled**: update the privacy panel and `docs/final-release-report.md` before publication, and allow-list `https://va.vercel-scripts.com` in `script-src` if the CSP header is ever moved to an HTTP response header.

## Steps to deploy

1. Locally, run `npm ci`, `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test`, and `npm run build`. Confirm `dist/index.html` and `dist/assets/` exist.
2. Commit the intended implementation and documentation to `master` (only after explicit user approval; see Phase 7 summary).
3. Push `master` to `origin`.
4. In the Vercel dashboard, import `https://github.com/shweta2804-hub/filesure-cin-llpin-checker`, connect the `master` branch.
5. Confirm the detected settings: Vite preset, build command `npm run build`, output directory `dist`.
6. Create a **Preview** deployment first. Open the preview URL and run the smoke test (Phase 9 subset: load, single validation, bulk validation, CSV import, analytics, report, print, privacy).
7. Only after the preview smoke test passes and the user gives explicit approval, promote to Production in the Vercel dashboard.
8. Open the production URL and repeat the smoke test. Confirm the deployed version matches the approved GitHub commit.
9. Record the production URL and deployment ID in the release note.

## Rollback

Rollback is performed in the Vercel dashboard by promoting the previous production deployment. No database migration is required because the application is frontend-only.

## Do not

- Do not force-push or overwrite remote history.
- Do not modify production settings (environment variables, domains, analytics) without explicit approval.
- Do not deploy to production directly from the local machine without a preview smoke test.
