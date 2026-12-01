export function storyOverview(sql, now = Date.now()) {
	return {
		memories: [
			...sql.exec(`SELECT r.id, r.title, r.day, substr(CASE WHEN r.summary='' THEN r.body ELSE r.summary END,1,110) AS summary,
			(SELECT id FROM story_photos WHERE recordId=r.id ORDER BY id LIMIT 1) AS cover
			FROM story_records r WHERE r.kind='memories' AND r.visibility='public' ORDER BY r.day DESC,r.id DESC LIMIT 3`),
		],
		wishes: [
			...sql.exec(
				`SELECT w.id,w.title,substr(w.description,1,110) AS summary,c.wishId AS cover
			FROM ps_wishes w LEFT JOIN ps_wish_covers c ON c.wishId=w.id
			WHERE w.visible=1 AND w.state='listed' AND w.deadline>? ORDER BY w.id DESC LIMIT 3`,
				now,
			),
		],
	};
}
