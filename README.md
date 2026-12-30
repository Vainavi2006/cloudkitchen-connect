# CloudKitchen Connect
A React/TypeScript/Vite customer marketplace with Express/TypeScript REST services and Prisma/PostgreSQL. Original prototype remains in reference/prototype.html. No fabricated businesses, reviews, order history or badges in the primary database. Local review only.

## Run (Windows PowerShell)
From this folder, with Docker Desktop running:
```powershell
docker start cloudkitchen-connect-db
npm.cmd install
npm.cmd run db:generate
npm.cmd run db:migrate
npm.cmd run dev
``
Open http://localhost:5178. API health: http://localhost:4100/api/health. .env is local and excluded from Git. Never share it.

Admin: create an administrator locally using the offline admin script with ADMIN_EMAIL and ADMIN_PASSWORD securely supplied for that process only. Do not use shared/default passwords. Email delivery and online payments are not enabled without separately configured credentials. The app records cash-on-delivery orders; no actual funds are moved. Do not use real payment or sensitive business data in local review.

Read docs/ for architecture, environment, security, testing, deployment and image source details.

## Open on Windows
Double-click Start CloudKitchen.cmd (Docker Desktop must be running). Double-click Create Admin.cmd only if you want to create your own administrator; enter your chosen email/password privately. No default credentials. Read docs/IMPLEMENTATION_REPORT.md for verified results and remaining production gates.

## Public deployment
The Dockerfile runs tracked Prisma migrations and serves the built React app and Express API from one origin. Supply a new, empty managed PostgreSQL DATABASE_URL; never import private local records. PUBLIC_REVIEW defaults to true in production. The server itself rejects all mutations, personal account access and private admin/document endpoints, even if someone sends requests without the UI. This public portfolio preview is intentionally read-only until launch gates are met. Run the complete workflow locally against a separate database. Never configure ENABLE_LIVE without completing the documented security, email, payment, storage and legal checks.

Render Blueprint: render.yaml requests only a Free web service and a new Free PostgreSQL database in Singapore, connected by Render's internal connection string. Free Postgres expires in 30 days. No production account storage, private local data or API credentials are uploaded.

### Google sign-in
Google OAuth code and synthetic security tests are implemented. See docs/GOOGLE_AUTH.md for exact redirect URIs, minimal scopes, secure environment setup and verification limitations. The credentials must be configured by the owner; the online portfolio continues to reject orders, payments and uploads.
