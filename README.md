# Quikly Booking Platform Lite [![main](https://github.com/Quikly-Booking-Platform/bookquikly-lite/actions/workflows/test.yml/badge.svg)](https://github.com/Quikly-Booking-Platform/bookquikly-lite/actions/workflows/test.yml)

Quikly Lite is a lighter version of [Quikly Booking Platform](https://bookquikly.com).

Offline desktop booking app for a one-location business, with unlimited staff. Staff manage bookings locally. Email, SMS, and card payments stay off until credentials are saved and the matching setting is enabled.

## Tech stack

- **Backend:** AdonisJS 7, Lucid ORM, Vine validators, SQLite (`better-sqlite3`)
- **Frontend:** React 19, Inertia.js, TanStack Query, Tailwind CSS 4
- **Desktop:** Tauri 2 with a bundled Node sidecar
- **Tooling:** Yarn, Vite 8, TypeScript 5.7, ESLint, Prettier
- **Optional integrations:** SMTP (Nodemailer), Twilio SMS, Stripe

## Prerequisites

- [Node.js 26.12.1+](https://nodejs.org/)
- Yarn
- Rust and the platform toolchain, when building the desktop app

## Node.js version

This project requires **Node.js >= 26.12.1** (see `package.json` `engines`). That floor includes the Oct 2026 security release that patches CVE-2026-111497 (Brotli decoder).

```sh
node -v        # should report v26.12.1 or newer
```

## Local setup

1. Install dependencies

```sh
yarn install
```

2. Start the development server

```sh
yarn dev
```

The development server listens on `http://127.0.0.1:3344`. Development data is stored in the user data folder and stays in place across rebuilds:

- macOS: `~/Library/Application Support/com.quikly.standalone/dev`
- Windows: `%APPDATA%\com.quikly.standalone\dev`

To clear the local database and uploads, stop the app, then run:

```sh
yarn db:refresh
```

Start the app again afterward. It recreates an empty database and shows the setup wizard.

To open the desktop window during development:

```sh
yarn dev
yarn tauri:dev
```

`yarn tauri:dev` copies the local Node executable into `src-tauri/binaries` when that sidecar is missing, then opens the desktop window against the running dev server.

## Common commands

| Command | Description |
| --- | --- |
| `yarn dev` | Start the dev server with HMR |
| `yarn build` | Production build |
| `yarn lint` | ESLint (auto-fix) |
| `yarn lint:check` | ESLint check |
| `yarn typecheck` | TypeScript type check |
| `yarn test` | Run functional tests for critical routes |
| `yarn format` | Prettier format |
| `yarn format:check` | Prettier check |
| `yarn db:migration` | Run pending migrations |
| `yarn db:refresh` | Clear the local database and uploads |
| `yarn tauri:dev` | Prepare the Node sidecar if needed, then open the desktop window against the dev server |
| `yarn tauri:build` | Build the desktop app |

## Build

Build each installer on the operating system and CPU architecture that will run it. `yarn tauri:build` first runs `scripts/prepare-desktop.mjs`, which builds the Adonis app, copies `node_modules` (including the native SQLite binding), and copies the current Node executable as the `quikly-node` sidecar. A macOS build cannot produce a Windows installer, and a Windows build cannot produce a macOS app.

The packaged app includes Node and SQLite. People who install the finished app do not need Node, Yarn, Rust, or a database server.

Desktop icons come from the Quikly Booking Platform app icon. The generated files live in `src-tauri/icons`, including `icon.icns` for macOS and `icon.ico` for Windows. `yarn tauri:build` packages those icons into the `.app`, `.dmg`, and NSIS installer.

### Build on macOS

Install the build tools:

1. Install [Node.js 26.12.1+](https://nodejs.org/) and Yarn.
2. Install Xcode Command Line Tools:

```bash
xcode-select --install
```

3. Install Rust:

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source "$HOME/.cargo/env"
```

Then build:

```bash
yarn install
yarn tauri:build
```

Outputs:

- App bundle: `src-tauri/target/release/bundle/macos/Quikly Lite.app`
- Disk image: `src-tauri/target/release/bundle/dmg/Quikly Lite_0.1.0_<arch>.dmg`

`<arch>` is `aarch64` on Apple Silicon and `x64` on Intel Macs. Build on the Mac architecture you want to ship.

If the Finder-based DMG step fails, create the disk image from the app bundle. On Apple Silicon:

```bash
mkdir -p "src-tauri/target/release/bundle/dmg"
hdiutil create -volname "Quikly Lite" -srcfolder "src-tauri/target/release/bundle/macos/Quikly Lite.app" -ov -format UDZO "src-tauri/target/release/bundle/dmg/Quikly Lite_0.1.0_aarch64.dmg"
```

On an Intel Mac, use `Quikly Lite_0.1.0_x64.dmg` as the output name.

### Build on Windows

Install the build tools on the Windows machine:

1. Install [Node.js 26.12.1+](https://nodejs.org/) and Yarn.
2. Install [Rust](https://rustup.rs/) with the MSVC toolchain (`stable-msvc`).
3. Install [Microsoft C++ Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/) and select the **Desktop development with C++** workload.
4. Install [WebView2](https://developer.microsoft.com/microsoft-edge/webview2/) if it is not already present. Windows 11 and current Windows 10 installs usually include it.

Then, from the project root in PowerShell or Command Prompt:

```bash
yarn install
yarn tauri:build
```

The NSIS installer is written under `src-tauri/target/release/bundle/nsis`, typically as `Quikly Lite_0.1.0_x64-setup.exe` on 64-bit Windows or `Quikly Lite_0.1.0_arm64-setup.exe` on Windows on ARM.

## Install

### macOS

1. Open `Quikly Lite_0.1.0_aarch64.dmg` (or the `x64` disk image on Intel) and drag **Quikly Lite** to Applications.
2. This build is unsigned. On first launch, right-click the app, choose **Open**, then confirm.
3. If macOS still blocks it, run:

```bash
xattr -dr com.apple.quarantine "/Applications/Quikly Lite.app"
```

The first launch shows the setup wizard. Later launches skip the wizard and keep the existing data.

### Windows

Run the NSIS installer from `src-tauri/target/release/bundle/nsis`. The first launch shows the setup wizard. Later launches skip the wizard and keep the existing data.

## Data location

Packaged data lives in the operating system user-data folder:

- macOS: `~/Library/Application Support/com.quikly.standalone`
- Windows: `%APPDATA%\com.quikly.standalone`

That folder contains:

- `quikly.sqlite` - the business database
- `app.key` - the local encryption key
- `uploads/` - logos and product images

Upgrades keep this folder, so business data stays in place.

## Backup

Quit Quikly Lite first so the database file is not in use. Then copy the whole data folder, or at least `quikly.sqlite`, `app.key`, and `uploads/`.

To restore, quit the app and copy those files back into the same folder.

## First-run setup

The wizard runs when no owner account exists. It collects:

1. Business name, country, timezone, and currency. Country and timezone are chosen from predefined lists.
2. The initial owner name, email, and password.
3. Optional SMTP, Twilio, and Stripe details. These can be skipped.

Finishing setup creates the business, default branch, owner account, default tax, default category, and business hours, then signs the owner in.

## Optional integrations

Email, SMS, and Stripe stay disabled until they are enabled in Settings and the required credentials are saved.

- SMTP: host, port, username, password, and from address
- Twilio: account SID, auth token, and from number
- Stripe: publishable key and secret key

Cash, bank transfer, and mark-paid billing work without Stripe. Enabling email or SMS without saved credentials is rejected. Secrets are stored encrypted in the local database.

## What this edition includes

Quikly Lite is a lighter version of [Quikly Booking Platform](https://bookquikly.com). It runs offline for one business location and supports unlimited staff. This edition includes:

- Local staff login
- One business location
- Unlimited staff
- Customers, staff, and services
- Calendar bookings

It does not include public online booking, the customer portal, platform admin, subscriptions, or third-party calendar sync.

## Security and dependencies

Supply chain checks use a locked [`yarn.lock`](yarn.lock). See [SECURITY.md](SECURITY.md) for reporting vulnerabilities and the current dependency audit notes.

## Project conventions

- **Backend:** Validator → Controller → Service → Repository. Mutation controllers validate route params and request bodies with Vine validators before calling services.
- **Frontend:** Pages live in `inertia/pages/`. Staff screens load list data through JSON APIs with TanStack Query.

## License

Quikly Lite is free software licensed under the **GNU Affero General Public License v3.0 or later** ([LICENSE.md](LICENSE.md)).

Copyright stays with the authors. AGPL v3 lets others use, study, share, and modify the code, and requires anyone who distributes a modified version — or runs a modified version as a network service — to make the corresponding source available under the same license.
