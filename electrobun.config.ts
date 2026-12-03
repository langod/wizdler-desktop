import type { ElectrobunConfig } from "electrobun";

const signRelease = process.env.WIZDLER_SIGN_RELEASE === "1";

export default {
	app: {
		name: "wizdler-desktop",
		identifier: "wizdler.desktop",
		version: "0.1.0",
	},
	build: {
		mainProcess: "bun",
		// Vite builds to dist/, we copy from there
		copy: {
			"dist/index.html": "views/mainview/index.html",
			"dist/assets": "views/mainview/assets",
		},
		// Ignore Vite output in watch mode — HMR handles view rebuilds separately
		watchIgnore: ["dist/**"],
		mac: {
			bundleMode: "expanded",
			bundleCEF: false,
			codesign: signRelease,
			notarize: signRelease,
		},
		linux: {
			bundleCEF: false,
		},
		win: {
			bundleCEF: false,
		},
	},
	release: {
		baseUrl: process.env.WIZDLER_UPDATE_BASE_URL ?? "https://github.com/langod/wizdler-desktop/releases/latest/download",
	},
} satisfies ElectrobunConfig;
