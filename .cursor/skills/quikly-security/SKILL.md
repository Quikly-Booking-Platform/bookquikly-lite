---
name: quikly-security
description: Node.js secure-coding and OWASP Top 10:2025 security guidance for Quikly Lite. Use whenever writing, modifying, or reviewing this AdonisJS, Lucid, Vine, Inertia, React, or Tauri app, including HTTP requests, user input, staff authentication, sessions, CSRF, authorization, SQLite records, files, SMTP or Twilio requests, cryptography, secrets, configuration, Yarn dependencies, CI, logging, error handling, rich-text HTML, and the desktop sidecar, even if the user does not mention security, OWASP, or vulnerabilities. Also use when asked to audit, threat-model, harden, or review this repository.
---

# Quikly Lite Security

Follow these rules whenever you generate, change, or review code in this repository. When reviewing, report findings by severity (Critical / High / Medium / Low) with location, OWASP category, risk, one-sentence exploit scenario, and a minimal concrete fix that matches existing patterns.

This app is a local desktop booking system: AdonisJS 7, Lucid, SQLite (`better-sqlite3`), Vine validators, session auth, Shield CSRF, Inertia + React, and a Tauri shell that starts a Node sidecar on `127.0.0.1:3344`.

## Ground rules

- Treat all external data as untrusted: request body, query, params, headers, cookies, uploads, provider responses, environment-provided paths, and database content written by users, including customer notes, staff bios, and service descriptions.
- Validate on input, encode on output, deny by default, fail closed, and use least privilege.
- Never invent security APIs, package names, config flags, or permission names. If unsure something exists, say so and ask the user to verify.
- Never weaken, remove, or bypass existing security controls or tests to make code work. That includes Shield CSRF, staff auth middleware, Vine validators, and business scoping.
- Never put real-looking secrets, tokens, hostnames, or customer data in code or examples. Use clear placeholders.
- Do not claim code is secure. State what was checked and what was not.
- Follow Validator, Controller, Service, Repository. Controllers validate and call services. Repositories own Lucid queries.

## A01: Broken Access Control

- Enforce authorization on the server, on every request, for every object. Never trust a client-supplied role, user id, staff id, `businessId`, or flag such as `isAdmin`. Shared Inertia props may include `role` for display only.
- Prevent IDOR/BOLA: scope reads, updates, and deletes by the logged-in staff member's `businessId`, not only by object id. Lookups follow `where('id', id).where('business_id', businessId)`.
- Take `businessId` from `auth.user` after staff auth middleware. Never take it from the request body or query.
- Validate referenced staff, customer, service, and appointment ids against the same business before writing. Appointment create and update look up staff, customer, and service through business-scoped repository methods.
- Unknown or other-business ids return 404 or 403. Prefer denying access over returning another business record.
- Keep staff pages and `/staff/api/*` on the `/staff` group that uses `middleware.auth({ guards: ['staff'] })`, so a new endpoint cannot be left public. Keep login checks in that middleware.
- Owner-only actions must check `auth.user.role` on the server. A `team` member must not raise their own role through the staff payload.
- Keep HTTP methods explicit in `start/routes.ts`. `allowMethodSpoofing` stays false.
- This desktop app is same-origin. If CORS changes, use an explicit origin allowlist. Do not reflect `Origin` blindly, and do not combine wildcard origins with credentials.
- Keep Shield CSRF enabled for cookie-authenticated `POST`, `PUT`, `PATCH`, and `DELETE`. Frontend mutations send `X-XSRF-TOKEN`, as `inertia/lib/api.ts` does. Do not add routes to `exceptRoutes` without a documented reason.
- Resolve user-supplied paths with `path.resolve` against a fixed base directory and verify the result stays inside it. Never join raw user input into file paths. Do not serve `QUIKLY_DATA_DIR`, the SQLite file, session files, or `app.key` as static files.
- SMTP host, Twilio settings, and any server-side fetch of a user-supplied URL must not become an open proxy. Allowlist hosts and schemes where the product allows it, prefer TLS, and block private, loopback, and link-local ranges when the destination is not meant to be local: `127.0.0.0/8`, `10/8`, `172.16/12`, `192.168/16`, `169.254.169.254`, `::1`. Resolve DNS and re-check the final IP, and disable or re-validate redirects.
- Invalidate the staff session on logout with `auth.use('staff').logout()`. End or refresh the session when a staff member is deactivated or their role changes.
- Keep Tauri shell permission limited to the `quikly-node` sidecar. Do not grant broad shell, filesystem, or opener capabilities to the webview.

## A02: Security Misconfiguration

- Keep debug detail out of client responses. `HttpExceptionHandler` may show debug pages only outside production. API errors at status 500 and above stay generic.
- Do not add default accounts, sample passwords, directory listing, or unused debug routes. Setup creates the first owner only while no owner exists.
- Keep Shield protections that are on: CSRF, `X-Frame-Options: DENY`, and `X-Content-Type-Options`. CSP and HSTS are currently off in `config/shield.ts`, and Tauri `app.security.csp` is unset. Do not disable the protections that are on. If headers change, prefer enabling CSP and frame protection.
- Keep the sidecar and dev server bound to `127.0.0.1`. Do not listen on `0.0.0.0`.
- Keep `allowMethodSpoofing` false. Leave `trustProxy` disabled unless the app sits behind a known proxy.
- Keep development defaults out of production behavior. `ensureRuntimeEnv` may fill local defaults, and production still validates required env vars in `start/env.ts`.
- Separate local data by environment: development data stays in the platform dev folder, and desktop production data stays in the app data directory.
- If XML parsing is added, disable external entities and DTDs.
- Keep security-relevant config in reviewed files: `config/shield.ts`, `config/session.ts`, `config/cors.ts`, `config/auth.ts`, `config/app.ts`, `start/kernel.ts`, and `src-tauri/capabilities/default.json`.
- Static serving keeps `dotFiles: 'ignore'`. The SQLite file, session files, and `app.key` live under `QUIKLY_DATA_DIR` or the platform app-data folder from `resolveDataDir()`.
- Validate required env vars in `start/env.ts` and fail fast. Add new required variables to that schema.
- Keep `.env` ignored. If an example env file is added, use placeholders only.
- Use different secrets per environment. Encryption config uses `config/encryption.ts` and `APP_KEY`. Do not construct encryption ad hoc in application config.

## A03: Software Supply Chain Failures

- Before adding a dependency: verify the exact name, maintenance status, downloads, license, and whether Node built-ins or existing libraries already cover the need (`@vinejs/vine`, Lucid, Shield, client-side `zod`).
- Use Yarn. Commit `yarn.lock`. Install in CI with `yarn install --immutable`. Pin versions of critical dependencies.
- Run `yarn audit:check` in CI and in the pre-commit hook. Fix High and Critical production findings. Keep lint, typecheck, format, and tests in those gates.
- Be cautious of install-time scripts and unpinned `latest` tags. Consider ignoring scripts for untrusted installs.
- Pin GitHub Actions by version, as `.github/workflows/test.yml` does with `actions/checkout@v7`, `actions/setup-node@v7`, and `actions/cache@v6`. Keep workflow permissions at `contents: read` unless a job needs more.
- Do not commit secrets in build logs. Do not commit `.yarn/*` files unless `package.json` changed.
- Keep Node at `>=26.12.1`, matching `package.json` engines and `.nvmrc`.
- Generate an SBOM for released desktop artifacts where feasible. Sign and verify packaged apps and the Node sidecar when release signing is in place.
- Do not run package publish commands, global installs, or `curl | sh` unless asked.
- Keep the Tauri sidecar limited to the bundled `quikly-node` binary.

## A04: Cryptographic Failures

- The local UI is loopback HTTP inside the desktop app. Outbound SMTP and provider calls use TLS when the remote service supports it. Never disable certificate validation outside local debugging, and never set `rejectUnauthorized: false` or `NODE_TLS_REJECT_UNAUTHORIZED=0` outside that case.
- Encrypt sensitive stored settings at rest. SMTP and Twilio values use `encryptSecret` / `decryptSecret` with AES-256-GCM and a random 12-byte IV. Never write custom crypto. Avoid MD5, SHA-1, DES, RC4, and ECB. Never use hard-coded IVs.
- Hash passwords with the configured `scrypt` hasher through `hash.use('scrypt')` and `withAuthFinder`. Never store plaintext, reversible, or fast-hashed passwords.
- Use `crypto.randomBytes` or `crypto.randomUUID` for tokens, ids, nonces, and keys. New opaque ids use `randomUUID()`, matching `BaseAppModel`. Never use `Math.random()` for security.
- `APP_KEY` comes from the environment or is generated into the data directory with mode `0o600`. Support rotation only with a migration path for values encrypted by `secret_box`.
- Compare secrets and MACs in constant time with `crypto.timingSafeEqual` when comparing raw secrets. Password checks go through `hash.verify`.
- Do not put passwords, tokens, SMTP credentials, or Twilio tokens in URLs, logs, caches, or client-side storage.
- `publicIntegrations` returns `smtpPasswordSet` and `twilioTokenSet`, never the secret values. Empty submitted secrets leave the stored value unchanged.
- Keep `password` hidden with `serializeAs: null`. Never return password hashes from list or detail APIs.
- No secrets, tokens, keys, or connection strings in source, tests, examples, logs, or client bundles.
- Frontend code in `inertia/` must not import runtime modules from `app/` or read server secrets.
- Minimize customer PII collected and returned.

## A05: Injection

- Use Lucid query builder methods or bound parameters only. `whereRaw` and similar calls use `?` placeholders, as customer search does with `LOWER(full_name) LIKE ?`. Never concatenate or interpolate user input into queries. Avoid `Database.rawQuery` with interpolated input.
- Treat search terms, sort keys, and date filters as data. Allowlist column names and sort directions before they reach a query.
- Request handlers do not spawn processes. Avoid `child_process.exec` and shell strings. Desktop scripts may use `execSync` or `spawnSync` only with fixed commands and argument arrays, and never with request or user input.
- Never use `eval`, `new Function`, `vm` with untrusted input, dynamic `require(userInput)`, or unsafe deserialization. Parse stored JSON with `JSON.parse` inside `try`/`catch`, then normalize the result, as calendar settings and staff schedules do. Tauri `window.eval` stays limited to the fixed loopback URL.
- Avoid user-controlled regex and catastrophic backtracking. Keep validator patterns fixed, as with staff `color`.
- React escapes text by default. Avoid `innerHTML` and `dangerouslySetInnerHTML` unless the markup is sanitized. Rich-text links go through `sanitizeRichTextHref`, which allows relative app paths, fragments, and `http`, `https`, or `mailto`. Treat `html-block` content as untrusted. Never build HTML with string concatenation of user data.
- Do not render user input as an Edge or other server-side template. Inertia pages receive resource ids, query flags, or an empty object, not records.
- Strip CR/LF from user input placed in headers, log lines, email subjects, recipients, or SMS fields. Message sending accepts `recipient`, `subject`, and `body` from staff and must not allow header injection.
- Validate every mutation and query with a Vine validator in `app/validators/`. Controllers use `request.validateUsing(...)` for body and query, and `idParamValidator` for UUID `:id` params. Do not use raw `request.input()`, `request.only()`, or `request.all()` without a validator.
- Validate type, length, format, and range. Client Zod schemas in `_types.ts` do not replace server validation.
- Keep JSON and form body parsing limited. Multipart currently allows `10mb`. Do not raise that without a reason, and add a JSON limit if large payloads become possible.

## A06: Insecure Design

- Threat-model features that touch auth, payments, customer PII, file handling, messaging, or business scope before writing code. Ask what an attacker or a signed-in team member could abuse.
- Add rate limits and backoff on login and setup, quotas on message sending, and bounds on expensive operations such as appointment lists, search terms, date ranges, and multi-day block series.
- Enforce appointment kind, status, and time ordering in `AppointmentService`. Validate price, duration, tax, and quantity on the server. Guard booking overlaps with the booking-gap check.
- Use transactions when a write spans multiple records and a partial failure would leave inconsistent state.
- Card payments stay off until credentials are saved and the matching setting is enabled. If Stripe checkout is added, validate amounts on the server and do not trust client prices.
- `POST /api/setup` is public only while setup is incomplete. `SetupService.complete` keeps refusing once an owner exists. `POST /api/login` stays blocked until setup finishes.
- Keep auth middleware, CSRF, validation, and business-scoped queries together.
- Email, SMS, and payments start disabled.
- Add functional tests for abuse cases and negative paths, including guest access, wrong passwords, inactive staff, invalid ids, and cross-business ids.
- Limit body size, and avoid sync filesystem or crypto work in request handlers. `ensureRuntimeEnv` may use sync filesystem calls at startup only.
- Keep `ReminderService` business-scoped, catch job failures, and avoid unbounded sends.
- Set timeouts on outbound SMTP, Twilio, and any future HTTP calls.
- Uploads, if added: enforce size limits, allowlist MIME types and extensions, verify magic bytes, generate server-side filenames, store outside the web root, and never execute uploaded content.
- Avoid `fs` calls with user-controlled paths in `readFile`, `createReadStream`, `sendFile`, and response downloads.

## A07: Authentication Failures

- Use AdonisJS session auth with the `staff` guard. Do not hand-roll authentication or add a parallel login path.
- MFA is not part of the current local staff login. If admin or remote access is added, support MFA for owner and sensitive operations.
- Setup and staff passwords require at least 8 characters. Prefer length over complexity rules, allow password managers, and do not ship default credentials.
- Rate-limit login and setup, add backoff or lockout when those controls are introduced, and keep the uniform message `Email or password is incorrect.` for unknown email, inactive account, and wrong password.
- Inactive staff must not sign in. `AuthService.verify` rejects missing or inactive accounts.
- Keep `quikly-session` `httpOnly` and `sameSite: 'lax'` or `'strict'`, scoped to `path: '/'`. The local server is loopback HTTP, so `secure: false` is the current desktop setting. Do not weaken `httpOnly` or SameSite. Enable `secure` if the app is served over HTTPS.
- Sign in through `auth.use('staff').login(...)`, which regenerates the session. Keep the configured session age, and invalidate the session on logout.
- This app does not use JWTs. If tokens are added later, pin accepted algorithms, reject `none`, validate `iss`, `aud`, and `exp`, keep lifetimes short, and rotate or revoke refresh tokens. Never put secrets in token payloads.
- If password reset or account recovery is added, use single-use, short-lived, unguessable tokens and the same response whether or not the account exists.
- Guest middleware keeps a signed-in user off `/login`.

## A08: Software or Data Integrity Failures

- Accept JSON, validate it with Vine, and treat stored JSON as data that still needs shape checks. Do not deserialize untrusted data with unsafe native deserializers.
- Verify integrity of desktop updates, downloaded artifacts, and any CDN scripts with signatures, checksums, or Subresource Integrity before trusting them.
- Keep CI on pushes and pull requests. Do not bypass pre-commit lint, typecheck, format, build, or audit checks.
- Do not let clients control trusted data such as `businessId`, roles used for authorization, prices used for payment, or encrypted setting contents without verification.
- Bind only an explicit allowlist of fields to models. Do not pass raw request bodies into Lucid `create`, `merge`, `fill`, `Object.assign`, or spreads onto models. `StaffService` and `CatalogService` pick allowed fields explicitly.
- Never accept `businessId`, `id`, or password hashes from the client for authorization.
- Reject `__proto__`, `constructor`, and `prototype` keys. Do not deep-merge untrusted objects. Consider `Object.create(null)` for lookup maps.
- Calendar settings are normalized after decrypt and parse, including allowlisted slot lengths and views. Keep that normalization when settings change.
- Staff pages fetch records through JSON routes and TanStack Query. Do not pass records, serialized models, or lists into `inertia.render()`.
- Fetch JSON through `api` in `inertia/lib/api.ts`, with same-origin credentials and the CSRF header.
- JSON APIs return `{ data }` on success.

## A09: Security Logging and Alerting Failures

- When logging is added or extended, record login success and failure, access-control denials, validation failures, staff activation and role changes, integration credential updates, and message sends. Include timestamp, actor, action, and outcome.
- Never log secrets, passwords, tokens, `APP_KEY`, SMTP credentials, Twilio tokens, full request bodies, or unnecessary customer PII. `config/logger.ts` currently has no redaction list, so do not log those fields. Redact sensitive fields if structured logging is added.
- Encode or strip newlines and control characters from user-controlled values before they enter a log line.
- Correspondence records store send status and a failure message. Keep those messages free of credentials and provider secrets.
- If monitoring is added, make repeated login failures, privilege changes, and unexpected access denials actionable.
- Keep security tests as the regression record for auth and access failures. Do not remove them to silence a failure.
- Log internal error details server-side only.

## A10: Mishandling of Exceptional Conditions

- On error, deny access and leave partial state unchanged. Do not default to allow in a `catch` block. Auth middleware rejects unauthenticated staff requests.
- Handle missing records, invalid UUIDs, decrypt failures, malformed JSON, SMTP or Twilio failures, and setup conflicts. `SettingsService.getSecret` returns an empty string when decrypt fails. `CalendarSettingsService.show` falls back to defaults when stored settings cannot be read. Do not turn those fallbacks into a grant of access.
- Return generic errors to clients. API status 500 and above returns `Something went wrong. Please try again.` Validation failures return `Please check the form and try again.` Never expose stack traces, SQL errors, internal paths, or versions.
- Use transactions and atomic writes when an operation updates several rows, such as setup or a multi-day block series.
- `ReminderService` catches job failures at the timer boundary. Request handlers still surface validation and authorization failures. Record a failed correspondence instead of crashing the request.
- Check results of security-critical calls: hash verification, auth checks, business-scoped lookups, and decrypt results. A missing record is a denial.
- Handle process-level failures by logging and exiting so the desktop process manager can restart cleanly.

## Review workflow

When asked to review or audit code:

1. Map the attack surface: `start/routes.ts`, setup and login, `/staff` pages, `/staff/api/*`, `/health`, the reminder timer, desktop launcher env, and Tauri sidecar startup.
2. Trace untrusted data from each entry point to sinks: Lucid queries, filesystem paths, SMTP and Twilio calls, rich-text HTML, JSON parsing, redirects, process execution, and logs.
3. Check controls in order: access control and business scope, staff session and CSRF, input handling and output encoding, crypto and secrets, Shield and desktop config, Yarn dependencies and CI, logging, and error handling.
4. Report findings by severity with category, location, risk, one-sentence exploit scenario, and a minimal fix. Group duplicates. Note positive controls briefly, such as scoped repositories, hidden passwords, and encrypted integration secrets.
5. State limits: what you could not verify, including runtime config, packaged desktop headers, Tauri capability enforcement, and dependency versions you could not inspect.

## Secure-by-default checklist for new code

- [ ] All inputs validated with Vine, including UUID route params
- [ ] Authorization checked per request and per object, scoped to `auth.user.businessId`
- [ ] Queries parameterized, no shell or eval with user data, output encoded
- [ ] Secrets come from env, `APP_KEY`, or encrypted settings, and none appear in code, logs, or `publicIntegrations`
- [ ] Passwords hashed with scrypt. Tokens and ids from a CSPRNG
- [ ] TLS on outbound provider calls, certificate validation on
- [ ] Rate limits considered for login, setup, and message sending
- [ ] Errors handled, fail closed, no sensitive detail leaked to clients
- [ ] Security events logged without sensitive data when logging is present
- [ ] Dependencies vetted, pinned, and scanned with `yarn audit:check`. `yarn.lock` committed
- [ ] Staff mutations send CSRF protection and stay behind the staff auth group

## Quick patterns

```ts
const { id } = await idParamValidator.validate(params)
const payload = await request.validateUsing(customerValidator)
const businessId = auth.user!.businessId

return Customer.query().where('id', id).where('business_id', businessId).first()

query.whereRaw('LOWER(full_name) LIKE ?', [`%${term.toLowerCase()}%`])

const full = path.resolve(BASE_DIR, userPath)
if (!full.startsWith(BASE_DIR + path.sep)) {
  throw new Error('Invalid path')
}

return {
  smtpPasswordSet: Boolean(secrets.smtpPassword),
  twilioTokenSet: Boolean(secrets.twilioToken),
}
```

## Related OWASP resources

- OWASP ASVS: detailed verification requirements for deeper audits and compliance mapping.
- OWASP API Security Top 10: for the `/staff/api/*` JSON routes, including BOLA, broken function-level auth, and unrestricted resource consumption.
- OWASP Top 10 for LLM Applications: if AI features are added. Treat model output as untrusted input, and limit tool permissions.
- OWASP Cheat Sheet Series: per-topic implementation guidance for authentication, session management, SSRF prevention, and deserialization.
