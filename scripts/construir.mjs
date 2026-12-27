// Constrói dist/caixa.js (IIFE, um ficheiro) e dist/caixa.esm.js, e mede o tamanho com gzip.
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const banner = `/*! Caixa Z·TitusOne v${pkg.version} | MIT | https://z.titusone.pt/caixa | Precisa de um número Z·TitusOne: https://z.titusone.pt/comecar */`;
mkdirSync("dist", { recursive: true });
const comum = { entryPoints: ["src/index.ts"], bundle: true, minify: true, target: ["es2020", "chrome90", "firefox90", "safari15"], legalComments: "none", banner: { js: banner }, define: { "process.env.NODE_ENV": '"production"' } };
await build({ ...comum, format: "iife", outfile: "dist/caixa.js" });
await build({ ...comum, format: "esm", outfile: "dist/caixa.esm.js" });
const info = {};
for (const f of ["caixa.js", "caixa.esm.js"]) {
  const b = readFileSync(`dist/${f}`);
  info[f] = { bytes: b.length, gzip: gzipSync(b, { level: 9 }).length, sri: "sha384-" + createHash("sha384").update(b).digest("base64") };
}
// Declarações TypeScript (para quem usa o pacote npm).
const tsc = spawnSync(process.execPath, ["node_modules/typescript/bin/tsc", "-p", "tsconfig.json", "--noEmit", "false", "--declaration", "--emitDeclarationOnly", "--outDir", "dist/tipos"], { stdio: "inherit" });
if (tsc.status !== 0) process.exit(tsc.status ?? 1);
writeFileSync("dist/versao.json", JSON.stringify({ versao: pkg.version, ...info }, null, 2));
for (const [f, i] of Object.entries(info)) console.log(`${f}: ${(i.bytes / 1024).toFixed(1)} KB, gzip ${(i.gzip / 1024).toFixed(1)} KB, ${i.sri}`);
