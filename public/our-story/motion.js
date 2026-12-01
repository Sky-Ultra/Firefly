/* Adapted from CC Our Story (MIT). Runs only in the standalone story document. */
(() => {
	const root = document.documentElement;
	const reduced = matchMedia("(prefers-reduced-motion: reduce)");
	const header = document.getElementById("site-nav");
	if (header) {
		const links = header.querySelector("#story-navigation");
		const menuButton = header.querySelector(".nav-menu-toggle");
		const highlight = links.querySelector(".nav-highlight");
		const activeLink = () => links.querySelector('[aria-current="page"]');
		const mobile = window.matchMedia("(max-width: 820px)");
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
		updateScroll();
	}

	if (toTop) {
		toTop.addEventListener("click", () => {
			window.scrollTo({
				top: 0,
				behavior: reduced.matches ? "auto" : "smooth",
			});
		});
	}

	const ambience = document.querySelector(".story-ambience");
	const scrollRoot = document.scrollingElement;

	if (ambience && scrollRoot) {
		let frame = 0;
		const updateAmbience = () => {
			frame = 0;
			if (reduced.matches) return;

			const distance = scrollRoot.scrollHeight - scrollRoot.clientHeight;
			const progress =
				distance > 0
					? Math.min(1, Math.max(0, scrollRoot.scrollTop / distance))
					: 0;
			ambience.style.setProperty("--ambience-scroll", progress.toFixed(4));
		};
		const scheduleAmbience = () => {
			if (!frame) frame = requestAnimationFrame(updateAmbience);
		};

		window.addEventListener("scroll", scheduleAmbience, { passive: true });
		window.addEventListener("resize", scheduleAmbience);
		window.addEventListener("pageshow", scheduleAmbience);
		reduced.addEventListener("change", scheduleAmbience);
		updateAmbience();
	}

	const touchTargets =
		'button, input[type="submit"], .btn, .site-nav a, .story-feature, .story-recent a, .sc-card, .story-admin-grid a';
	const keyAnimations = new WeakMap();

	document.addEventListener("click", (event) => {
		if (
			reduced.matches ||
			event.defaultPrevented ||
			!(event.target instanceof Element)
		)
			return;
		const control = event.target.closest(touchTargets);
		if (
			!control ||
			control.matches(':disabled, [aria-disabled="true"], .story-heart-button')
		)
			return;

		if (event.detail === 0) {
			if (typeof control.animate !== "function") return;
			keyAnimations.get(control)?.cancel();
			const pressed =
				getComputedStyle(control).getPropertyValue("--press-scale").trim() ||
				".96";
			const animation = control.animate([{ scale: pressed }, { scale: "1" }], {
				duration: 190,
				easing: "cubic-bezier(.22, 1, .36, 1)",
			});
			keyAnimations.set(control, animation);
			return;
		}

		if (document.querySelectorAll(".action-spark").length >= 6) return;
		const spark = document.createElement("span");
		spark.className = "action-spark";
		spark.setAttribute("aria-hidden", "true");
		spark.style.setProperty("--spark-x", `${event.clientX}px`);
		spark.style.setProperty("--spark-y", `${event.clientY}px`);
		spark.addEventListener("animationend", () => spark.remove(), {
			once: true,
		});
		document.body.append(spark);
		window.setTimeout(() => spark.remove(), 450);
	});

	if (!("IntersectionObserver" in window)) return;
	const revealSelector =
		".story-section-head, .story-feature, .story-recent li, .sc-card, .ps-card, .story-admin-grid a";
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
		element
			.querySelectorAll(revealSelector)
			.forEach((card) => observer.observe(card));
	};
	observeCards(document.body);
	new MutationObserver((entries) => {
		for (const entry of entries) entry.addedNodes.forEach(observeCards);
	}).observe(document.querySelector("main"), {
		childList: true,
		subtree: true,
	});
})();
