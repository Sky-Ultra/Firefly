export function confirmStory(message) {
	const dialog = document.createElement("dialog");
	if (typeof dialog.showModal !== "function")
		return Promise.resolve(window.confirm(message));
	if (document.querySelector(".story-confirm[open]"))
		return Promise.resolve(false);

	const focused = document.activeElement;
	dialog.className = "story-confirm";
	dialog.setAttribute("role", "alertdialog");
	dialog.setAttribute("aria-labelledby", "story-confirm-title");
	dialog.setAttribute("aria-describedby", "story-confirm-description");
	dialog.innerHTML = `<h2 id="story-confirm-title">确认操作</h2>
		<p id="story-confirm-description"></p>
		<form method="dialog" class="story-confirm-actions">
			<button type="submit" value="cancel" autofocus>取消</button>
			<button type="submit" value="confirm" data-story-glass-primary>确认</button>
		</form>`;
	dialog.querySelector("p").textContent = message;
	document.body.append(dialog);

	return new Promise((resolve) => {
		const form = dialog.querySelector("form");
		function finish(value) {
			if (dialog.hasAttribute("data-closing")) return;
			if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
				dialog.close(value);
				return;
			}
			dialog.dataset.closing = "";
			setTimeout(() => {
				if (dialog.open) dialog.close(value);
			}, 150);
		}

		form.addEventListener("submit", (event) => {
			event.preventDefault();
			finish(event.submitter?.value ?? "cancel");
		});
		dialog.addEventListener("cancel", (event) => {
			event.preventDefault();
			finish("cancel");
		});
		dialog.addEventListener("keydown", (event) => {
			if (event.metaKey && event.key === ".") {
				event.preventDefault();
				finish("cancel");
			}
		});
		dialog.addEventListener(
			"close",
			() => {
				dialog.remove();
				resolve(dialog.returnValue === "confirm");
				if (focused instanceof HTMLElement && focused.isConnected) {
					requestAnimationFrame(() => {
						if (document.activeElement === document.body)
							focused.focus({ preventScroll: true });
					});
				}
			},
			{ once: true },
		);
		dialog.showModal();
	});
}
