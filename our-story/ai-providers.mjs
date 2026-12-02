import { Buffer } from "node:buffer";
import { createCipheriv, createDecipheriv } from "node:crypto";
import { fail } from "./security.mjs";

// Cloudflare's global fetch checks the resolved destination at connection time.
// Exclude our own zone, for which Workers can otherwise route directly to origin.
function publicBase(value) {
	if (typeof value !== "string" || value.length > 320) return false;
	const match = /^https:\/\/([a-z0-9.-]+)((?:\/[a-zA-Z0-9_-]+)*)$/.exec(value);
	if (!match || match[0] !== value) return false;
	const host = match[1],
		labels = host.split(".");
	return (
		host.length <= 253 &&
		labels.length >= 2 &&
		labels.every((label) =>
			/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label),
		) &&
		/^[a-z]{2,63}$/.test(labels.at(-1)) &&
		!/(?:^|\.)(?:localhost|localdomain|local|internal|intranet|lan|home|corp|test|example|invalid|onion|arpa|alt|xiaoxiaoboluo\.cn|xiaoxiaoboluo\.workers\.dev)$/.test(
			host,
		)
	);
}

function services(env) {
	const raw = env.STORY_AI_PROVIDERS;
	if (typeof raw !== "string" || raw.length > 24000) return [];
	let items;
	try {
		items = JSON.parse(raw);
	} catch {
		return [];
	}
	if (!Array.isArray(items) || items.length > 8) return [];
	const result = [];
	for (const item of items) {
		const protocol = item?.protocol ?? "responses";
		if (
			!publicBase(item?.baseUrl) ||
			!["responses", "chat"].includes(protocol) ||
			!validKey(item.apiKey) ||
			result.some((s) => s.baseUrl === item.baseUrl)
		)
			return [];
		result.push({ baseUrl: item.baseUrl, protocol, apiKey: item.apiKey });
	}
	return result;
}

export function providerOptions(env) {
	return services(env).map(({ baseUrl, protocol }) => ({ baseUrl, protocol }));
}

const validKey = (key) =>
	typeof key === "string" &&
	key.length >= 1 &&
	key.length <= 2048 &&
	!/[^A-Za-z0-9._~+/=-]/.test(key);
const wrapKey = "story:ai:wrapping-key:v1";
const context = (id, baseUrl, protocol) =>
	Buffer.from(JSON.stringify(["story-ai-key-v1", id, baseUrl, protocol]));

// The hidden DO KV table cannot be read with SQL. Store an authenticated
// envelope in preferences, bound to this member and this exact API destination.
function seal(kv, id, baseUrl, protocol, apiKey) {
	let key = kv.get(wrapKey);
	if (!key) {
		key = crypto.getRandomValues(new Uint8Array(32));
		kv.put(wrapKey, key);
	}
	const iv = crypto.getRandomValues(new Uint8Array(12));
	const cipher = createCipheriv("aes-256-gcm", key, iv);
	cipher.setAAD(context(id, baseUrl, protocol));
	const ciphertext = Buffer.concat([
		cipher.update(apiKey, "utf8"),
		cipher.final(),
	]);
	return Buffer.concat([iv, cipher.getAuthTag(), ciphertext]).toString(
		"base64",
	);
}
function unseal(kv, id, selection) {
	try {
		const bytes = Buffer.from(selection.sealedKey, "base64");
		const decipher = createDecipheriv(
			"aes-256-gcm",
			kv.get(wrapKey),
			bytes.subarray(0, 12),
		);
		decipher.setAAD(context(id, selection.baseUrl, selection.protocol));
		decipher.setAuthTag(bytes.subarray(12, 28));
		return Buffer.concat([
			decipher.update(bytes.subarray(28)),
			decipher.final(),
		]).toString("utf8");
	} catch {
		fail(503, "无法读取此成员的密钥，请重新输入 API Key。");
	}
}
export function publicProvider(provider) {
	if (!provider) return null;
	const { baseUrl, protocol, model } = provider;
	return provider.custom
		? { baseUrl, protocol, model, custom: true }
		: { baseUrl, protocol, model };
}
export function selectProvider(env, selection, previous, id, kv) {
	if (selection === null) return null; // Workers AI
	if (
		typeof selection?.model !== "string" ||
		!/^[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,119}$/.test(selection.model) ||
		/\s/.test(selection.model)
	)
		fail(400, "请选择已配置的模型服务，并填写有效的模型名称。");
	if (selection.custom === true) {
		const { protocol, model, apiKey } = selection;
		const baseUrl =
			typeof selection.baseUrl === "string"
				? selection.baseUrl.replace(/\/$/, "")
				: "";
		if (!publicBase(baseUrl) || !["responses", "chat"].includes(protocol))
			fail(400, "请填写公网 HTTPS API 基础地址，并选择兼容协议。");
		let sealedKey;
		if (apiKey === undefined || apiKey === "") {
			if (
				!previous?.custom ||
				previous.baseUrl !== baseUrl ||
				previous.protocol !== protocol ||
				!previous.sealedKey
			)
				fail(400, "首次配置或更换地址、协议时，请重新输入 API Key。");
			sealedKey = previous.sealedKey;
		} else {
			if (!validKey(apiKey)) fail(400, "API Key 格式无效。");
			sealedKey = seal(kv, id, baseUrl, protocol, apiKey);
		}
		return { baseUrl, protocol, model, custom: true, sealedKey };
	}
	const service = providerOptions(env).find(
		(s) => s.baseUrl === selection.baseUrl && s.protocol === selection.protocol,
	);
	if (!service) fail(400, "请选择已配置的模型服务。");
	return { ...service, model: selection.model };
}

const maxBytes = 24 * 1024;
async function readResult(response) {
	if (
		!response.ok ||
		!response.body ||
		Number(response.headers.get("Content-Length")) > maxBytes
	) {
		response.body?.cancel().catch(() => {});
		throw Error();
	}
	const reader = response.body.getReader(),
		decoder = new TextDecoder();
	let size = 0,
		raw = "";
	for (;;) {
		const { value, done } = await reader.read();
		if (done) return JSON.parse(raw + decoder.decode());
		size += value.byteLength;
		if (size > maxBytes) {
			reader.cancel().catch(() => {});
			throw Error();
		}
		raw += decoder.decode(value, { stream: true });
	}
}
function responseText(data) {
	if (data.status && data.status !== "completed") return "";
	if (typeof data.output_text === "string") return data.output_text;
	return (data.output ?? [])
		.filter((item) => item.type === "message" && item.role === "assistant")
		.flatMap((item) => item.content ?? [])
		.filter(
			(part) => part.type === "output_text" && typeof part.text === "string",
		)
		.map((part) => part.text)
		.join("");
}

export function modelRunner(env, selection, id, kv) {
	if (!selection) {
		if (!env.STORY_AI) fail(503, "尚未绑定 Workers AI。");
		return (payload) =>
			env.STORY_AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", payload);
	}
	if (
		selection.custom &&
		(!publicBase(selection.baseUrl) ||
			!["responses", "chat"].includes(selection.protocol))
	)
		fail(503, "请重新配置此成员的外部模型服务。");
	const service = selection.custom
		? selection
		: services(env).find(
				(s) =>
					s.baseUrl === selection.baseUrl && s.protocol === selection.protocol,
			);
	if (!service) fail(503, "这位成员的外部服务已移除或配置有误，请重新选择。");
	return async ({ messages, max_tokens }) => {
		const apiKey = selection.custom
			? unseal(kv, id, selection)
			: service.apiKey;
		const chat = service.protocol === "chat";
		const body = chat
			? { model: selection.model, messages, max_tokens }
			: {
					model: selection.model,
					instructions: messages[0].content,
					input: messages[1].content,
					max_output_tokens: max_tokens,
					store: false,
				};
		try {
			const response = await fetch(
				service.baseUrl + (chat ? "/chat/completions" : "/responses"),
				{
					method: "POST",
					// Old Worker compatibility dates support manual redirects. readResult
					// rejects the 3xx response without forwarding the Authorization header.
					redirect: "manual",
					signal: AbortSignal.timeout(15000),
					headers: {
						"Content-Type": "application/json",
						Authorization: "Bearer " + apiKey,
					},
					body: JSON.stringify(body),
				},
			);
			const data = await readResult(response);
			const text = chat
				? data.choices?.[0]?.message?.content
				: responseText(data);
			if (typeof text !== "string" || !text.trim() || text.includes(apiKey))
				throw Error();
			return { response: text };
		} catch {
			fail(502, "外部模型未返回可用的草稿，请检查服务配置或稍后重试。");
		}
	};
}
