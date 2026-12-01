self.addEventListener("install", (event) =>
	event.waitUntil(self.skipWaiting()),
);
self.addEventListener("activate", (event) =>
	event.waitUntil(self.clients.claim()),
);
self.addEventListener("push", (event) =>
	event.waitUntil(
		self.registration.showNotification("恋爱纪实", {
			body: "有一份新提醒，可以到后台看看。",
			icon: "/our-story/icon-192.png",
			tag: "our-story-updates",
		}),
	),
);
self.addEventListener("notificationclick", (event) => {
	event.notification.close();
	event.waitUntil(
		(async () => {
			const dest = new URL("/our-story/admin/", self.location.origin).href;
			for (const client of await self.clients.matchAll({ type: "window" }))
				if (client.url.startsWith(dest)) return client.focus();
			return self.clients.openWindow(dest);
		})(),
	);
});
