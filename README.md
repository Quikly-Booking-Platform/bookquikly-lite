# Quikly Standalone

Offline desktop edition of Quikly for one business. Staff manage bookings locally. Email, SMS, and card payments stay off until credentials are saved and the matching setting is enabled.

The app uses SQLite. It does not need Postgres, Redis, Node, Yarn, or a container runtime after installation.

## Install

### macOS

1. Open `Quikly Standalone_0.1.0_aarch64.dmg` and drag **Quikly Standalone** to Applications.
2. This build is unsigned. On first launch, right-click the app, choose **Open**, then confirm.
3. If macOS still blocks it, run:

```bash
xattr -dr com.apple.quarantine "/Applications/Quikly Standalone.app"
```

The first launch shows the setup wizard. Later launches skip the wizard and keep the existing data.

### Windows

Build the NSIS installer on Windows so the Node sidecar and the SQLite native binding match that platform.

Prerequisites on the build machine:

- Node.js and Yarn
- Rust
- Microsoft C++ Build Tools
- WebView2

```bash
yarn install
yarn tauri:build
```

The installer is written under `src-tauri/target/release/bundle/nsis`. The installed app does not require Node, Yarn, Rust, or a database server.

## Development

```bash
yarn install
yarn dev
```

The development server listens on `http://127.0.0.1:3344`. Development data is stored in `tmp/data`.

To clear the local database and uploads, stop the app, then run:

```bash
yarn db:refresh
```

Start the app again afterward. It recreates an empty database and shows the setup wizard.

To open the desktop window during development:

```bash
yarn dev
yarn tauri:dev
```

## Build the macOS app

On macOS, with Rust and Xcode Command Line Tools installed:

```bash
yarn install
yarn tauri:build
```

The app bundle is `src-tauri/target/release/bundle/macos/Quikly Standalone.app`.

If the Finder-based DMG step fails, create the disk image from the app bundle:

```bash
hdiutil create -volname "Quikly Standalone" -srcfolder "src-tauri/target/release/bundle/macos/Quikly Standalone.app" -ov -format UDZO "src-tauri/target/release/bundle/dmg/Quikly Standalone_0.1.0_aarch64.dmg"
```

Windows installers must be built on Windows. A macOS build produces the `.app` and `.dmg` only.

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

Quit Quikly Standalone first so the database file is not in use. Then copy the whole data folder, or at least `quikly.sqlite`, `app.key`, and `uploads/`.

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

- Local staff login
- Customers, staff, categories, services, products, and inventory
- Calendar bookings created by staff
- Invoices, taxes, and cash or manual payments

It does not include public online booking, the customer portal, platform admin, subscriptions, or third-party calendar sync.
