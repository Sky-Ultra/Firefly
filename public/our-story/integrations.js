const el = (tag, text) => {
	const node = document.createElement(tag);
	if (text) node.textContent = text;
	return node;
};
const ctrl = (label, type, value = "") => {
	const wrap = el("label", label),
		field = el("input");
	field.type = type;
	if (type === "checkbox") field.checked = !!value;
	else field.value = value;
	wrap.append(field);
	return [wrap, field];
};
const button = (label) => {
	const b = el("button", label);
	b.type = "button";
	return b;
};
export async function renderIntegrations(panel, section, { api, admin }) {
	if (!admin) return;
	const state = await api("/integrations");
	const title = el("h2", "通知与氛围组"),
		status = el("p");
	status.setAttribute("role", "status");
	panel.replaceChildren(title, status);
	const group = (title, desc) => {
		const g = el("section");
		g.className = "story-settings-block";
		g.append(el("h3", title), el("p", desc));
		panel.append(g);
		return g;
	};
	const post = (path, body) =>
		api("/integrations/" + path, { method: "POST", body });
	const action = (g, label, fn) => {
		const b = button(label);
		b.addEventListener("click", async () => {
			b.disabled = true;
			status.textContent = "正在处理…";
			try {
				status.textContent = (await fn()) || "已保存。";
			} catch (e) {
				status.textContent = e.message || "操作失败。";
			} finally {
				b.disabled = false;
			}
		});
		g.append(b);
	};
	const push = group(
		"浏览器通知",
		"有访客留言待审时，最多每 15 分钟合并提醒一次。仅发送后台入口。",
	);
	const deviceCount = el("p", "已绑定 " + state.devices + " 台设备");
	push.append(deviceCount);
	if ("serviceWorker" in navigator && "PushManager" in window) {
		const reg = () =>
			navigator.serviceWorker
				.register("/our-story/sw.js", { scope: "/our-story/" })
				.then(() => navigator.serviceWorker.ready);
		action(push, "开启本机通知", async () => {
			if ((await Notification.requestPermission()) !== "granted")
				throw Error("浏览器未授予通知权限。");
			const registration = await reg(),
				{ key } = await api("/integrations/key");
			const raw = Uint8Array.from(
				atob(
					key.replace(/-/g, "+").replace(/_/g, "/") +
						"=".repeat((4 - (key.length % 4)) % 4),
				),
				(c) => c.charCodeAt(0),
			);
			const sub =
				(await registration.pushManager.getSubscription()) ||
				(await registration.pushManager.subscribe({
					userVisibleOnly: true,
					applicationServerKey: raw,
				}));
			await post("device", { endpoint: sub.endpoint });
			deviceCount.textContent =
				"已绑定 " + (await api("/integrations")).devices + " 台设备";
			return "本机通知已开启。";
		});
		action(push, "移除本机通知", async () => {
			const sub = await (await reg()).pushManager.getSubscription();
			if (sub) {
				await post("device", { endpoint: sub.endpoint, remove: true });
				await sub.unsubscribe();
			}
			deviceCount.textContent =
				"已绑定 " + (await api("/integrations")).devices + " 台设备";
			return "本机通知已关闭。";
		});
	} else
		push.append(
			el(
				"p",
				"此浏览器未提供推送功能。iPhone 可从 Safari 添加到主屏幕后打开。",
			),
		);
	const mail = group(
		"邮件通知",
		"可使用已有邮箱的 SMTP 授权码，通过 465 端口及 TLS 发送。",
	);
	const [fromL, from] = ctrl("发件邮箱", "email", state.mail.from),
		[toL, to] = ctrl("收件邮箱", "email", state.mail.to),
		[codeL, code] = ctrl("SMTP 授权码", "password"),
		[enabledL, enabled] = ctrl("启用邮件", "checkbox", state.mail.enabled);
	const hostL = el("label", "邮件服务器"),
		host = el("select");
	for (const h of state.hosts) {
		const o = el("option", h);
		o.value = h;
		host.append(o);
	}
	host.value = state.mail.host;
	hostL.append(host);
	code.autocomplete = "new-password";
	if (state.mail.configured) code.placeholder = "留空沿用已保存的授权码";
	mail.append(hostL, fromL, toL, codeL, enabledL);
	action(mail, "保存邮箱", async () => {
		await post("mail", {
			host: host.value,
			from: from.value.trim(),
			to: to.value.trim(),
			secret: code.value,
			enabled: enabled.checked,
		});
		code.value = "";
		code.placeholder = "留空沿用已保存的授权码";
	});
	action(mail, "移除邮箱配置", async () => {
		if (!confirm("移除已保存的邮箱和授权码？")) return "已取消。";
		await post("mail", { remove: true });
		from.value = to.value = code.value = "";
		code.placeholder = "";
		enabled.checked = false;
		return "邮箱配置已移除。";
	});
	action(mail, "测试已启用渠道", async () => {
		const v = await post("test", {});
		return "已送达 " + v.sent + " 个渠道。";
	});
	const daily = group(
		"日期提醒",
		"已开启通知渠道时，最多每天北京时间 09:00 核对一次。通知只提示查看后台。",
	);
	const [annL, ann] = ctrl(
		"纪念日当天提醒",
		"checkbox",
		state.reminders?.anniversary,
	);
	const [cycleL, cycle] = ctrl("周期提醒", "checkbox", state.reminders?.cycle);
	daily.append(annL, cycleL);
	action(daily, "保存日期提醒", async () => {
		await post("reminders", { anniversary: ann.checked, cycle: cycle.checked });
	});
	const usage = group(
		"今日互动预算",
		"只统计恋爱纪实，按北京时间 08:00 重置。小批预留中可能包含尚未使用的额度。",
	);
	const budget = await api("/budget");
	usage.append(
		el(
			"p",
			"相册 " +
				(budget.photoBytes / 1048576).toFixed(1) +
				" / 80 MiB · 数据库 " +
				(budget.databaseBytes / 1048576).toFixed(1) +
				" MiB",
		),
	);
	for (const [key, v] of Object.entries(budget.buckets)) {
		const names = {
			visitorRequests: "访客请求",
			adminRequests: "管理请求",
			authRequests: "登录及初始化",
			visitorMutations: "访客写入批次",
			adminMutations: "管理写入批次",
		};
		usage.append(
			el(
				"p",
				(names[key] || v.label || key) +
					" · 已用 " +
					(v.usedExact ? v.used : v.used + "–" + v.usedUpperBound) +
					"，已预留 " +
					v.reserved +
					" / " +
					v.limit,
			),
		);
	}
	const ai = group(
		"氛围组",
		"仅使用允许评论的公开回忆。每天最多生成三条，自动生成的留言先进入后台审核。",
	);
	const [whoL, who] = ctrl("角色名", "text", state.persona),
		[autoL, auto] = ctrl(
			"发布回忆后自动生成待审留言",
			"checkbox",
			state.autoAI,
		);
	who.maxLength = 30;
	ai.append(whoL, autoL);
	action(ai, "保存角色设置", async () => {
		await post("persona", { persona: who.value, autoAI: auto.checked });
	});
	if (!state.memories.length) {
		ai.append(el("p", "发布一条允许评论的公开回忆后，可以在这里试写留言。"));
		return;
	}
	const choose = el("select");
	for (const m of state.memories) {
		const o = el("option", m.title);
		o.value = m.id;
		choose.append(o);
	}
	const record = el("label", "公开回忆");
	record.append(choose);
	ai.append(record);
	const draft = el("textarea");
	draft.setAttribute("aria-label", "留言草稿");
	draft.maxLength = 300;
	action(ai, "生成留言草稿", async () => {
		const id = choose.value;
		const res = await post("draft", { id });
		if (choose.value === id) {
			draft.dataset.id = id;
			draft.value = res.text;
		}
		return "草稿已生成。";
	});
	choose.addEventListener("change", () => {
		draft.value = "";
		delete draft.dataset.id;
	});
	ai.append(draft);
	action(ai, "发布为 AI 留言", async () => {
		if (!draft.value.trim() || draft.dataset.id !== choose.value)
			throw Error("请先生成这条回忆的草稿。");
		await post("publish", { id: choose.value, text: draft.value });
		draft.value = "";
		return "已发布。";
	});
}
