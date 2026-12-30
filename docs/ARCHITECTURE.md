# CloudKitchen Connect

Prototype inspected: original bundled React router plus demo LocalStorage API and enhancement patch. Primary visual identity is deep forest green, warm cream, orange, Plus Jakarta Sans/Fraunces direction, marketplace, owner/admin navigation. Routes: kitchens, kitchen details, events, cart, checkout, account, owner menu/orders/availability/earnings, admin customers/listings/verification/reviews. Prototype demo credentials, fabricated histories and verification badges are not migrated. Original HTML is archived byte-for-byte in reference/prototype.html.

## Plan
1. Preserve original; use real React components and shared validation.
2. Express API, Prisma migrations to isolated PostgreSQL; real sessions and role/ownership checks.
3. Marketplace and transaction-safe cart checkout; owner menu and availability, event matching and quotes.
4. Moderated verification, complaints, reviews, earnings; admin provisioning offline.
5. Verification/reset email and payment provider adapters disabled until configured and tested. Never accept browser payment claims.
6. Licensed photo collection and private document storage; validate before production.
7. Run typecheck, build, automated tests, local review, security checklist and deployment preparation. No production deployment until external services and launch policies verified.

