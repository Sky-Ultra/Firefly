// A lease is charged in SQLite before this Durable Object can spend it.
// Leases never transfer to a restarted instance.
const DAY = 86400000;
const limits = {
	visitorRequests: { limit: 38000, batch: 20 },
	adminRequests: { limit: 1900, batch: 10 },
	authRequests: { limit: 100, batch: 4 },
	visitorMutations: { limit: 2100, batch: 7 },
	adminMutations: { limit: 400, batch: 4 },
};
const lanes = Object.keys(limits);
const zeroes = () => Object.fromEntries(lanes.map((lane) => [lane, 0]));
const table = "story_api_budget";
const first = (sql, query, ...args) => [...sql.exec(query, ...args)][0];

function rejected(now, reset, bucket) {
	throw Object.assign(
		new Error("小宇宙的这项每日额度已用完，请在 UTC 零点后再试。"),
		{
			status: 429,
			quota: true,
			bucket,
			retryAfter: Math.max(1, Math.ceil((reset - now) / 1000)),
		},
	);
}
function lanesFor(admin, method, path) {
	if (
		admin !== true &&
		method === "POST" &&
		(path === "/login" || path === "/initialize")
	)
		return ["authRequests"];
	const base = admin === true ? "adminRequests" : "visitorRequests";
	return method === "GET" || method === "HEAD"
		? [base]
		: [base, admin === true ? "adminMutations" : "visitorMutations"];
}

export class StoryBudget {
	constructor(sql) {
		this.sql = sql;
		this.day = null;
		this.left = zeroes();
		this.pending = zeroes();
		this.sealed = new Set();
		const columns = lanes.flatMap((lane) => [
			`${lane} INTEGER NOT NULL DEFAULT 0`,
			`${lane}Used INTEGER NOT NULL DEFAULT 0`,
		]);
		sql.exec(
			`CREATE TABLE IF NOT EXISTS ${table}(id INTEGER PRIMARY KEY CHECK(id=1),day INTEGER NOT NULL,${columns.join(",")})`,
		);
	}
	record() {
		return first(this.sql, `SELECT * FROM ${table} WHERE id=1`);
	}
	remember(row) {
		for (const lane of lanes)
			if (row[lane] >= limits[lane].limit) this.sealed.add(lane);
	}
	prepare(now) {
		const day = Math.floor(now / DAY);
		if (this.day === day) return;
		if (!Number.isSafeInteger(day))
			throw new RangeError("Invalid budget timestamp");
		if (this.day !== null && day < this.day)
			rejected(now, (this.day + 1) * DAY, "clock");
		let row = this.record();
		if (!row || row.day < day) {
			const clear = lanes.flatMap((lane) => [`${lane}=0`, `${lane}Used=0`]);
			this.sql.exec(
				`INSERT INTO ${table}(id,day) VALUES(1,?) ON CONFLICT(id) DO UPDATE
				SET day=excluded.day,${clear.join(",")} WHERE day<excluded.day`,
				day,
			);
			row = this.record();
		}
		if (row.day > day) rejected(now, (row.day + 1) * DAY, "clock");
		this.day = day;
		this.left = zeroes();
		this.pending = zeroes();
		this.sealed.clear();
		this.remember(row);
	}
	admit({ admin, method, path, now = Date.now() }) {
		this.prepare(now);
		const required = lanesFor(admin, method, path);
		const refill = required.filter((lane) => this.left[lane] === 0);
		if (refill.length) {
			const reset = (this.day + 1) * DAY;
			const sealed = refill.find((lane) => this.sealed.has(lane));
			if (sealed) rejected(now, reset, sealed);
			// Reserve newly needed slots together. A denied mutation never consumes
			// a general request slot. Successful refills also checkpoint known use.
			const deltas = refill.map(
				(lane) => `${lane}=${lane}+${limits[lane].batch}`,
			);
			const guards = refill.map(
				(lane) => `${lane}<=${limits[lane].limit - limits[lane].batch}`,
			);
			const settle = lanes.filter((lane) => this.pending[lane] > 0);
			for (const lane of settle) deltas.push(`${lane}Used=${lane}Used+?`);
			const row = first(
				this.sql,
				`UPDATE ${table} SET ${deltas.join(",")} WHERE id=1 AND day=?
				AND ${guards.join(" AND ")} RETURNING *`,
				...settle.map((lane) => this.pending[lane]),
				this.day,
			);
			if (!row) {
				const latest = this.record();
				if (latest.day !== this.day)
					rejected(now, (latest.day + 1) * DAY, "clock");
				this.remember(latest);
				rejected(
					now,
					reset,
					refill.find((lane) => this.sealed.has(lane)) ?? refill[0],
				);
			}
			for (const lane of refill) this.left[lane] += limits[lane].batch;
			this.pending = zeroes();
			this.remember(row);
		}
		for (const lane of required) {
			this.left[lane]--;
			this.pending[lane]++;
		}
	}
	snapshot(now = Date.now()) {
		this.prepare(now);
		const row = this.record();
		if (row.day !== this.day) rejected(now, (row.day + 1) * DAY, "clock");
		const buckets = {};
		for (const lane of lanes) {
			const { limit, batch } = limits[lane];
			const reserved = row[lane];
			// Pending usage from a vanished instance cannot be reconstructed.
			const used = row[`${lane}Used`] + this.pending[lane];
			const usedUpperBound = reserved - this.left[lane];
			buckets[lane] = {
				limit,
				batch,
				reserved,
				used,
				usedUpperBound,
				usedExact: used === usedUpperBound,
				available: limit - reserved + this.left[lane],
			};
		}
		return {
			dayUTC: new Date(this.day * DAY).toISOString().slice(0, 10),
			resetAt: new Date((this.day + 1) * DAY).toISOString(),
			buckets,
		};
	}
}
