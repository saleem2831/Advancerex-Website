# Advancerex Product Manager update

## What changed
The original project already had /admin, login and MongoDB persistence for status and URLs, but only supported four hardcoded products. This update supports adding future products, editing names/category/summaries/descriptions/highlights/colors, and changing Coming soon to Live with an HTTPS destination. New products appear in product lists, navigation, footer, contact options and a generated detail page. Existing product-specific illustrations and benefits remain intact.

## Run locally
1. Install Node.js 20 or newer and run `npm ci` in this folder.
2. Copy `.env.example` to `.env`. Supply your MongoDB URI/database, ADMIN_EMAIL, ADMIN_PASSWORD_HASH and ADMIN_SESSION_SECRET (at least 32 random characters). Preserve your existing deployment's SMTP and public URL settings.
3. Generate your password hash with `npm run hash:admin -- "YOUR_PASSWORD_AT_LEAST_12_CHARACTERS"`. Use a private terminal; command arguments may be retained in shell history. Set the resulting hash in ADMIN_PASSWORD_HASH.
4. Run `npm run dev`. It starts both the Node API on port 5000 and Vite on port 5173 in the same terminal.
5. Open http://localhost:5173/admin and sign in.

If port 5000 shows `ECONNREFUSED`, the API did not start. Read the startup message in the terminal; it will identify a missing `.env` setting or a MongoDB connection problem. For a production-style local run, use `npm run build`, then `npm start`, and open http://localhost:5000/admin.

## Deploy
Deploy the whole project as a Node web service, with `npm ci && npm run build` as the build command and `npm start` as the start command. Keep your existing environment variables and MongoDB database. Existing records are preserved; new fields are added when saved. A static-only upload of dist cannot run the admin API. For a split frontend/API deployment, preserve VITE_SITE_API_URL and CORS_ORIGIN as described in DEPLOY_V4_1.md.

## Use
- Open /admin and sign in using your configured administrator account.
- To launch an existing product: enter its full https:// URL, select Live, and Save changes.
- To add a product: click Add product, choose a unique permanent lowercase slug (for example claims-assistant), fill in name/category/summary/description, optionally add highlights and select a color. Choose Coming soon or Live and save.
- Coming-soon products are publicly visible but have no Launch button. Live products require an HTTPS URL.
- Existing browser tabs refresh product data within 60 seconds. The admin browser refreshes the public catalog immediately after saving.
- Slugs remain fixed after creation so existing links remain valid.
- Each product is saved separately; unsaved edits on other cards are retained.

## Validation and limitations
Automated checks cover JSX parsing, server syntax, password/token behavior, product field/URL validation, and inclusion of new products in the public feed. The production bundle is rebuilt and verified. No live deployment or real MongoDB/SMTP end-to-end test was performed in this environment. Test creation, login and persistence on your staging server before production rollout.

No deletion, file/image uploads or multi-administrator account management is included. Existing products retain their original detailed benefit/workflow sections; newly added products use their description and highlights with a generic illustration.

The original ZIP contained a private .env file. It is deliberately excluded from this package, along with node_modules. Keep credentials only in your deployment environment. If the original archive was shared publicly, rotate those credentials.
