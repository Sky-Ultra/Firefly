import { fail, json } from "./security.mjs";

export function initHearts(sql) {
	sql.exec(
		"CREATE TABLE IF NOT EXISTS story_heart_totals (id INTEGER PRIMARY KEY,total INTEGER NOT NULL,owner_taps INTEGER NOT NULL)",
	);
	sql.exec("INSERT OR IGNORE INTO story_heart_totals VALUES(1,500,0)");
	sql.exec(
		"CREATE TABLE IF NOT EXISTS story_heart_days (day INTEGER NOT NULL, visitor TEXT NOT NULL, amount INTEGER NOT NULL, PRIMARY KEY(day,visitor))",
	);
	sql.exec(
		"CREATE TABLE IF NOT EXISTS story_heart_batches (id TEXT PRIMARY KEY, visitor TEXT NOT NULL, received INTEGER NOT NULL, day INTEGER NOT NULL)",
	);
	sql.exec(
		"CREATE INDEX IF NOT EXISTS story_batch_days ON story_heart_batches(day)",
	);
	sql.exec(
		"CREATE TABLE IF NOT EXISTS story_heart_stats (day INTEGER PRIMARY KEY, today INTEGER NOT NULL, people INTEGER NOT NULL)",
	);
	sql.exec(
		"INSERT OR IGNORE INTO story_heart_stats SELECT day,SUM(amount),count(*) FROM story_heart_days GROUP BY day",
	);
}
const dayKey = () => Math.floor((Date.now() + 8 * 3600000) / 86400000);
function summary(sql) {
	const { total, owner_taps: ownerTaps } = sql
		.exec("SELECT total,owner_taps FROM story_heart_totals WHERE id=1")
		.one();
	const { today, people } = sql
		.exec("SELECT today,people FROM story_heart_stats WHERE day=?", dayKey())
		.toArray()[0] ?? { today: 0, people: 0 };
	return { total, today, people, ownerTaps };
}
export async function heartRoute({
	path,
	method,
	sql,
	storage,
	clientKey,
	admin,
	input,
}) {
	if (path !== "/heart") return null;
	if (method === "GET") return json(summary(sql));
	if (method !== "POST") fail(405, "请求方式有误。");
	const { id, count, at } = await input(500);
	if (
		typeof id !== "string" ||
		!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(
			id,
		) ||
		!Number.isInteger(count) ||
		count < 1 ||
		count > 20 ||
		!Number.isSafeInteger(at) ||
		Math.abs(Date.now() - at) > 86400000
	)
		fail(400, "这批心动已过期，请再试一次。");
	const visitor = admin ? "owner" : clientKey,
		day = dayKey();
	const accepted = storage.transactionSync(() => {
		const old = sql
			.exec("SELECT visitor,received FROM story_heart_batches WHERE id=?", id)
			.toArray()[0];
		if (old) {
			if (old.visitor !== visitor) fail(409, "请重新送出心动。");
			return old.received;
		}
		const used =
			sql
				.exec(
					"SELECT amount FROM story_heart_days WHERE day=? AND visitor=?",
					day,
					visitor,
				)
				.toArray()[0]?.amount ?? 0;
		const n = Math.min(count, 99 - used);
		if (n < 1) fail(429, "今天的 99 颗心意都已送达，明天见。");
		sql.exec(
			"INSERT INTO story_heart_days VALUES(?,?,?) ON CONFLICT(day,visitor) DO UPDATE SET amount=amount+excluded.amount",
			day,
			visitor,
			n,
		);
		sql.exec(
			"UPDATE story_heart_totals SET total=total+?,owner_taps=owner_taps+? WHERE id=1",
			n,
			admin ? n : 0,
		);
		sql.exec(
			"INSERT INTO story_heart_stats VALUES(?,?,?) ON CONFLICT(day) DO UPDATE SET today=today+excluded.today,people=people+excluded.people",
			day,
			n,
			used === 0 ? 1 : 0,
		);
		sql.exec(
			"INSERT INTO story_heart_batches VALUES(?,?,?,?)",
			id,
			visitor,
			n,
			day,
		);
		return n;
	});
	return json({ ...summary(sql), accepted });
}
