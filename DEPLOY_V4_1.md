# Advancerex V4.1 — resolve "old website code" on Render

## The packaging/deployment problem

The prior V4 ZIP included React/Vite source and the Product Manager (`src/App.jsx`), but **did not include compiled `dist` assets**. If you uploaded that ZIP to static hosting, or updated the old Render Static Site without building and switching to the new service, you would still see the old pages. V4.1 detects a stale build and provides version endpoints.

## Best path: ONE Render Web Service (website + Node API)

1. Download V4.1 ZIP and extract it. Your Git repo's **root** must contain `package.json`, `render.yaml`, `index.html`, `src/`, `server/`, `public/` and `scripts/`. Do NOT push only an old `dist/` folder or nest the project under an unexpected extra directory.
2. Push the extracted files to a NEW commit on GitHub.
3. **Create a new Render Web Service** using that repository, not a Render Static Site. Render Static Sites do not run your Node API or MongoDB-backed CMS. If the old domain currently points at a Static Site, move the custom domain to the new Web Service only after the new service works.
4. Service runtime: Node.js. Root Directory: blank if `package.json` is at repo root (or the exact project directory if nested).
5. Build command: `npm install --include=dev && npm run build`
6. Start command: `npm start`
7. Set environment variables: `MONGODB_URI`, `MONGODB_DB=ADVANCEREX_WEBSITE`, `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET` (32+ chars), `NODE_ENV=production`, `SERVE_FRONTEND=true`, SMTP settings for contact.
8. Generate admin hash on your computer: `npm run hash:admin -- "YOUR_STRONG_PASSWORD"` and put the output (not plaintext) in `ADMIN_PASSWORD_HASH`. Never share secrets or commit `.env`.
9. Deploy the latest commit, disable old static service only after validation. If necessary use Render **Clear build cache & deploy**.

## Verify the NEW service

- `https://YOUR-RENDER-WEB-SERVICE.onrender.com/api/health` → `version: "4.1.0"`
- `https://YOUR-RENDER-WEB-SERVICE.onrender.com/api/version` → `feature: "product-manager-mongodb"`
- `https://YOUR-RENDER-WEB-SERVICE.onrender.com/build-info.json` → `version: "4.1.0"`, plus `builtAt`
- `https://YOUR-RENDER-WEB-SERVICE.onrender.com/admin` → Product Manager sign-in **V4.1**
- `https://YOUR-RENDER-WEB-SERVICE.onrender.com/api/site/products` → JSON array of the four product statuses

If the API health or build-info routes return 404, you are looking at the old service, wrong Git repository/root, or a stale deployment. Do not troubleshoot the Admin UI until the version endpoints both return 4.1.0.

## Test the product controls

1. Log into `/admin` using configured `ADMIN_EMAIL` and the original password you used to generate its hash.
2. For Grid Provider, set URL to a real HTTPS page you own and status to Live; save.
3. Refresh `/api/site/products` and verify `grid-provider` is `live` with the URL.
4. Visit `/products/grid-provider` and verify the launch link. Then change back to Coming Soon if needed.
5. Check the Contact form. SMTP on ports 465/587 requires a paid Render Web Service; verify your sending mailbox and secrets.

## Alternate split deployment

Use `render.split.yaml` to deploy the Vite frontend as a Render Static Site and the Node API as a separate Web Service. The Static Site requires the build-time variable `VITE_SITE_API_URL=https://API-SERVICE.onrender.com` and the API requires `CORS_ORIGIN=https://STATIC-DOMAIN`. Set `SERVE_FRONTEND=false` on the API Web Service. This option has two deployments and requires additional CORS/URL configuration.

## Why the site may still look the same

V4 was primarily an **admin/CMS/backend enhancement**, not a redesign. The homepage keeps the previous dark/light visual identity. The new interface is at `/admin`, not in the public navigation header. V4.1 additionally links to Product Manager in the footer.

## Important caveat

The source passes syntax and unit tests here. Dependency installation and a live Vite production build could not be completed in this offline authoring environment; Render's build step must complete and the included `verify-dist` script will reject bundles without the Product Manager.
