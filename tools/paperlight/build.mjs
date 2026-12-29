// The site publishes public/Paperlight verbatim. Rebuild only when this app changes.
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gunzipSync } from "node:zlib";
import tailwind from "@tailwindcss/vite";

const root = dirname(fileURLToPath(import.meta.url));
const modules = resolve(root, "../../node_modules");
const glass = join(modules, ".paperlight-kit/src/components/liquid-glass");
const registry = gunzipSync(
	await readFile(join(root, "vendor/liquid-glass.json.gz")),
);
const sha = "6fb94058b91ecd85fe7495afd4c0e1b5405c4912dc066a1eb5e2c355ef9de49b";
if (createHash("sha256").update(registry).digest("hex") !== sha)
	throw new Error("Unexpected Liquid Glass registry version");
for (const { path, content } of JSON.parse(registry).files) {
	if (!/^src\/components\/liquid-glass\/[\w/-]+\.tsx?$/.test(path))
		throw new Error("Unexpected component path");
	const target = join(modules, ".paperlight-kit", path);
	await mkdir(dirname(target), { recursive: true });
	await writeFile(target, content);
}

// Use the Vite version pinned alongside the Tailwind plugin in pnpm-lock.yaml.
const require = createRequire(import.meta.url);
const vite = createRequire(require.resolve("@tailwindcss/vite")).resolve(
	"vite",
);
const { build } = await import(pathToFileURL(vite));
await build({
	root,
	configFile: false,
	base: "./",
	publicDir: "static",
	plugins: [tailwind()],
	resolve: { alias: { "@glass": glass } },
	build: {
		outDir: resolve(root, "../../public/Paperlight"),
		emptyOutDir: false,
		license: { fileName: "licenses.md" },
		rolldownOptions: {
			output: {
				codeSplitting: {
					groups: [
						{
							name: "optics",
							test: /liquid-glass[\\/](?:engine|dom-snapshot)\.ts/,
							priority: 10,
						},
						{ name: "glass", test: /\.paperlight-kit/ },
						{ name: "ui", test: /[\\/]@ui-sdk[\\/]/, priority: 8 },
						{ name: "react", test: /[\\/](?:react|react-dom|scheduler)[\\/]/ },
					],
				},
				entryFileNames: "studio.js",
				chunkFileNames: "[name].js",
				assetFileNames: "[name][extname]",
			},
		},
	},
});
