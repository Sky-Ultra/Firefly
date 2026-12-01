// Run locally. The one-time production initializer never stores a password in Git.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { pbkdf2Sync, randomBytes, sign } from "node:crypto";
import { stdin, stdout } from "node:process";

const origin = process.argv[2] || "https://xiaoxiaoboluo.cn";
if (
	origin !== "https://xiaoxiaoboluo.cn" &&
	!/^http:\/\/(127\.0\.0\.1|localhost):[0-9]+$/.test(origin)
)
	throw Error("Unknown target");
const username = "xiaoxiaoboluo";
async function readPassword() {
	if (!stdin.isTTY) {
		let raw = "";
		for await (const part of stdin) raw += part;
		return raw.replace(/[\r\n]+$/, "");
	}
	stdout.write("Administrator password (hidden): ");
	stdin.setRawMode(true);
	stdin.resume();
	stdin.setEncoding("utf8");
	let value = "";
	try {
		for await (const chunk of stdin) {
			for (const c of chunk) {
				if (c === "\u0003") throw Error("Cancelled");
				if (c === "\r" || c === "\n") return value;
				if (c === "\b" || c === "\u007f") value = value.slice(0, -1);
				else value += c;
			}
		}
	} finally {
		stdin.setRawMode(false);
		stdin.pause();
		stdout.write("\n");
	}
	return value;
}
const password = await readPassword();
if (!password || password.length > 256) throw Error("Invalid password");
const post = (path, body, cookie) =>
	fetch(origin + "/api/story/" + path, {
		method: "POST",
		redirect: "error",
		headers: {
			"Content-Type": "application/json",
			Origin: origin,
			...(cookie ? { Cookie: cookie } : {}),
		},
		body: JSON.stringify(body),
		signal: AbortSignal.timeout(20000),
	});
if (!process.argv.includes("--verify-only")) {
	const file =
		process.env.OUR_STORY_SIGNING_KEY ||
		join(
			process.env.LOCALAPPDATA,
			"FireflyMaintenance",
			"OurStory",
			"owner.pem",
		);
	const privateKey = await readFile(file);
	const salt = randomBytes(16).toString("base64"),
		time = Date.now(),
		verifier = pbkdf2Sync(
			password,
			Buffer.from(salt, "base64"),
			100000,
			32,
			"sha256",
		).toString("base64");
	const signature = sign(
		null,
		Buffer.from(
			JSON.stringify([
				"firefly-our-story-initialize-v1",
				username,
				salt,
				verifier,
				time,
			]),
		),
		privateKey,
	).toString("base64");
	const init = await post("initialize", {
		username,
		time,
		salt,
		verifier,
		signature,
	});
	await init.text();
	if (init.status !== 201 && init.status !== 409)
		throw Error("Initialize HTTP " + init.status);
	console.log(
		init.status === 201
			? "Initialized single administrator"
			: "Existing administrator preserved",
	);
}
const login = await post("login", { username, password });
await login.text();
if (login.status !== 200) throw Error("Login HTTP " + login.status);
const cookie = login.headers.get("set-cookie")?.split(";")[0];
if (!cookie) throw Error("Session not issued");
const read = async (p) =>
	fetch(origin + "/api/story/" + p, {
		headers: { Cookie: cookie },
		redirect: "error",
		signal: AbortSignal.timeout(20000),
	});
try {
	if (!(await (await read("session")).json()).admin)
		throw Error("Session verification failed");
	for (const path of ["integrations", "cycles", "affinity"]) {
		const result = await read(path);
		await result.text();
		if (result.status !== 200)
			throw Error("Manager route " + path + " HTTP " + result.status);
	}
} finally {
	const res = await post("logout", {}, cookie);
	await res.text();
	if (!res.ok) throw Error("Logout failed");
}
if ((await (await read("session")).json()).admin)
	throw Error("Session revocation failed");
console.log("Verified administrator login, management routes and logout");
