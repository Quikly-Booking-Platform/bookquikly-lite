# Security

Quikly Lite is a lighter version of [Quikly Booking Platform](https://bookquikly.com).

## Reporting

Report vulnerabilities privately to the Quikly team (do not open a public issue with exploit details).

## Current dependency audit

`yarn audit:check` reviews production dependencies at moderate severity and above. The current tree reports no outstanding advisories at that gate. SMTP stays an optional local integration, and credentials stay limited to the business that configured them.

## Dependency and supply chain monitoring

- **Lockfile:** [`yarn.lock`](yarn.lock) pins installed versions. Prefer `yarn install` from that lockfile.
- **Audit:** Run `yarn npm audit --all --recursive --severity moderate --no-deprecations` to review production and development advisories.
- **Runtime:** The development server and the packaged app listen on `127.0.0.1`. Integration secrets are stored encrypted in the local SQLite database.
- **Dependabot:** Checks npm, Cargo, and GitHub Actions weekly, including security updates.
- **CI:** The Tests and security workflow runs lint, format, tests, and `yarn audit:check` on push and pull request.

### Not enabled (review periodically)

- Snyk is not configured in this repository.
- **`npmMinimalAgeGate`** and restricting **`enableScripts`** in Yarn can break native dependencies (for example `better-sqlite3`). The project currently enables install scripts so that native binding can build.
