import { Updater, Utils } from "electrobun/main";

let checking = false;
let showResult = false;

export async function checkForAppUpdate(manual = false): Promise<void> {
	showResult ||= manual;
	if (checking) return;
	checking = true;

	try {
		let update = Updater.updateInfo();
		if (!update.updateReady) {
			update = await Updater.checkForUpdate();
			if (update.error) throw new Error(update.error);
			if (!update.updateAvailable) {
				if (showResult) {
					await Utils.showMessageBox({
						title: "Wizdler Desktop",
						message: "You’re running the latest version.",
					});
				}
				return;
			}

			await Updater.downloadUpdate();
			update = Updater.updateInfo();
			if (!update.updateReady) throw new Error(update.error || "Update download incomplete");
		}

		const { response } = await Utils.showMessageBox({
			type: "info",
			title: "Wizdler Desktop Update",
			message: `Wizdler Desktop ${update.version} is ready to install.`,
			detail: "Save any open SOAP requests before restarting. You can install later from Help → Check for Updates.",
			buttons: ["Restart to Update", "Later"],
			defaultId: 1,
			cancelId: 1,
		});
		if (response === 0) {
			showResult = true;
			await Updater.applyUpdate();
			const { error } = Updater.updateInfo();
			if (error) throw new Error(error);
		}
	} catch (error) {
		console.error("Wizdler Desktop update failed", error);
		if (showResult) {
			await Utils.showMessageBox({
				type: "error",
				title: "Wizdler Desktop Update",
				message: "Wizdler couldn’t complete the update. Please try again later.",
			});
		}
	} finally {
		checking = false;
		showResult = false;
	}
}
