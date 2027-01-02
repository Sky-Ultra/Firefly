const key = "firefly-paragraph-share";
const change = "firefly:paragraph-share-change";
let enabled = false;

export function paragraphShareEnabled(): boolean {
	try {
		enabled = window.localStorage.getItem(key) === "true";
	} catch {
		// Preferences still work for this page in storage-restricted browsers.
	}
	return enabled;
}

export function setParagraphShare(enabledNow: boolean): void {
	enabled = enabledNow;
	try {
		window.localStorage.setItem(key, String(enabled));
	} catch {
		// Only the on/off preference is ever persisted.
	}
	window.dispatchEvent(new Event(change));
}

export function watchParagraphShare(
	update: (value: boolean) => void,
): () => void {
	const sync = () => update(paragraphShareEnabled());
	const onStorage = (event: StorageEvent) => {
		if (event.key === key || event.key === null) sync();
	};
	window.addEventListener(change, sync);
	window.addEventListener("storage", onStorage);
	sync();
	return () => {
		window.removeEventListener(change, sync);
		window.removeEventListener("storage", onStorage);
	};
}
