# Security and review status
This repository is an educational, restricted portfolio preview, not a certified or commercially ready marketplace.

The December 30 revision adds previous-session invalidation, per-account login/recovery throttling, bounded JSON parsers, safe error messages, explicit Google linking intent, and an idempotent sandbox payment reservation. Production business operations, file uploads and payment routes remain disabled. OAuth parameters, signed identity claims and session state are checked server-side; secrets are configured only through private hosting environment variables.

Local verification: 22 backend tests passed (mocked providers and isolated database), 23 browser checks passed, TypeScript/Vite production build passed, and npm audit returned zero known advisories at the time of testing. This does not guarantee security. The owner has a separate detailed security review. Production release requires review of domain/HTTPS, privacy and terms, database permissions and backups, distributed throttling, upload scanning, actual Google sign-in and payment-provider tests.


## Anonymous preview update
Public Google login, registration and recovery disabled. Public pages use no credentials, and private business/admin routes remain forbidden. 22 backend tests and 10 anonymous preview browser checks passed. This is not a commercial release or security certification.
