import { connect } from "cloudflare:sockets";
export const smtpHosts = [
	"smtp.qq.com",
	"smtp.163.com",
	"smtp.126.com",
	"smtp.gmail.com",
	"smtp.exmail.qq.com",
	"smtp.mail.me.com",
];
export const mailAddress = (s) =>
	typeof s === "string" &&
	s.length <= 200 &&
	/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(s);
const b64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
export async function sendMail(cfg) {
	if (
		!smtpHosts.includes(cfg.host) ||
		!mailAddress(cfg.from) ||
		!mailAddress(cfg.to)
	)
		throw Error("invalid mail settings");
	const socket = connect(
			{ hostname: cfg.host, port: 465 },
			{ secureTransport: "on" },
		),
		reader = socket.readable.getReader(),
		writer = socket.writable.getWriter();
	const decoder = new TextDecoder(),
		encoder = new TextEncoder();
	let buffer = "";
	const max = setTimeout(() => {
		socket.close().catch(() => {});
	}, 10000);
	async function expect(code) {
		for (let lines = 0; lines < 60; lines++) {
			while (!buffer.includes("\r\n")) {
				const { done, value } = await reader.read();
				if (done) throw Error("mail connection closed");
				buffer += decoder.decode(value, { stream: true });
				if (buffer.length > 32000) throw Error("mail response too long");
			}
			const end = buffer.indexOf("\r\n"),
				line = buffer.slice(0, end);
			buffer = buffer.slice(end + 2);
			if (!line.startsWith(code)) throw Error("mail rejected");
			if (line[3] === " ") return;
		}
		throw Error("invalid SMTP response");
	}
	const command = async (line, code) => {
		await writer.write(encoder.encode(line + "\r\n"));
		await expect(code);
	};
	try {
		await expect("220");
		await command("EHLO xiaoxiaoboluo.cn", "250");
		await command("AUTH LOGIN", "334");
		await command(b64(cfg.from), "334");
		await command(b64(cfg.secret), "235");
		await command("MAIL FROM:<" + cfg.from + ">", "250");
		await command("RCPT TO:<" + cfg.to + ">", "250");
		await command("DATA", "354");
		const headers = [
			"From: <" + cfg.from + ">",
			"To: <" + cfg.to + ">",
			"Date: " + new Date().toUTCString(),
			"Message-ID: <" + crypto.randomUUID() + "@xiaoxiaoboluo.cn>",
			"Subject: =?UTF-8?B?" + b64("恋爱纪实 · 后台提醒") + "?=",
			"MIME-Version: 1.0",
			"Content-Type: text/plain; charset=utf-8",
			"Content-Transfer-Encoding: base64",
		];
		await command(
			headers.join("\r\n") +
				"\r\n\r\n" +
				b64(
					"恋爱纪实有一份新提醒，可在后台查看。\nhttps://xiaoxiaoboluo.cn/our-story/admin/",
				) +
				"\r\n.",
			"250",
		);
	} finally {
		clearTimeout(max);
		reader.releaseLock();
		writer.releaseLock();
		await socket.close().catch(() => {});
	}
}
