# Wizdler Desktop

A desktop version of [Wizdler](https://chromewebstore.google.com/detail/wizdler/oebpmncolmhiapingjaagmapififiakb), the popular Chrome extension for working with SOAP web services. Wizdler Desktop parses WSDL definitions and lets you inspect services, generate sample SOAP requests, and send them to view the responses — all in a standalone desktop app built with [Electrobun](https://blackboard.sh/electrobun/).

## Overview

Wizdler recognizes WSDL definitions and presents the available services and operations in an easy-to-understand tree. Pick an operation to generate a pre-filled SOAP request, edit it, and send it to see the response — without leaving your machine or installing a browser extension.

Try it against a public WSDL such as `http://www.webservicex.com/globalweather.asmx?WSDL`.

## Features

- View WSDL information in a comprehensible tree of services, ports, and operations.
- Generate a sample SOAP request for any operation.
- Edit and send the request, then inspect the response with syntax highlighting.
- Remember recent WSDL URLs and previously saved requests.
- Supports custom HTTP headers and authentication when sending requests.

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) (latest)

### Development

Start the Vite dev server (for hot module reload) alongside the Electrobun runtime:

```bash
bun run dev:hmr
```

Or run the app with a one-off build:

```bash
bun run start
```

### Build a distributable

```bash
bun run build:stable
```

Electrobun writes installers, bundles, and update metadata to `artifacts/`.

### Release updates

Stable builds check GitHub Releases on startup and download available updates in the background. Restart when prompted to install, or choose **Help → Check for Updates** later. Users with the old `0.0.1` build need to copy the app from an update-enabled DMG to Applications once.

The release workflow currently publishes for Apple Silicon macOS. Set the following repository Actions secrets before pushing a version tag.

| Secret | Value |
| --- | --- |
| `MACOS_CERTIFICATE_BASE64` | Base64-encoded Developer ID Application certificate and private key exported as a `.p12` |
| `MACOS_CERTIFICATE_PASSWORD` | Password for the `.p12` export |
| `ELECTROBUN_DEVELOPER_ID` | Full Developer ID Application identity as shown by `security find-identity -v -p codesigning` |
| `MACOS_NOTARY_KEY_BASE64` | Base64-encoded App Store Connect API key (`.p8`) |
| `ELECTROBUN_APPLEAPIKEY` | App Store Connect API key ID |
| `ELECTROBUN_APPLEAPIISSUER` | App Store Connect API issuer ID |

Set `app.version` in `electrobun.config.ts` and push the matching tag, such as `v0.1.0`, on the release commit. The workflow builds, signs, notarizes, and uploads all generated artifacts with `gh release create`. It publishes the release as Latest after the uploads complete. Preserve the app name, identifier, and update URL across releases so installed copies can find updates and retain their local data.

To test an update locally, build two stable versions with the same `WIZDLER_UPDATE_BASE_URL` pointing to a loopback HTTP server. Install the first build, then serve the second build’s complete `artifacts/` directory. Open the installed app and accept the restart prompt.

## How It Works

The app is structured as an Electrobun project:

- `src/bun/index.ts` — the main (Bun) process. Owns the `BrowserWindow`, the application menu, and an RPC handler that performs network fetches on behalf of the UI.
- `src/mainview/` — the React + Vite + Tailwind UI. Contains the WSDL tree, SOAP editor, and request/response panes.
- `src/mainview/lib/` — WSDL parsing, SOAP sample generation, request storage, and XML formatting.

When you load a WSDL URL, the UI asks the main process (via `fetchUrl` RPC) to retrieve the document, parses it into a service tree, and lets you generate and send SOAP messages against its operations.

## Credits

This desktop app is a reimplementation of the original Wizdler browser extension by Peter Prikryl. The original project lives at <https://github.com/pepri/wizdler>. Libraries used in this build include:

- [React](https://react.dev) — UI
- [Vite](https://vitejs.dev) + [Tailwind CSS](https://tailwindcss.com) — build and styling
- [Electrobun](https://blackboard.sh/electrobun/) — desktop runtime
- [JSZip](https://stuk.github.io/jszip/) — packaging WSDL/XSD files
- [Prism](https://prismjs.com) / [CodeJar](https://github.com/antonmedv/codejar) — syntax-highlighted editing
- vkBeautify — XML pretty-printing

## Privacy

Wizdler Desktop contacts the WSDL and SOAP endpoints you provide. Stable builds also contact GitHub Releases to check for and download app updates. Update requests do not include your WSDL URLs, SOAP requests, or saved data.


