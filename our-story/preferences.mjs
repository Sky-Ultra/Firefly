export const one = (sql, query, ...args) =>
	sql.exec(query, ...args).toArray()[0];
export const get = (sql, key, fallback = null) =>
	JSON.parse(
		one(sql, "SELECT value FROM story_preferences WHERE key=?", key)?.value ??
			"null",
	) ?? fallback;
export const save = (sql, key, value) =>
	sql.exec(
		"INSERT INTO story_preferences VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
		key,
		JSON.stringify(value),
	);
