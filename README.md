# CloudKitchen Connect

**[Live portfolio preview](https://cloudkitchen-connect-review.onrender.com/)** | **[Sign in / create a review account](https://cloudkitchen-connect-review.onrender.com/login)**

Reviewers can browse listings and optionally sign in with a disposable customer test account. Use a unique test password; do not enter sensitive or financial data.

A React/TypeScript/Vite customer marketplace with Express/TypeScript REST services and Prisma/PostgreSQL. Original prototype remains in reference/prototype.html. No fabricated businesses, reviews, order history or badges in the primary database. A full local review and a limited hosted portfolio preview.

## Run (Windows PowerShell)
From this folder, with Docker Desktop running:
```powershell
docker start cloudkitchen-connect-db
npm.cmd install
npm.cmd run db:generate
npm.cmd run db:migrate
npm.cmd run dev
```
Open http://localhost:5178. API health: http://localhost:4100/api/health. .env is local and excluded from Git. Never share it.

Admin: create an administrator locally using the offline admin script with ADMIN_EMAIL and ADMIN_PASSWORD securely supplied for that process only. Do not use shared/default passwords. Email delivery and online payments are not enabled without separately configured credentials. The app records cash-on-delivery orders; no actual funds are moved. Do not use real payment or sensitive business data in local review.

Read docs/ for architecture, environment, security, testing, deployment and image source details.

## Open on Windows
Double-click Start CloudKitchen.cmd (Docker Desktop must be running). Double-click Create Admin.cmd only if you want to create your own administrator; enter your chosen email/password privately. No default credentials. Read docs/IMPLEMENTATION_REPORT.md for verified results and remaining production gates.

## Public deployment
The Dockerfile runs tracked Prisma migrations and serves the built React app and Express API from one origin. Supply a new, empty managed PostgreSQL DATABASE_URL; never import private local records. PUBLIC_REVIEW defaults to true in production. The hosted preview allows browsing and optional customer-only email/password test accounts. Google sign-in, ordering, payments, owner and admin workflows, verification uploads and private business records remain disabled by server-side checks. It is a portfolio demo, not a commercial launch. Run the complete workflow locally against a separate database. Never configure ENABLE_LIVE without completing the documented security, email, payment, storage and legal checks.

Render Blueprint: render.yaml requests only a Free web service and a new Free PostgreSQL database in Singapore, connected by Render's internal connection string. Free Postgres expires in 30 days. Use disposable review accounts: the free cloud database is temporary. Private local records and API credentials are not uploaded.

### Google sign-in
Google OAuth code and synthetic security tests are implemented. See docs/GOOGLE_AUTH.md for exact redirect URIs, minimal scopes, secure environment setup and verification limitations. Google sign-in is disabled in the hosted preview. Only email/password customer review accounts are enabled.
