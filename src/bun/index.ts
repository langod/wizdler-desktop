import { ApplicationMenu, BrowserView, BrowserWindow, Updater } from "electrobun/main";
import type { WizdlerRPC } from "../shared/rpc";
import { checkForAppUpdate } from "./updates";

const DEV_SERVER_PORT = 5173;
const DEV_SERVER_URL = `http://localhost:${DEV_SERVER_PORT}`;

async function getMainViewUrl(channel: string): Promise<string> {
	if (channel === "dev") {
		try {
			await fetch(DEV_SERVER_URL, { method: "HEAD" });
			console.log(`HMR enabled: Using Vite dev server at ${DEV_SERVER_URL}`);
			return DEV_SERVER_URL;
		} catch {
			console.log("Vite dev server not running. Run 'bun run dev:hmr' for HMR support.");
		}
	}
	return "views://mainview/index.html";
}

const local = await Updater.getLocalInfo();
const url = await getMainViewUrl(local.channel);
const updatesEnabled = local.channel === "stable" && Boolean(local.baseUrl);

const PRIMARY_MODIFIER = "CommandOrControl";
const isMac = process.platform === "darwin";

ApplicationMenu.setApplicationMenu([
  ...(isMac
    ? [
        {
          label: "Wizdler Desktop",
          submenu: [
            { role: "hide", accelerator: "Command+H" },
            { role: "hideOthers", accelerator: "Command+Alt+H" },
            { role: "showAll" },
            { type: "separator" as const },
            { role: "quit", accelerator: `${PRIMARY_MODIFIER}+Q` },
          ],
        },
      ]
    : []),
  {
    label: "File",
    submenu: [
      { role: "close", accelerator: `${PRIMARY_MODIFIER}+W` },
      ...(!isMac
        ? [
            { type: "separator" as const },
            { role: "quit", accelerator: `${PRIMARY_MODIFIER}+Q` },
          ]
        : []),
    ],
  },
  {
    label: "Edit",
    submenu: [
      { role: "undo", accelerator: `${PRIMARY_MODIFIER}+Z` },
      { role: "redo", accelerator: isMac ? "Command+Shift+Z" : "Ctrl+Y" },
      { type: "separator" },
      { role: "cut", accelerator: `${PRIMARY_MODIFIER}+X` },
      { role: "copy", accelerator: `${PRIMARY_MODIFIER}+C` },
      { role: "paste", accelerator: `${PRIMARY_MODIFIER}+V` },
      { role: "pasteAndMatchStyle", accelerator: `${PRIMARY_MODIFIER}+Shift+V` },
      { role: "delete" },
      { type: "separator" },
      { role: "selectAll", accelerator: `${PRIMARY_MODIFIER}+A` },
    ],
  },
  {
    label: "View",
    submenu: [
      { role: "toggleFullScreen", accelerator: isMac ? "Command+Ctrl+F" : "F11" },
    ],
  },
  {
    label: "Window",
    submenu: [
      { role: "minimize", accelerator: `${PRIMARY_MODIFIER}+M` },
      { role: "zoom" },
    ],
  },
  ...(updatesEnabled ? [{
    label: "Help",
    submenu: [{ label: "Check for Updates…", action: "check-for-updates" }],
  }] : []),
]);

if (updatesEnabled) {
	ApplicationMenu.on("application-menu-clicked", (event) => {
		const { data } = event as { data: { action: string } };
		if (data.action === "check-for-updates") void checkForAppUpdate(true);
	});
}

const rpc = BrowserView.defineRPC<WizdlerRPC>({
	handlers: {
		requests: {
			fetchUrl: async (params) => {
				const { url: targetUrl, method, body, headers } = params;
				const init: RequestInit = {};
				if (method) init.method = method;
				if (body) init.body = body;
				if (headers) init.headers = headers;
				try {
					const res = await fetch(targetUrl, init);
					return { text: await res.text(), ok: res.ok };
				} catch (err: unknown) {
					return { text: (err as Error).message, ok: false };
				}
			},
		},
	},
});

const win = new BrowserWindow({
	title: "Wizdler Desktop",
	url,
	frame: {
		width: 1000,
		height: 750,
		x: 200,
		y: 100,
	},
	rpc,
});

win.maximize();

if (updatesEnabled) void checkForAppUpdate();

console.log("Wizdler Desktop started!");
