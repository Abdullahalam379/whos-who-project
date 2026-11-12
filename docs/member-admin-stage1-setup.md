# Member and Admin Stage 1 setup

## Required server variables

Set these in local `.env.local` and in the Vercel project's Production and Preview environments before deploying:

| Variable | Purpose |
| --- | --- |
| `BETTER_AUTH_URL` | Canonical app URL (`http://localhost:3000` locally, production host in Vercel) |
| `BETTER_AUTH_SECRET` | Random 32+ byte Better Auth signing/encryption secret; keep private and consistent across instances |
| `TURSO_DATABASE_URL` | Turso libSQL database URL (`libsql://…`) |
| `TURSO_AUTH_TOKEN` | Turso database access token |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth web application credentials |
| `EMAIL_PROVIDER` | `smtp` for Gmail now, or `resend` after the official sender domain is verified |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` | Gmail SMTP: `smtp.gmail.com`, `465`, `true` |
| `SMTP_USER` / `SMTP_PASSWORD` | Gmail address and App Password (store only as a secret) |
| `RESEND_API_KEY` | Optional Resend key for the later provider switch |
| `AUTH_EMAIL_FROM` | Gmail sender now; use an address on the verified official domain after switching to Resend |
| `INITIAL_ADMIN_EMAIL` | `abdullahclass12310@gmail.com` |

Use Google OAuth callback URI `https://YOUR_HOST/api/auth/callback/google` (local: `http://localhost:3001/api/auth/callback/google`). Add the corresponding origins to the Google OAuth client. Verify the sender domain in Resend before switching the provider.

## Initial Admin

The initial Admin email must register or use Google sign-in, verify the email, then open `/admin/bootstrap` and confirm the one-time setup. The endpoint only promotes the signed-in, verified configured email and permanently refuses a second bootstrap once an Admin exists. Normal sign-up cannot set a role.

## Local development

For local-only development, the app creates SQLite tables automatically in `local.db`. Without a configured SMTP/Resend transport in development, auth links are printed to the dev server console; production email delivery fails closed when the selected provider is not configured. Production requests require a Turso URL to avoid ephemeral Vercel filesystem persistence. Change only `EMAIL_PROVIDER` and its matching credentials to switch transports later.

Generate secrets with a cryptographically secure generator (for example, `openssl rand -base64 48`). Never commit `.env.local` or place secret values in `NEXT_PUBLIC_*` variables.
