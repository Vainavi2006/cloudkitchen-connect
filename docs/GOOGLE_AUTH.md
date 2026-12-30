# Google sign-in

The application uses server-side authorization code flow with PKCE S256, ten-minute single-use state bound to an HTTP-only SameSite cookie, nonce validation, Google ID token signature/audience/issuer/expiry validation, verified email and stable subject identifier. A Google account can create only a CUSTOMER account. An email collision cannot automatically link to an existing password account; the same locally authenticated session must explicitly connect its Google identity. Admin accounts cannot be linked. Access/refresh tokens are discarded.

## Google Cloud configuration (requires owner authorization)
In Google Auth Platform, use a dedicated project belonging to the app owner (no billing needed for basic identity scopes). Configure an External OAuth application and consent screen, with only openid, email and profile. While in Testing mode, Google allows approved test users only; use Google’s publication/verification process and do not claim public eligibility until confirmed.

Create an OAuth client of type Web application. Authorized redirect URIs:
- https://cloudkitchen-connect-review.onrender.com/api/auth/google/callback
- http://localhost:5178/api/auth/google/callback (local optional)

Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and GOOGLE_REDIRECT_URI as secret environment variables in the Render service, not in GitHub, logs or chat. The redirect URI is not a secret. Locally use the private .env file (already excluded) and restart API. Register only exact allowed destinations. Set the deployed origin via Render's automatically provided RENDER_EXTERNAL_URL or APP_ORIGIN. Keep PUBLIC_REVIEW=true. No Google Drive/Gmail/Calendar scopes are requested.

At online review, Google authentication is the only permitted account creation/sign-in, and only if configured. Public business API writes, checkout, uploads and administrator access remain blocked. Google profile data stays private in the separate review database, which is temporary. No tokens are stored. Verify the consent screen in Google's approved test-account flow and logout; test that unrelated APIs are still refused.

## Verification
13/13 synthetic integration tests pass, including five Google tests using mocked provider exchange (not live Google token issuance). TypeScript and production build pass. Provider credentials and external consent are pending until configured in owner's account; do not claim live sign-in before successful end-to-end test.


## Hosted preview verification (December 30)
Dedicated Google project and web OAuth client configured without billing, allowed owner tester, credentials stored in Render environment variables only. Hosted health and minimal-scope PKCE authorization redirect verified. Owner must complete Google sign-in/logout; broader public Google audience remains disabled pending branding. The local security revision adds an explicit link=1 intent for account linking; no change has been deployed.


## Superseding decision (Dec 30)
The owner requested removal of public sign-in. The hosted preview denies Google OAuth start/callback and all account creation/login/recovery APIs, reports Google disabled, and returns null for auth/me. It is anonymous and read-only. Local password-role authentication and server authorization remain. The earlier Google project is not used by the public preview. No identity records or credentials were deleted.
