// Keep day aggregates after the short-lived quota and retry records expire.
const roles = ["shared", "boy", "girl"];
export const initialMissCount = 5201314;

export function initHeartHistory(sql) {
	sql.exec(
		"CREATE TABLE IF NOT EXISTS story_member_days (role TEXT NOT NULL, day INTEGER NOT NULL, amount INTEGER NOT NULL, PRIMARY KEY(role,day))",
	);
	sql.exec(`CREATE TABLE IF NOT EXISTS story_heart_history (
		role TEXT PRIMARY KEY, total INTEGER NOT NULL, activeDays INTEGER NOT NULL,
		best INTEGER NOT NULL, streak INTEGER NOT NULL, lastDay INTEGER,
		lastAmount INTEGER NOT NULL, participants INTEGER NOT NULL
	)`);
	if (sql.exec("SELECT role FROM story_heart_history LIMIT 1").toArray().length)
		return;

	for (const role of roles) {
		sql.exec(
			"INSERT INTO story_heart_history VALUES(?,?,0,0,0,NULL,0,0)",
			role,
			role === "shared" ? 0 : initialMissCount,
		);
	}
	for (const row of sql
		.exec(
			"SELECT day,today,people FROM story_heart_stats WHERE today>0 ORDER BY day",
		)
		.toArray()) {
		recordHistory(sql, "shared", row.day, row.today, row.people);
	}
}

export function recordHistory(sql, role, day, count, participant = false) {
	sql.exec(
		`UPDATE story_heart_history SET
		total=total+?, activeDays=activeDays+(lastDay IS NOT ?),
		best=MAX(best,CASE WHEN lastDay=? THEN lastAmount ELSE 0 END+?),
		streak=CASE WHEN lastDay=? THEN streak WHEN lastDay=?-1 THEN streak+1 ELSE 1 END,
		lastAmount=CASE WHEN lastDay=? THEN lastAmount ELSE 0 END+?,
		lastDay=?, participants=participants+? WHERE role=?`,
		count,
		day,
		day,
		count,
		day,
		day,
		day,
		count,
		day,
		Number(participant),
		role,
	);
}

export function heartHistory(sql, day) {
	const rows = sql
		.exec(
			`SELECT role,total,activeDays,best,participants,
		CASE WHEN lastDay=? THEN lastAmount ELSE 0 END AS today,
		CASE WHEN lastDay>=?-1 THEN streak ELSE 0 END AS streak
		FROM story_heart_history`,
			day,
			day,
		)
		.toArray();
	return Object.fromEntries(rows.map(({ role, ...stats }) => [role, stats]));
}
