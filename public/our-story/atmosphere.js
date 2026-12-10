import { confirmStory } from "./story-dialog.js";

export function renderAtmosphere(state, { el, ctrl, group, action, post }) {
	const select = (parent, label) => {
		const wrap = el("label", label),
			field = el("select");
		wrap.append(field);
		parent.append(wrap);
		return field;
	};
	const options = (field, entries, selected) => {
		field.replaceChildren(
			...entries.map(([value, text]) => {
				const option = el("option", text);
				option.value = value;
				return option;
			}),
		);
		if (selected !== undefined) field.value = String(selected);
	};
	const label = (member) =>
		[member.avatar, member.name].filter(Boolean).join(" ");
	const members = group(
		"氛围组成员",
		"为每位成员设置人设、参与概率和等待时间。停用或移除成员后，已有留言会保留原署名。",
	);
	const pick = select(members, "编辑成员");
	const [nameL, name] = ctrl("角色名", "text"),
		[avatarL, avatar] = ctrl("文字或表情头像", "text");
	name.maxLength = 30;
	avatar.maxLength = 12;
	const personalityL = el("label", "人设与说话风格"),
		personality = el("textarea");
	personality.maxLength = 240;
	personalityL.append(personality);
	const [activeL, active] = ctrl("启用成员", "checkbox");
	const service = select(members, "模型服务");
	const [baseL, base] = ctrl("API 基础地址", "url");
	base.placeholder = "https://api.openai.com/v1";
	base.maxLength = 320;
	members.append(baseL);
	const protocol = select(members, "API 协议");
	options(
		protocol,
		[
			["responses", "Responses"],
			["chat", "Chat Completions"],
		],
		"responses",
	);
	const [keyL, key] = ctrl("API Key", "password");
	key.autocomplete = "new-password";
	key.maxLength = 2048;
	members.append(keyL);
	const [modelL, model] = ctrl("外部模型名称", "text");
	model.maxLength = 120;
	const providers = state.providers ?? [];
	members.append(
		modelL,
		el(
			"p",
			"选用外部服务并保存后，手动和自动试写都会向该服务发送角色人设和公开回忆的文字摘录。服务商按其规则计费。切回 Workers AI 并保存会清除本成员单独保存的密钥。",
		),
	);
	function showServiceFields() {
		const custom = service.value === "custom";
		baseL.hidden = protocol.parentElement.hidden = keyL.hidden = !custom;
		modelL.hidden = !service.value;
		key.value = "";
		const previous = current()?.provider;
		key.placeholder =
			previous?.custom &&
			previous.baseUrl === base.value.trim().replace(/\/$/, "") &&
			previous.protocol === protocol.value
				? "已保存，留空沿用"
				: "请输入此地址的 API Key";
	}
	base.addEventListener("input", showServiceFields);
	protocol.addEventListener("change", showServiceFields);
	service.addEventListener("change", () => {
		showServiceFields();
		model.value = "";
	});
	const number = (label, min, max) => {
		const [wrap, field] = ctrl(label, "number");
		field.min = min;
		field.max = max;
		return [wrap, field];
	};
	const [chanceL, chance] = number("自动参与概率（%）", 0, 100),
		[minL, min] = number("最短等待（分钟）", 1, 1440),
		[maxL, max] = number("最长等待（分钟）", 1, 1440);
	members.append(nameL, avatarL, personalityL, activeL, chanceL, minL, maxL);
	const current = () => state.members.find((m) => String(m.id) === pick.value);
	function showMember() {
		const m = current() ?? {
			name: "",
			avatar: "",
			personality: "",
			enabled: true,
			chance: 100,
			delayMin: 5,
			delayMax: 30,
		};
		name.value = m.name;
		avatar.value = m.avatar;
		personality.value = m.personality;
		active.checked = !!m.enabled;
		chance.value = m.chance;
		min.value = m.delayMin;
		max.value = m.delayMax;
		const external = m.provider;
		const entries = providers.map((p) => [
			p.baseUrl,
			p.baseUrl + " · " + p.protocol,
		]);
		if (
			external &&
			!external.custom &&
			!providers.some((p) => p.baseUrl === external.baseUrl)
		)
			entries.push([external.baseUrl, external.baseUrl + "（已移除）"]);
		options(
			service,
			[["", "Workers AI"], ...entries, ["custom", "自定义 API"]],
			external?.custom ? "custom" : (external?.baseUrl ?? ""),
		);
		base.value = external?.custom ? external.baseUrl : "";
		protocol.value = external?.custom ? external.protocol : "responses";
		showServiceFields();
		model.value = external?.model ?? "";
		remove.hidden = !current();
	}
	pick.addEventListener("change", showMember);
	action(members, "保存成员", async () => {
		const m = current();
		const selected =
			service.value === "custom"
				? {
						baseUrl: base.value.trim(),
						protocol: protocol.value,
						apiKey: key.value,
						custom: true,
					}
				: providers.find((p) => p.baseUrl === service.value);
		if (service.value && !selected) throw Error("请选择仍可用的模型服务。");
		const saved = await post("member", {
			id: m?.id,
			revision: m?.revision,
			name: name.value,
			avatar: avatar.value,
			personality: personality.value,
			enabled: active.checked,
			chance: chance.valueAsNumber,
			delayMin: min.valueAsNumber,
			delayMax: max.valueAsNumber,
			provider: selected ? { ...selected, model: model.value.trim() } : null,
		});
		state.members = state.members
			.filter((v) => v.id !== saved.id)
			.concat(saved)
			.sort((a, b) => a.id - b.id);
		refresh(saved.id);
		return "已保存成员「" + saved.name + "」。";
	});
	const remove = action(members, "移除成员", async () => {
		const m = current();
		if (!m || !(await confirmStory("移除「" + m.name + "」及其待执行互动？")))
			return "已取消。";
		await post("remove-member", { id: m.id, revision: m.revision });
		state.members = state.members.filter((v) => v.id !== m.id);
		refresh(state.members[0]?.id || "");
		return "成员已移除。";
	});

	const autoGroup = group(
		"自动互动",
		"发布允许评论的公开回忆后，根据成员的参与概率抽选并延时试写。草稿会出现在留言审核中。",
	);
	const [autoL, auto] = ctrl("发布后邀请成员", "checkbox", state.autoAI);
	autoGroup.append(autoL);
	const voices = select(autoGroup, "每条回忆最多邀请");
	options(
		voices,
		[1, 2, 3].map((n) => [n, n + " 位成员"]),
		state.voices,
	);
	action(autoGroup, "保存自动互动", async () => {
		await post("group", { autoAI: auto.checked, voices: Number(voices.value) });
		return auto.checked ? "自动互动已开启。" : "自动互动已关闭。";
	});
	const manual = group(
		"邀请成员试写",
		"选择一条公开回忆和一位已启用的成员，审阅草稿后可以直接发布。",
	);
	const usage = el("p");
	const showUsage = () => {
		usage.textContent =
			"今日生成调用 " +
			state.aiUsed +
			" / " +
			state.aiLimit +
			" 次（含自动互动，北京时间 08:00 重置）。";
	};
	showUsage();
	manual.append(usage);
	const author = select(manual, "发言成员");
	const record = select(manual, "公开回忆");
	options(
		record,
		state.memories.map((m) => [m.id, m.title]),
	);
	const draftL = el("label", "留言草稿"),
		draft = el("textarea");
	draft.maxLength = 300;
	draftL.append(draft);
	let generated = null,
		sequence = 0;
	function discard() {
		sequence++;
		generated = null;
		draft.value = "";
	}
	const generate = action(manual, "生成草稿", async () => {
		const seq = ++sequence;
		const result = await post("draft", {
			id: record.value,
			memberId: Number(author.value),
		});
		state.aiUsed = result.aiUsed;
		showUsage();
		if (seq !== sequence) return "选择已更改，请重新生成草稿。";
		generated = result;
		draft.value = result.text;
		return "草稿已生成，可修改后发布。";
	});
	manual.append(draftL);
	action(manual, "审核并发布", async () => {
		if (!generated || !draft.value.trim())
			throw Error("请先选择成员和回忆，生成草稿。");
		await post("publish", {
			...generated,
			id: record.value,
			text: draft.value,
		});
		discard();
		return "已发布 AI 留言。";
	});
	const hint = el("p");
	manual.append(hint);
	function refresh(id) {
		options(
			pick,
			[
				...state.members.map((m) => [
					m.id,
					label(m) + (m.enabled ? "" : "（已停用）"),
				]),
				["", "＋ 新成员"],
			],
			id,
		);
		showMember();
		const active = state.members.filter((m) => m.enabled);
		const previous = active.find((m) => String(m.id) === author.value);
		options(
			author,
			active.map((m) => [m.id, label(m)]),
			previous?.id ?? active[0]?.id,
		);
		updateAvailability();
		discard();
	}
	function updateAvailability() {
		const chosen = state.members.find((m) => String(m.id) === author.value);
		const external = chosen?.provider;
		if (!chosen) hint.textContent = "请先启用一位成员。";
		else if (!state.memories.length)
			hint.textContent = "发布允许评论的公开回忆后即可试写。";
		else if (
			external &&
			!external.custom &&
			!providers.some(
				(p) =>
					p.baseUrl === external.baseUrl && p.protocol === external.protocol,
			)
		)
			hint.textContent = "这位成员的外部服务已移除或配置有误，请重新选择。";
		else if (!external && !state.ai) hint.textContent = "尚未绑定 Workers AI。";
		else hint.textContent = "";
		generate.disabled = !!hint.textContent;
	}
	record.addEventListener("change", discard);
	author.addEventListener("change", () => {
		updateAvailability();
		discard();
	});
	refresh(state.members[0]?.id || "");
}
