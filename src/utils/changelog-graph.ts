interface Update {
	date: string;
	kind: string;
	topics: readonly string[];
	linkedDates?: readonly string[];
}

export function sharedTopics(a: Update, b: Update): string[] {
	return a.topics.filter((key) => b.topics.includes(key));
}

// The diagram ranks only neighbours that can actually be connected. The
// detail view looks through the full log, including earlier milestones.
export function relatedUpdates<T extends Update>(
	source: T,
	updates: readonly T[],
	eligible: (update: T) => boolean = () => true,
	view: "detail" | "graph" = "detail",
): T[] {
	const i = updates.indexOf(source);
	const primary = source.topics[0];
	const matches = updates
		.flatMap((other, j) => {
			if (other === source) return [];
			const common = sharedTopics(source, other);
			if (!common.length || !eligible(other)) return [];
			// Prefer changes to this essay over unrelated releases of other posts.
			const score =
				common.length === 1 && common[0] === "文章发布"
					? 0
					: Number(other.topics[0] === primary) * 2 + common.length;
			// A direct reference to another day should survive closer matches.
			const cited = Number(
				!!source.linkedDates?.includes(other.date) ||
					!!other.linkedDates?.includes(source.date),
			);
			return [{ other, score, cited, distance: Math.abs(j - i) }];
		})
		.sort(
			(a, b) =>
				b.cited - a.cited ||
				(view === "graph"
					? a.distance - b.distance || b.score - a.score
					: b.score - a.score || a.distance - b.distance),
		);
	if (view === "graph") return matches.slice(0, 6).map(({ other }) => other);
	const limit = 5;
	const milestone = matches.find(
		({ other }) =>
			other.kind === "major" &&
			other.date < source.date &&
			other.topics[0] === primary,
	);
	const result = matches.slice(0, limit).map(({ other }) => other);
	if (milestone && !result.includes(milestone.other))
		result[limit - 1] = milestone.other;
	return result;
}

type Point = { x: number; y: number };
type Curve = { from: Point; control: Point; to: Point };
type Obstacle = Point & { width: number; height: number; label?: boolean };

// Separate converging arrowheads on a small ellipse around the active
// card's centre. Nearly parallel routes bend to alternate sides.
export function flightOrigins(
	center: Point,
	targets: readonly Point[],
): { origin: Point; side: number }[] {
	const angles = targets.map((target) =>
		Math.atan2(target.y - center.y, target.x - center.x),
	);
	// Ten ports leave more than an arrowhead's width between neighbours.
	const ports = Array.from({ length: 10 }, (_, i) => (i * Math.PI) / 5);
	return angles.map((angle, index) => {
		const parallel = angles
			.slice(0, index)
			.filter((a) => Math.cos(a - angle) > 0.96);
		const side = parallel.length % 2 === 0 ? 1 : -1;
		if (targets.length === 1) return { origin: center, side };
		const direction = angle + side * 0.23;
		ports.sort((a, b) => Math.cos(b - direction) - Math.cos(a - direction));
		const a = ports.shift() ?? direction;
		return {
			origin: {
				x: center.x + Math.cos(a) * 27,
				y: center.y + Math.sin(a) * 18,
			},
			side,
		};
	});
}

// Aemeath's changelog (MIT, LICENSES/Aemeath.txt) uses a perpendicular
// bend, with the arrow always flying towards the newer record.
export function flightCurve(
	active: Point,
	other: Point,
	activeIsNewer: boolean,
	side = 1,
): Curve & { duration: number } {
	const dx = other.x - active.x;
	const dy = other.y - active.y;
	const distance = Math.hypot(dx, dy);
	const bend = Math.min(distance * 0.12, 56) * side;
	return {
		from: activeIsNewer ? other : active,
		to: activeIsNewer ? active : other,
		control: {
			x: (active.x + other.x) / 2 - (dy / (distance || 1)) * bend,
			y: (active.y + other.y) / 2 + (dx / (distance || 1)) * bend,
		},
		duration: Math.min(750, Math.max(350, (distance * 1000) / 700)),
	};
}

function lerp(a: Point, b: Point, t: number): Point {
	return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function pointAt({ from, control, to }: Curve, t: number): Point {
	return lerp(lerp(from, control, t), lerp(control, to, t), t);
}

// Split the quadratic at t. The actual path ends at the moving tip, so the
// SVG arrow tracks its tangent without measuring or resampling the DOM.
export function flightPath(curve: Curve, t: number): string {
	const { from, control } = curve;
	const handle = lerp(from, control, t);
	const tip = pointAt(curve, t);
	return `M${from.x},${from.y} Q${handle.x},${handle.y} ${tip.x},${tip.y}`;
}

// Prefer the midpoint. On parallel flights slide the pill along its own arc
// instead of moving it away from the line or covering another label.
export function labelPosition(
	curve: Curve,
	size: { width: number; height: number },
	fieldWidth: number,
	occupied: readonly Obstacle[],
	viewport?: { top: number; bottom: number },
): Obstacle {
	let best = { ...size, ...pointAt(curve, 0.5) };
	let least = Number.POSITIVE_INFINITY;
	const margin = size.width / 2 + 2;
	const dy = curve.to.y - curve.from.y;
	// With a distant endpoint the geometric midpoint may be off screen.
	// Search the portion actually on screen so that the relation is legible.
	let min = 0;
	let max = 1;
	if (viewport && Math.abs(dy) > 100) {
		const a = (viewport.top - curve.from.y) / dy;
		const b = (viewport.bottom - curve.from.y) / dy;
		min = Math.max(0, Math.min(1, a, b));
		max = Math.min(1, Math.max(0, a, b));
	}
	// Near a viewport edge several flights can have only a few pixels in
	// view. Also try the full arcs before crowding them into that sliver.
	const clipped = min > 0 || max < 1;
	for (let i = 0; i < (clipped ? 34 : 17); i++) {
		const j = i % 17;
		const fraction = 0.5 + Math.ceil(j / 2) * 0.045 * (j % 2 ? -1 : 1);
		const t = i < 17 ? min + (max - min) * fraction : fraction;
		const point = pointAt(curve, t);
		const x = Math.max(margin, Math.min(fieldWidth - margin, point.x));
		const y = point.y;
		let cost = Math.abs(x - point.x) + Math.abs(fraction - 0.5) * 25;
		if (viewport && (y < viewport.top || y > viewport.bottom)) cost += 80;
		for (const box of occupied) {
			const dx = (box.width + size.width) / 2 + 5 - Math.abs(x - box.x);
			const dy = (box.height + size.height) / 2 + 4 - Math.abs(y - box.y);
			if (dx > 0 && dy > 0) cost += dx * dy + (box.label ? 10000 : 0);
		}
		if (cost < least) {
			best = { ...size, x, y };
			least = cost;
		}
		if (!cost) break;
	}
	return best;
}
