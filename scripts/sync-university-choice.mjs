// Build the owner's atlas with its own Vite config and dependencies. Do not
// change the standalone checkout, including its local dist/ and saved defaults.
import { strict as assert } from "node:assert";
import {
	copyFileSync,
	cpSync,
	existsSync,
	lstatSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	realpathSync,
	rmSync,
	unlinkSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const base = "/UniversityChoice/";
const scripts = dirname(fileURLToPath(import.meta.url));
const destination = resolve(scripts, "..", "public", "UniversityChoice");
assert(process.argv[2], "Pass the University Choice project directory.");
const source = realpathSync(process.argv[2]);
const read = (file) => readFileSync(join(source, file), "utf8");
assert.equal(JSON.parse(read("package.json")).name, "zhixiao-atlas");
const load = (file) => import(pathToFileURL(join(source, file)).href);
const { build } = await load("node_modules/vite/dist/node/index.js");
const { hongKongSchools } = await load("src/hong-kong-schools.js");
const { universities, year } = JSON.parse(read("src/rankings.json"));
const schools = universities
	.filter((board) => board.year === year)
	.flatMap((board) => board.rows)
	.concat(hongKongSchools);
const defaults = ["重庆师范大学", "香港中文大学", "华南农业大学"].map(
	(name) => {
		const ids = new Set(
			schools.filter((row) => row.name === name).map((row) => row.id),
		);
		assert.equal(ids.size, 1, `Check the atlas ID for ${name}`);
		return [...ids][0];
	},
);
assert.equal(new Set(defaults).size, 3);

// A changed upstream hook should fail the sync instead of silently losing an adaptation.
function replaceOnce(code, before, after) {
	assert.equal(
		code.split(before).length,
		2,
		`Review upstream code at ${before}`,
	);
	return code.replace(before, () => after);
}

const returnStyles = readFileSync(
	join(scripts, "university-choice.css"),
	"utf8",
);
const integration = {
	name: "firefly-university-choice",
	enforce: "pre",
	transform(input, id) {
		if (resolve(id) === join(source, "src/intro.css"))
			return `${input}\n${returnStyles}`;
		if (resolve(id) !== join(source, "src/main.jsx")) return;
		// The app already persists the list and validates IDs. A saved [] is intentional.
		let code = replaceOnce(
			input,
			"function useList(key)",
			"function useList(key, initial = [])",
		);
		code = replaceOnce(
			code,
			"storage('localStorage', key, [])",
			"storage('localStorage', key, initial)",
		);
		code = replaceOnce(
			code,
			"useList('zhixiao-saved')",
			`useList('zhixiao-saved', ${JSON.stringify(defaults)})`,
		);
		return replaceOnce(
			`import { ArrowLeft } from "lucide-react";\n${code}`,
			".render(<App />);",
			`
			.render(<>
				<App />
				<div className="firefly-return" data-sweep-keep="">
					<GlassButton asChild size="sm" material="tinted" pull={false}
						className="glass-neutral" icon={<ArrowLeft size={16} />} iconPosition="start">
						<a href="/">返回 Firefly</a>
					</GlassButton>
				</div>
			</>);
		`,
		);
	},
	transformIndexHtml(input) {
		let html = replaceOnce(input, "zhixiao-atlas-local", "知校 · 中国高校图鉴");
		html = replaceOnce(
			html,
			"initial-scale=1.0",
			"initial-scale=1.0, viewport-fit=cover",
		);
		html = replaceOnce(html, "<body>", '<body data-pagefind-ignore="all">');
		return replaceOnce(
			html,
			"</head>",
			'  <meta name="robots" content="noindex, nofollow" />\n  </head>',
		);
	},
};

const stage = mkdtempSync(join(tmpdir(), "firefly-university-"));
const out = join(stage, "release");
try {
	// Tailwind resolves its scan root from the process directory.
	process.chdir(source);
	await build({
		root: source,
		configLoader: "native",
		base,
		envFile: false,
		cacheDir: join(stage, "cache"),
		plugins: [integration],
		build: {
			outDir: out,
			emptyOutDir: false,
			license: { fileName: "LICENSE-dependencies.txt" },
		},
	});
	for (const file of readdirSync(source).filter((name) =>
		name.startsWith("LICENSE-"),
	)) {
		copyFileSync(join(source, file), join(out, `${file}.txt`));
	}
	const files = readdirSync(out, { recursive: true, withFileTypes: true });
	for (const file of files) {
		if (file.isDirectory()) continue;
		const path = join(file.parentPath, file.name);
		assert(
			file.isFile() &&
				/\.(css|js|html|svg|webp|ttf|woff2|txt)$/.test(file.name),
			path,
		);
		assert(lstatSync(path).size <= 25 * 1024 * 1024, path);
	}
	const index = readFileSync(join(out, "index.html"), "utf8");
	assert(index.includes(`${base}assets/`) && index.includes("noindex"));
	const assets = join(out, "assets");
	const bundle = (ext) =>
		readdirSync(assets)
			.filter((name) => name.endsWith(ext))
			.map((name) => readFileSync(join(assets, name), "utf8"))
			.join("\n");
	assert(
		bundle(".js").includes("返回 Firefly") &&
			bundle(".css").includes(".firefly-return"),
	);
	// Only retire obsolete fingerprinted chunks in this project's own folder.
	const previous = join(destination, "assets");
	for (const folder of [destination, previous]) {
		if (existsSync(folder)) assert.equal(realpathSync(folder), folder);
	}
	cpSync(out, destination, { recursive: true });
	for (const name of readdirSync(previous)) {
		if (
			/^.+-[\w-]{8}\.(css|js)$/.test(name) &&
			!existsSync(join(assets, name))
		) {
			unlinkSync(join(previous, name));
		}
	}
	console.log("Synced", base, defaults);
} finally {
	assert.equal(dirname(stage), resolve(tmpdir()));
	assert(basename(stage).startsWith("firefly-university-"));
	rmSync(stage, { recursive: true, force: true });
}
