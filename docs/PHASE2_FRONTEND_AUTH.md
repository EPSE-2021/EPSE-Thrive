# Phase 2 frontend authentication

The prototype now uses Microsoft Entra ID through MSAL Browser. The static `public/connected/index.html` route is the success destination for the SMART callback; set the API's `SMART_CONNECTED_URL` to the deployed `/connected/` URL. After the redirect, the client requests the configured API scope and calls `GET /me` and `GET /me/organizations`. Role names and permissions come from the API profile backed by EPSE database assignments. Email and provider claims do not determine an EPSE role. The organization selector loads only the signed-in account's active memberships; changing it revalidates the organization context through `/me`.

All actual authorization is enforced by the API. The prototype's remaining pages contain fictional data and are navigation-only examples; they are not protected-data features. Clinical, journal, FHIR and AHDS API routes remain disabled until their Phase 3 safeguards are implemented.

## Local synthetic development

1. Install dependencies with Node 20 and `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Set `VITE_API_BASE_URL=http://localhost:8000` and `VITE_LOCAL_AUTH_ENABLED=true`.
4. Set the API's local-only variables from `docs/PHASE2_LOCAL_SETUP.md`, apply migrations only to the disposable synthetic PostgreSQL database, and start the API.
5. Create a short-lived token for an existing synthetic EPSE user with `python dev_auth.py <synthetic-user-uuid>`.
6. Run `npm run dev` and paste the token into the local synthetic-token box. The token is held in page memory only and sent only to the configured local API. It is not written to browser storage.
7. Test that a user with active organization memberships sees only those memberships, and that selecting an organization sends `X-Organization-ID` to subsequent API requests.

Local synthetic tokens require the API to be in a local/development/test environment and explicitly enabled. The frontend hides this path in production builds.

## Entra configuration

Configure an Entra SPA registration and delegated API scope that match the API's `auth.py` configuration. Set `VITE_ENTRA_CLIENT_ID`, `VITE_ENTRA_API_SCOPE`, and either `VITE_ENTRA_TENANT_ID` or `VITE_ENTRA_AUTHORITY`. Set `VITE_ENTRA_REDIRECT_URI` to an exact registered redirect URI and include the frontend origin in the API's exact `FRONTEND_ORIGINS` list. For B2C/CIAM, use the authority shape required by that tenant and align it with the issuer validation configuration in the API.

For GitHub Pages, configure repository Actions variables named `VITE_API_BASE_URL`, `VITE_ENTRA_CLIENT_ID`, `VITE_ENTRA_TENANT_ID` (or `VITE_ENTRA_AUTHORITY`), `VITE_ENTRA_API_SCOPE`, and `VITE_ENTRA_REDIRECT_URI`. The deployment workflow passes these public values to the Vite build; the redirect URI and API origin must also be registered/configured at Entra and the API. Static-site build values are public configuration, never secrets. No tenant registration, GitHub Pages deployment, production API, or Azure resource is changed by this draft.

## Browser API helper

Use `window.EPSEAuth.apiFetch(path, options)` for future API calls. It obtains the access token silently and adds the currently selected `X-Organization-ID` when present. Do not read a role from the ID token or persist a local development token.
