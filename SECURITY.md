# Security

Quikly Lite is a lighter version of [Quikly Booking Platform](https://bookquikly.com).

## Reporting

Report vulnerabilities privately to the Quikly team (do not open a public issue with exploit details).

## Current dependency audit

`yarn npm audit` currently reports advisories against `nodemailer` `7.0.13`, pulled in as a direct dependency for optional SMTP mail. Patched releases exist on later Nodemailer versions (the outstanding findings are fixed by `10.1.4`). These are upgrade items, not exceptions for packages with no patched npm release.

| Package | Version in tree | Severity | Status |
| --- | --- | --- | --- |
| `nodemailer` | `7.0.13` | moderate and high | Patched in later releases, up to `10.1.4`. Used only when a business enables email and saves SMTP credentials. |

Revisit when upgrading Nodemailer. Until then, treat SMTP as an optional local integration and keep credentials limited to the business that configured them.

## Dependency and supply chain monitoring

- **Lockfile:** [`yarn.lock`](yarn.lock) pins installed versions. Prefer `yarn install` from that lockfile.
- **Audit:** Run `yarn npm audit --all --recursive --severity moderate --no-deprecations` to review production and development advisories.
- **Runtime:** The development server and the packaged app listen on `127.0.0.1`. Integration secrets are stored encrypted in the local SQLite database.

### Not enabled (review periodically)

- Dependabot, Snyk, and CI audit jobs are not configured in this repository yet. Add them before relying on automated advisory monitoring.
- **`npmMinimalAgeGate`** and restricting **`enableScripts`** in Yarn can break native dependencies (for example `better-sqlite3`). The project currently enables install scripts so that native binding can build.
