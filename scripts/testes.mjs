// Junta cada teste (TypeScript) com o esbuild e corre-os com o executor nativo do Node (node:test).
import { build } from "esbuild";
import { readdirSync, rmSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";

const dir = "test/unidade";
const saida = ".testes";
rmSync(saida, { recursive: true, force: true }); mkdirSync(saida);
const ficheiros = readdirSync(dir).filter((f) => f.endsWith(".test.ts"));
await build({ entryPoints: ficheiros.map((f) => `${dir}/${f}`), bundle: true, platform: "node", format: "esm", target: "node20", outdir: saida, outExtension: { ".js": ".mjs" }, logLevel: "warning" });
const r = spawnSync(process.execPath, ["--test", ...ficheiros.map((f) => `${saida}/${f.replace(/\.ts$/, ".mjs")}`)], { stdio: "inherit" });
process.exit(r.status ?? 1);
