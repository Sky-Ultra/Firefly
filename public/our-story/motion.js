/* Adapted from CC Our Story (MIT). Runs only in the standalone story document. */
(() => {
	const root = document.documentElement;
	const reduced = matchMedia("(prefers-reduced-motion: reduce)");
	const landscape = document.querySelector(".story-landscape");
	if (landscape && "IntersectionObserver" in window) {
		const horizon = new IntersectionObserver(([entry]) => {
			landscape.parentElement.classList.toggle(
				"is-still",
				!entry.isIntersecting,
			);
		});
		horizon.observe(landscape);
	}
	const header = document.getElementById("site-nav");
	if (header) {
		const links = header.querySelector("#story-navigation");
		const menuButton = header.querySelector(".nav-menu-toggle");
		const highlight = links.querySelector(".nav-highlight");
		const activeLink = () => links.querySelector('[aria-current="page"]');
		const mobile = window.matchMedia("(max-width: 960px)");
		const canHover = window.matchMedia("(hover: hover) and (pointer: fine)");
		let hoveredLink = null;
		if (root.classList.contains("nav-arrival")) {
			window.setTimeout(() => root.classList.remove("nav-arrival"), 1000);
		}

		const moveHighlight = () => {
			const focusedLink =
				links.contains(document.activeElement) &&
				document.activeElement.matches(":focus-visible")
					? document.activeElement
					: null;
			const target = hoveredLink || focusedLink || activeLink();
			links.classList.toggle(
				"has-highlight",
				!mobile.matches && Boolean(target),
			);
			if (!target || mobile.matches) return;
			highlight.style.setProperty(
				"--nav-highlight-x",
				`${target.offsetLeft}px`,
			);
			highlight.style.setProperty(
				"--nav-highlight-width",
				`${target.offsetWidth}px`,
			);
		};

		const setMenu = (open, restoreFocus = false) => {
			header.classList.toggle("is-menu-open", open);
			menuButton.setAttribute("aria-expanded", String(open));
			if (!open && restoreFocus && mobile.matches) menuButton.focus();
			links.inert = mobile.matches && !open;
			if (open)
				(activeLink() || links.querySelector("a")).focus({
					preventScroll: true,
				});
		};

		links.addEventListener("pointerover", (event) => {
			if (!canHover.matches || event.pointerType === "touch" || mobile.matches)
				return;
			const link = event.target.closest("a");
			if (link && link !== hoveredLink) {
				hoveredLink = link;
				moveHighlight();
			}
		});
		links.addEventListener("pointerleave", () => {
			hoveredLink = null;
			moveHighlight();
		});
		links.addEventListener("focusin", () => {
			hoveredLink = null;
			moveHighlight();
		});
		links.addEventListener("focusout", () => queueMicrotask(moveHighlight));

		menuButton.addEventListener("click", () =>
			setMenu(menuButton.getAttribute("aria-expanded") !== "true"),
		);
		header.addEventListener("focusout", (event) => {
			if (
				header.classList.contains("is-menu-open") &&
				event.relatedTarget &&
				!header.contains(event.relatedTarget)
			)
				setMenu(false);
		});
		document.addEventListener("click", (event) => {
			if (
				header.classList.contains("is-menu-open") &&
				!header.contains(event.target)
			) {
				setMenu(false, links.contains(document.activeElement));
			}
		});
		document.addEventListener("keydown", (event) => {
			if (event.key === "Escape" && header.classList.contains("is-menu-open"))
				setMenu(false, true);
		});
		const resetNav = () => {
			hoveredLink = null;
			setMenu(false, links.contains(document.activeElement));
			moveHighlight();
		};
		mobile.addEventListener("change", resetNav);
		links.addEventListener("click", (event) => {
			if (mobile.matches && event.target.closest("a")) setMenu(false, true);
		});
		new MutationObserver(moveHighlight).observe(links, {
			subtree: true,
			attributes: true,
			attributeFilter: ["aria-current"],
		});
		window.addEventListener("pageshow", (event) => {
			if (event.persisted) resetNav();
		});
		if ("ResizeObserver" in window)
			new ResizeObserver(moveHighlight).observe(links);
		else window.addEventListener("resize", moveHighlight);
		resetNav();
		requestAnimationFrame(() => highlight.classList.add("is-ready"));
	}

	const toTop = document.querySelector(".to-top");
	if (header || toTop) {
		const surface = header?.querySelector(".nav-inner");
		let frame = 0;
		let scrolled = false;
		const updateScroll = () => {
			frame = 0;
			const y = Math.max(0, window.scrollY);
			const distance = root.scrollHeight - root.clientHeight;
			if (header) {
				scrolled = y > (scrolled ? 24 : 42);
				header.classList.toggle("is-scrolled", scrolled);
				surface.style.setProperty(
					"--scroll-progress",
					distance > 0 ? Math.min(y / distance, 1) : 0,
				);
			}
			if (toTop && toTop.hidden !== y < 600) toTop.hidden = y < 600;
		};
		const scheduleScroll = () => {
			if (!frame) frame = requestAnimationFrame(updateScroll);
		};
		window.addEventListener("scroll", scheduleScroll, { passive: true });
		window.addEventListener("resize", scheduleScroll);
		window.addEventListener("pageshow", scheduleScroll);
		if ("ResizeObserver" in window)
			new ResizeObserver(scheduleScroll).observe(document.body);
		updateScroll();
	}

	if (toTop) {
		toTop.addEventListener("click", (event) => {
			const keyboard = event.detail === 0;
			if (keyboard)
				document.getElementById("story-main").focus({ preventScroll: true });
			window.scrollTo({
				top: 0,
				behavior: reduced.matches || keyboard ? "auto" : "smooth",
			});
		});
	}

	const counterObserver = new MutationObserver((entries) => {
		for (const { target, removedNodes } of entries) {
			if (reduced.matches || !target.animate || !target.getClientRects().length)
				continue;
			if (target.textContent === removedNodes[0]?.textContent) continue;
			target.animate(
				[
					{ opacity: 0.45, transform: "translateY(4px)" },
					{ opacity: 1, transform: "translateY(0)" },
				],
				{ duration: 210, easing: "cubic-bezier(.22, 1, .36, 1)" },
			);
		}
	});
	for (const value of document.querySelectorAll(
		".story-ledger dd, .story-blessings strong, .story-miss strong",
	)) {
		counterObserver.observe(value, { childList: true });
	}
	const refreshIcon = document.querySelector(".story-sync svg");
	refreshIcon?.closest("button").addEventListener("click", () => {
		if (!reduced.matches && refreshIcon.animate)
			refreshIcon.animate(
				{ rotate: ["0deg", "360deg"] },
				{ duration: 450, easing: "ease-out" },
			);
	});

	if (!("IntersectionObserver" in window)) return;
	const revealSelector =
		".story-section-head, .story-feature, .story-recent li, .sc-card, .ps-card, .story-admin-grid a, .sc-note, .ps-month";
	const observer = new IntersectionObserver(
		(entries) => {
			let order = 0;
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				observer.unobserve(entry.target);
				if (reduced.matches || entry.target.matches(":focus-within")) continue;
				entry.target.style.setProperty(
					"--reveal-stagger",
					`${Math.min(order++, 4) * 26}ms`,
				);
				entry.target.classList.add("motion-in-view");
			}
		},
		{ threshold: 0.12 },
	);

	const observeCards = (element) => {
		if (!(element instanceof Element)) return;
		if (element.matches(revealSelector)) observer.observe(element);
		for (const card of element.querySelectorAll(revealSelector))
			observer.observe(card);
	};
	// Remove the entrance animation so leaving a focused card never replays it.
	const clearReveal = (event) => {
		if (event.animationName !== "story-rise") return;
		event.target.classList.remove("motion-in-view");
	};
	document.addEventListener("animationend", clearReveal);
	document.addEventListener("animationcancel", clearReveal);
	observeCards(document.body);
	new MutationObserver((entries) => {
		for (const entry of entries) {
			if (!entry.target.hasAttribute("data-story-particles"))
				entry.addedNodes.forEach(observeCards);
		}
	}).observe(document.querySelector("main"), {
		childList: true,
		subtree: true,
	});
})();
