# Security

Built is a small private app (at most 50 accounts). To report a problem, open a
[private security advisory](https://github.com/saltylvn/built-fitness-tracker/security/advisories/new)
rather than a public issue.

## How it's protected
- **Sign-in:** Google only, through Better Auth. No passwords are stored. Session cookies are
  `HttpOnly`, `Secure` and `SameSite=Lax`; Google's tokens are encrypted at rest.
- **Your data is yours:** every database query is scoped to the signed-in user's id, on the server.
  Every input is validated with Zod, and only exercises on today's plan can be logged.
- **Database:** the app connects as `built_app`, which can read and write rows but can't change
  tables. Schema changes run separately as the owner. All SQL is parameterized.
- **Browser:** Content-Security-Policy (this site's scripts only, no framing, no plugins), HSTS,
  `nosniff`, a strict referrer policy and a locked-down Permissions-Policy. Search engines are
  asked not to index the site.
- **Secrets:** only in `.env.local` (git-ignored) and Vercel's encrypted settings.
- **Supply chain:** CI checks for known vulnerabilities on every PR (`npm audit`); actions are
  pinned to commit SHAs; Dependabot opens weekly update PRs.

## Known trade-offs
- The CSP allows inline scripts (`'unsafe-inline'`) because the page is partly prerendered and a
  per-request nonce can't be added to a prerendered page. No user-written HTML is ever rendered.
- Sessions last 90 days so older users rarely have to sign in again.
