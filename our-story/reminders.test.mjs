import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { anniversaryTiming } from "../public/our-story/content.js";
import { initContent } from "./content.mjs";
import { initPersonal } from "./personal.mjs";
import { dailyReminders, initReminders } from "./reminders.mjs";

function setup(t) {
	const db = new DatabaseSync(":memory:");
	t.after(() => db.close());
	const sql = {
		exec(query, ...args) {
			const rows = db.prepare(query).all(...args);
			return Object.assign(rows, { toArray: () => rows });
		},
	};
	initContent(sql);
	initPersonal(sql);
	function ann(day, calendar = "solar", yearly = 1) {
		sql.exec(
			"INSERT INTO story_records(kind,title,body,summary,day,mood,location,visibility,category,calendar,yearly,commentsOpen,salt,verifier) VALUES('anniversaries','private','','',?,'','','private','生日',?,?,0,'','')",
			day,
			calendar,
			yearly,
		);
	}
	const due = (date) => dailyReminders(sql, Date.parse(`${date}T07:00:00Z`));
	function period(role, start, end) {
		sql.exec(
			"INSERT INTO ps_periods(role,start,end,note) VALUES(?,?,?,'private')",
			role,
			start,
			end,
		);
	}
	return { sql, db, ann, due, period };
}

test("Shanghai midnight, one-off dates and Gregorian-year clamping", (t) => {
	const { sql, ann, due } = setup(t);
	initReminders(sql);
	assert.deepEqual(due("2026-03-01"), { anniversary: false, cycle: false });
	ann("2026-03-01", "lunar", 0);
	assert.equal(
		dailyReminders(sql, Date.parse("2026-02-28T15:59:59Z")).anniversary,
		false,
	);
	assert.equal(
		dailyReminders(sql, Date.parse("2026-02-28T16:00:00Z")).anniversary,
		true,
	);
	assert.equal(due("2027-03-01").anniversary, false);
	ann("2024-02-29");
	assert.equal(due("2025-02-28").anniversary, true);
	assert.equal(due("2028-02-28").anniversary, false);
	assert.equal(due("2028-02-29").anniversary, true);
	assert.equal(due("2023-02-28").anniversary, false);
});
test("ordinary, leap and short lunar months agree with the page through the indexed path", (t) => {
	const { sql, ann, due } = setup(t);
	initReminders(sql);
	const cases = [
		["2024-02-10", ["2025-01-28", "2025-01-29", "2025-01-30", "2026-02-17"]],
		["2023-03-22", ["2024-03-10", "2024-03-11", "2026-03-19"]],
		["2023-02-20", ["2023-03-22", "2024-03-10"]],
		["2024-02-09", ["2025-01-28", "2025-01-29", "2026-02-16"]],
	];
	for (const [day, dates] of cases) {
		sql.exec("DELETE FROM story_records");
		ann(day, "lunar");
		for (let i = 0; i < 26; i++) ann("2024-08-01", "lunar");
		for (const today of dates) {
			const expected = [day, "2024-08-01"].some(
				(original) =>
					anniversaryTiming(
						{ day: original, calendar: "lunar", yearly: true },
						today,
					) === "就是今天",
			);
			assert.equal(due(today).anniversary, expected, `${day} -> ${today}`);
		}
	}
});
test("cycle windows use valid intervals, reflect edits and disclose only flags", (t) => {
	const { sql, due, period } = setup(t);
	period("partner", "2025-01-01", "2025-01-05");
	initReminders(sql);
	initReminders(sql);
	assert.deepEqual(due("2025-01-22"), { anniversary: false, cycle: true }); // fallback 28 - 4 - 3
	assert.equal(due("2025-01-23").cycle, false);
	assert.equal(due("2025-01-25").cycle, true);
	period("partner", "2025-01-29", "2025-02-01");
	assert.equal(due("2025-02-21").cycle, true); // one gap 28, half-width 2
	assert.equal(due("2025-02-24").cycle, true);
	period("partner", "2025-02-26", "2025-03-01");
	assert.equal(due("2025-03-25").cycle, true); // two equal gaps, half-width 1
	sql.exec("UPDATE ps_periods SET start='2025-02-24' WHERE start='2025-02-26'");
	assert.deepEqual(
		sql
			.exec(
				"SELECT days FROM sr_intervals WHERE days IS NOT NULL ORDER BY start",
			)
			.map((x) => x.days),
		[28, 26],
	);
	sql.exec("DELETE FROM ps_periods WHERE start='2025-01-29'");
	assert.deepEqual(
		sql
			.exec(
				"SELECT days FROM sr_intervals WHERE days IS NOT NULL ORDER BY start",
			)
			.map((x) => x.days),
		[54],
	);
	sql.exec("UPDATE ps_periods SET role='self' WHERE start='2025-02-24'");
	assert.equal(
		sql.exec("SELECT * FROM sr_intervals WHERE days IS NOT NULL").length,
		0,
	);
	period("self", "2025-04-01", null);
	assert.equal(due("2025-04-09").cycle, true);
	assert.equal(due("2025-04-10").cycle, false);
	assert.equal(due("2025-04-25").cycle, false);
});
