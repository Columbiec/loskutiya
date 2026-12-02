import { writeFileSync, readFileSync, mkdirSync, existsSync } from "node:fs";
import {
  Worker,
  isMainThread,
  workerData,
  parentPort,
} from "node:worker_threads";
import { availableParallelism } from "node:os";
import { build } from "esbuild";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
import { readdirSync } from "node:fs";
import { batch, type Stats } from "./stats";
import type { Bot } from "../src/engine/bot";
import { tiles } from "../src/content/tiles";
import { relics } from "../src/content/relics";
function arg(k: string, d: string) {
  const i = process.argv.indexOf("--" + k);
  return i < 0 ? d : process.argv[i + 1];
}
const quant = (a: number[], p: number) =>
  a.length ? [...a].sort((a, b) => a - b)[Math.floor((a.length - 1) * p)] : 0;
const mean = (a: number[]) => a.reduce((n, x) => n + x, 0) / (a.length || 1);
const time = (n: number, s: number) => ((n * s) / 60).toFixed(1);
function merge(a: Stats, b: Stats) {
  a.runs += b.runs;
  a.wins += b.wins;
  a.locks += b.locks;
  b.finish.forEach((v, i) => (a.finish[i] += v));
  b.scores.forEach((v, i) => a.scores[i].push(...v));
  a.decisions.push(...b.decisions);
  a.wonDecisions.push(...b.wonDecisions);
  for (const [id, v] of Object.entries(b.selection)) {
    const t = (a.selection[id] ??= { offers: 0, picks: 0, runs: 0, wins: 0 });
    for (const k of ["offers", "picks", "runs", "wins"] as const) t[k] += v[k];
  }
  return a;
}
function report(all: Stats[]) {
  let md =
    "# Баланс «Лоскутии»\n\nHeadless-боты играют публичными действиями reducer. Три исходных наследия чередуются. Общий стартовый seed задаёт последовательность независимых забегов. Доли получены из запусков.\n\n| Бот | Seed | Забеги | Победы | Победы, % | Soft-lock | Решений при победе | Минуты при победе (8–12 с) | При 10 с | Минуты всех попыток при 10 с |\n|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|\n";
  for (const s of all) {
    const m = mean(s.wonDecisions);
    md +=
      "| " +
      [
        s.bot,
        s.seed,
        s.runs,
        s.wins,
        ((100 * s.wins) / s.runs).toFixed(2),
        s.locks,
        s.wins ? m.toFixed(1) : "—",
        s.wins ? time(m, 8) + "–" + time(m, 12) : "—",
        s.wins ? time(m, 10) : "—",
        time(mean(s.decisions), 10),
      ].join(" | ") +
      " |\n";
  }
  md +=
    "\nДлительность — допущение. Решение означает выбор действия, лоскута или клетки. У greedy и lookahead добавляется просмотр альтернативного прогноза при наличии второго кандидата. Внутренние узлы поиска не учитываются. Интервал предполагает 8–12 секунд на решение, без принудительных пауз. Человеческий хронометраж требует плейтеста. Soft-lock фиксируется при отсутствии допустимого действия или превышении 400 действий. Ноль наблюдений относится только к испытанным траекториям.\n";
  for (const s of all) {
    md +=
      "\n## " +
      s.bot +
      "\n\n| Сезон | Здесь закончено забегов | Сборов | Счёт P10 | Медиана | P90 |\n|---:|---:|---:|---:|---:|---:|\n";
    s.scores.forEach(
      (v, i) =>
        (md +=
          "| " +
          [
            i + 1,
            s.finish[i],
            v.length,
            quant(v, 0.1),
            quant(v, 0.5),
            quant(v, 0.9),
          ].join(" | ") +
          " |\n"),
    );
    md +=
      "\n| Лоскут или реликвия | Предложений | Выбрано | Доля выбора, % | Забеги с выбором | Победы в них, % | Корреляция φ |\n|---|---:|---:|---:|---:|---:|---:|\n";
    for (const item of [...tiles, ...relics]) {
      const v = s.selection[item.id] ?? {
        offers: 0,
        picks: 0,
        runs: 0,
        wins: 0,
      };
      const den = Math.sqrt(
        v.runs * (s.runs - v.runs) * s.wins * (s.runs - s.wins),
      );
      md +=
        "| " +
        [
          item.name[0],
          v.offers,
          v.picks,
          v.offers ? ((100 * v.picks) / v.offers).toFixed(1) : "—",
          v.runs,
          v.runs ? ((100 * v.wins) / v.runs).toFixed(1) : "—",
          den ? ((s.runs * v.wins - v.runs * s.wins) / den).toFixed(3) : "—",
        ].join(" | ") +
        " |\n";
    }
  }
  md +=
    "\nЧастоты относятся к драфту и покупкам. Забеги с длинной успешной серией видят больше магазинов. Корреляция описательная. Закрытые записи сундука исключены из базового пула.\n";
  writeFileSync("docs/balance.md", md);
}
async function main() {
  const kind = arg("bot", "lookahead") as Bot,
    runs = Number(arg("runs", "5000")),
    seed = Number(arg("seed", "42"));
  if (
    !["random", "greedy", "lookahead"].includes(kind) ||
    !Number.isSafeInteger(runs) ||
    runs < 1 ||
    !Number.isSafeInteger(seed)
  )
    throw Error("Проверьте --bot, --runs и --seed");
  mkdirSync(".sim-cache", { recursive: true });
  const bundle = resolve(".sim-cache/worker-" + kind + ".cjs");
  await build({
    entryPoints: ["sim/worker.ts"],
    bundle: true,
    platform: "node",
    outfile: bundle,
    format: "cjs",
  });
  const count = Math.min(
    runs,
    Math.max(1, Math.min(6, availableParallelism() - 2)),
  );
  const jobs = Array.from(
    { length: count },
    (_, i) =>
      new Promise<Stats>((ok, bad) => {
        const start = Math.floor((i * runs) / count),
          end = Math.floor(((i + 1) * runs) / count);
        const w = new Worker(bundle, {
          workerData: { kind, runs: end - start, seed, start },
        });
        w.once("message", ok);
        w.once("error", bad);
        w.once("exit", (code) => {
          if (code) bad(Error("Worker " + code));
        });
      }),
  );
  const all = await Promise.all(jobs);
  const s = all.reduce(merge);
  const fingerprint = createHash("sha256");
  for (const d of ["src/engine", "src/content", "sim"])
    for (const f of readdirSync(d).sort())
      if (f.endsWith(".ts")) fingerprint.update(readFileSync(d + "/" + f));
  const key = fingerprint.digest("hex").slice(0, 12) + "-" + seed + "-" + runs;
  writeFileSync(".sim-cache/" + key + "-" + kind + ".json", JSON.stringify(s));
  const reports = ["random", "greedy", "lookahead"]
    .map((k) => ".sim-cache/" + key + "-" + k + ".json")
    .filter(existsSync)
    .map((f) => JSON.parse(readFileSync(f, "utf8")) as Stats);
  report(reports);
  console.log(
    JSON.stringify({
      bot: kind,
      runs,
      wins: s.wins,
      rate: s.wins / runs,
      locks: s.locks,
      minutes: time(mean(s.wonDecisions), 10),
      end: s.finish,
    }),
  );
}
if (isMainThread) await main();
else
  parentPort!.postMessage(
    batch(workerData.kind, workerData.runs, workerData.seed, workerData.start),
  );
