const DAY = 86400000;
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const first = (sql, query, ...params) => [...sql.exec(query, ...params)][0];
const list = (sql, query, ...params) => [...sql.exec(query, ...params)];

// Querying a forecast takes the latest twelve valid intervals, even if a long
// sequence of short/long intervals precedes them. Only a changed start and its
// immediate neighbour can gain or lose an interval.
export function initReminders(sql) {
	sql.exec(
		"CREATE INDEX IF NOT EXISTS sr_anniversary_lookup ON story_records(kind,calendar,yearly,day)",
	);
	sql.exec(
		"CREATE INDEX IF NOT EXISTS sr_solar_day ON story_records(substr(day,6),day) WHERE kind='anniversaries' AND yearly=1 AND calendar='solar'",
	);
	const initialized = first(
		sql,
		"SELECT 1 AS present FROM sqlite_master WHERE type='table' AND name='sr_intervals'",
	);
	sql.exec(
		"CREATE TABLE IF NOT EXISTS sr_intervals(role TEXT NOT NULL,start TEXT NOT NULL,days INTEGER,PRIMARY KEY(role,start))",
	);
	sql.exec(
		"CREATE INDEX IF NOT EXISTS sr_valid_intervals ON sr_intervals(role,start,days) WHERE days BETWEEN 15 AND 60",
	);
	const next = (ref) =>
		`SELECT id FROM ps_periods WHERE role=${ref}.role AND start>${ref}.start ORDER BY start LIMIT 1`;
	const sync = (id) => `INSERT OR REPLACE INTO sr_intervals(role,start,days)
		SELECT p.role,p.start,JULIANDAY(p.start)-JULIANDAY((SELECT prev.start FROM ps_periods prev
		WHERE prev.role=p.role AND prev.start<p.start ORDER BY prev.start DESC LIMIT 1)) FROM ps_periods p WHERE p.id=(${id});`;
	sql.exec(
		`CREATE TRIGGER IF NOT EXISTS sr_new_period AFTER INSERT ON ps_periods BEGIN ${sync("NEW.id")} ${sync(next("NEW"))} END`,
	);
	sql.exec(`CREATE TRIGGER IF NOT EXISTS sr_delete_period AFTER DELETE ON ps_periods BEGIN
		DELETE FROM sr_intervals WHERE role=OLD.role AND start=OLD.start; ${sync(next("OLD"))} END`);
	sql.exec(`CREATE TRIGGER IF NOT EXISTS sr_move_period AFTER UPDATE OF start,role ON ps_periods
		WHEN OLD.start!=NEW.start OR OLD.role!=NEW.role BEGIN
		DELETE FROM sr_intervals WHERE role=OLD.role AND start=OLD.start; ${sync(next("OLD"))} ${sync("NEW.id")} ${sync(next("NEW"))} END`);
	// One-time migration if a journal predates this derived index. First installs are empty.
	if (!initialized)
		sql.exec(`INSERT INTO sr_intervals SELECT role,start,JULIANDAY(start)-JULIANDAY(
		LAG(start) OVER(PARTITION BY role ORDER BY start)) FROM ps_periods`);
}

const lunar = new Intl.DateTimeFormat("en-u-ca-chinese", {
	year: "numeric",
	month: "numeric",
	day: "numeric",
	timeZone: "UTC",
});
function parts(ms) {
	const p = Object.fromEntries(
		lunar.formatToParts(ms).map((x) => [x.type, x.value]),
	);
	return {
		year: Number(p.relatedYear),
		month: Number.parseInt(p.month, 10),
		leap: p.month.includes("bis"),
		day: Number(p.day),
	};
}
function lunarTarget(ms) {
	const t = parts(ms);
	const start = ms - (t.day - 1) * DAY;
	const after29 = parts(start + 29 * DAY);
	const next = parts(start + 30 * DAY);
	// The page maps a leap-month source to the ordinary month only in years
	// without its matching leap month. A missing day 30 maps to day 29.
	return {
		...t,
		allowsLeap: t.leap || next.month !== t.month,
		allow30: t.day === 29 && after29.day === 1,
	};
}
function sameMonth(source, target) {
	return (
		source.month === target.month &&
		(source.leap ? target.allowsLeap : !target.leap)
	);
}
function lunarMatches(source, target) {
	const s = parts(Date.parse(source));
	return (
		sameMonth(s, target) &&
		(s.day === target.day || (target.allow30 && s.day === 30))
	);
}
function candidateDates(year, target) {
	// New Year falls in late January/February. Step by less than the shortest
	// lunar month so both ordinary and leap months are observed in this window.
	const base = Date.UTC(year, 0, 1) + (18 + (target.month - 1) * 29) * DAY;
	const dates = new Set();
	for (let offset = 0; offset <= 120; offset += 20) {
		const probe = base + offset * DAY;
		const source = parts(probe);
		if (source.year !== year || !sameMonth(source, target)) continue;
		const start = probe - (source.day - 1) * DAY;
		for (const d of target.allow30 ? [29, 30] : [target.day]) {
			const ms = start + (d - 1) * DAY;
			if (parts(ms).day === d) dates.add(iso(ms));
		}
	}
	return [...dates];
}
const lunarWhere = "kind='anniversaries' AND calendar='lunar' AND yearly=1";
function anniversaryDue(sql, today) {
	if (
		first(
			sql,
			"SELECT 1 FROM story_records WHERE kind='anniversaries' AND day=? LIMIT 1",
			today,
		)
	)
		return true;
	const ms = Date.parse(today);
	const md = today.slice(5);
	const compareLeap = md === "02-28" && iso(ms + DAY).endsWith("-03-01");
	const solar = first(
		sql,
		`SELECT 1 FROM story_records WHERE kind='anniversaries' AND yearly=1 AND calendar='solar'
		AND substr(day,6) IN (?,?) AND day<? LIMIT 1`,
		md,
		compareLeap ? "02-29" : md,
		today,
	);
	if (solar) return true;
	const recent = list(
		sql,
		`SELECT day FROM story_records WHERE ${lunarWhere} AND day<? ORDER BY day DESC LIMIT 25`,
		today,
	);
	if (!recent.length) return false;
	const target = lunarTarget(ms);
	if (recent.some((item) => lunarMatches(item.day, target))) return true;
	if (recent.length < 25) return false;
	// Many entries or duplicate birthdays: probe the date index with calendar
	// candidates instead of enumerating records. Supported source years are 1901–2100.
	const oldest = first(
		sql,
		`SELECT day FROM story_records WHERE ${lunarWhere} ORDER BY day LIMIT 1`,
	).day;
	const firstYear = parts(Date.parse(oldest)).year;
	const lastYear = parts(Date.parse(recent.at(-1).day)).year;
	let batch = [];
	function found() {
		if (!batch.length) return false;
		const placeholders = batch.map(() => "?").join(",");
		const due = first(
			sql,
			`SELECT 1 FROM story_records WHERE ${lunarWhere} AND day IN (${placeholders}) AND day<? LIMIT 1`,
			...batch,
			today,
		);
		batch = [];
		return !!due;
	}
	for (let year = firstYear; year <= lastYear; year++) {
		batch.push(...candidateDates(year, target));
		if (batch.length >= 64 && found()) return true;
	}
	return found();
}
function cycleDue(sql, today, role) {
	const last = first(
		sql,
		"SELECT start,end FROM ps_periods WHERE role=? AND start<=? ORDER BY start DESC LIMIT 1",
		role,
		today,
	);
	if (!last) return false;
	const elapsed = (Date.parse(today) - Date.parse(last.start)) / DAY;
	// Prompt once to complete an open record on day nine.
	if (!last.end || last.end > today) return elapsed === 8;
	if (elapsed > 60) return false;
	const lengths = list(
		sql,
		"SELECT days FROM sr_intervals WHERE role=? AND start<=? AND days BETWEEN 15 AND 60 ORDER BY start DESC LIMIT 12",
		role,
		today,
	).map((row) => row.days);
	const average = lengths.length
		? Math.round(lengths.reduce((sum, days) => sum + days, 0) / lengths.length)
		: first(sql, "SELECT cycle_days FROM ps_config WHERE id=1").cycle_days;
	const swing = lengths.length
		? Math.round(
				lengths.reduce((sum, days) => sum + Math.abs(days - average), 0) /
					lengths.length,
			)
		: 0;
	const half =
		lengths.length === 0
			? 4
			: lengths.length === 1
				? 2
				: Math.min(4, Math.max(1, swing));
	const until = average - half - elapsed;
	return until === 0 || until === 3;
}
export function dailyReminders(sql, now = Date.now()) {
	const today = iso(Number(now) + DAY / 3);
	return {
		anniversary: anniversaryDue(sql, today),
		cycle: cycleDue(sql, today, "self") || cycleDue(sql, today, "partner"),
	};
}
