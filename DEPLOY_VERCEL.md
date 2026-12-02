# Advancerex V4.1 — Vercel deployment

This package is prepared for a single Vercel project:

- Vite/React is built into `dist/` and served by Vercel's CDN.
- `/api/*` is routed to the Express application through `api/index.js`.
- MongoDB uses a cached, lazy connection suitable for Vercel Functions.
- Gmail SMTP is awaited inside the contact function before a response is returned.

## 1. Prepare Gmail SMTP

1. Turn on 2-Step Verification for the sending Google account.
2. Create a Google App Password named `Advancerex Vercel`.
3. Save the generated 16-character password securely. Use it as `SMTP_PASSWORD`, not the normal Google password.
4. Keep `MAIL_FROM` equal to `SMTP_USER` unless the account has a verified Gmail “Send mail as” alias.

Use port `465` with implicit TLS. Vercel blocks SMTP port `25`, but does not block `465` or `587`.

## 2. Prepare MongoDB Atlas

1. Create or select the Atlas cluster.
2. Create a dedicated database user with a unique password.
3. Configure Atlas Network Access so the Vercel Function can connect.
4. Copy the `mongodb+srv://...` connection string and URL-encode special characters in the username or password.

If you temporarily allow `0.0.0.0/0`, compensate with a strong dedicated database credential, least-privilege access, TLS, and strict protection of `MONGODB_URI`.

## 3. Generate the administrator password hash

From the extracted project root:

```bash
npm install
npm run hash:admin -- "YOUR_STRONG_ADMIN_PASSWORD"
```

Copy only the generated hash into Vercel. The original password is what you will enter at `/admin`.

## 4. Push the project to Git

The repository root must directly contain `package.json`, `vercel.json`, `api/`, `server/`, `src/`, `public/` and `scripts/`.

Before pushing:

```bash
npm ci
npm run check
npm run build
```

Never commit `.env`, Gmail App Passwords, MongoDB credentials, administrator secrets or password hashes to a public repository.

## 5. Import into Vercel

1. Open Vercel and select **Add New → Project**.
2. Import the Git repository.
3. Keep **Root Directory** blank when `package.json` is at the repository root.
4. Vercel should detect **Vite**.
5. Build command: `npm run build`.
6. Output directory: `dist`.
7. Node.js version: `22.x`.

The committed `vercel.json` already configures the API routing, SPA deep-link fallback, function duration and security headers.

## 6. Add Vercel environment variables

Add these in **Project → Settings → Environment Variables**. Apply them to Production and to Preview if you want preview deployments to use the backend.

```env
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB=ADVANCEREX_WEBSITE

ADMIN_EMAIL=your-admin@example.com
ADMIN_PASSWORD_HASH=PASTE_THE_GENERATED_HASH
ADMIN_SESSION_SECRET=GENERATE_A_RANDOM_SECRET_AT_LEAST_32_CHARACTERS

SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=your-gmail-address@gmail.com
SMTP_PASSWORD=YOUR_16_CHARACTER_GOOGLE_APP_PASSWORD
MAIL_FROM=Advancerex Website <your-gmail-address@gmail.com>
INQUIRY_TO=where-enquiries-should-arrive@example.com

VITE_CONTACT_EMAIL=optional-public-address@example.com
```

`VITE_CONTACT_EMAIL` is optional and public. Do not use a `VITE_` prefix for passwords, connection strings, hashes or secrets.

Do not add `PORT`, `SERVE_FRONTEND` or `CORS_ORIGIN` for this same-domain Vercel deployment.

## 7. Deploy and verify

Deploy the latest commit, then open these URLs on the Vercel domain:

- `/api/health` → application responds and reports version `4.1.0`.
- `/api/ready` → MongoDB is connected.
- `/api/version` → feature is `product-manager-mongodb`.
- `/build-info.json` → compiled website reports version `4.1.0`.
- `/api/site/products` → returns the product feed.
- `/admin` → opens the Product Manager sign-in.

Log into `/admin`, update one test product, refresh `/api/site/products`, and confirm the value persists.

Finally, submit the public contact form and confirm the message reaches `INQUIRY_TO`. Check **Vercel → Project → Logs** if it fails.

## Gmail troubleshooting

- `535` or “Username and Password not accepted”: use a Google App Password and confirm `SMTP_USER` is the full Gmail address.
- “Application-specific password required”: 2-Step Verification/App Password setup is incomplete.
- Timeout: confirm port `465`, redeploy after changing variables, and review the Vercel Function logs.
- Sender rejected or rewritten: make `MAIL_FROM` match `SMTP_USER` or use a verified Gmail alias.

## Custom domain

After the Vercel URL passes every check, add the production domain under **Project → Settings → Domains**. Update DNS using the records Vercel displays, then retest `/admin`, `/api/ready` and the contact form on the custom domain.
