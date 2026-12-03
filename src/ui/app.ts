import { B } from "../content/balance";
import { legacies, unlocks } from "../content/legacies";
import { events } from "../content/events";
import { weather } from "../content/weather";
import { bosses } from "../content/bosses";
import { tiles, tileById } from "../content/tiles";
import { relics, relicById } from "../content/relics";
import {
  biomeNames,
  type Local,
  type Biome,
  type Tile,
  type Piece,
} from "../content/schema";
import {
  newGame,
  reduce,
  region,
  seasonInRegion,
  places,
  validPos,
  previewScore,
  nextFlood,
  type Game,
  type Action,
} from "../engine/game";
import { resolveScoring, adjacent } from "../engine/scoring";
import { loadSave, persist, claim, unlock, dailySeed } from "../engine/storage";
import { botAction, brain } from "../engine/bot";
import { ru, en, type Key } from "./i18n";
import { quiltMark, icon, landscape, swatch, patchArt } from "./art";
import { tone, engage, setVolume } from "./audio";
const app = document.querySelector<HTMLElement>("#app")!;
const data = loadSave();
let page: "home" | "game" | "atlas" | "chron" = "home";
let modal = "",
  legacy = "farmer",
  selected: number | null = null,
  aim: number | null = null,
  swapMode = false,
  swapIds: number[] = [],
  moving = false,
  from: number | null = null;
let atlasTab = "tiles",
  biome = "all",
  service: "cut" | "upgrade" = "upgrade",
  anim = -1,
  timer: ReturnType<typeof setTimeout> | undefined,
  renderSteps = 0,
  storageOK = true;
const params = new URLSearchParams(location.search),
  debug = params.get("debug") === "1",
  sessionStart = Date.now();
const picture = landscape();
let lastFocus: HTMLElement | null = null;
const g = () => data.game!;
const t = (k: Key) => (data.settings.lang === "ru" ? ru : en)[k];
const l = (p: Local) => p[data.settings.lang === "ru" ? 0 : 1];
const esc = (x: unknown) =>
  String(x).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
const num = (n: number) =>
  n.toLocaleString(data.settings.lang, { maximumFractionDigits: 1 });
const act = (id: string, label: string, cl = "secondary", more = "") =>
  '<button type="button" class="' +
  cl +
  '" data-act="' +
  id +
  '" ' +
  more +
  ">" +
  label +
  "</button>";
const ib = (id: string, i: string, key: Key) =>
  act(
    id,
    icon(i),
    "icon-btn",
    'aria-label="' + t(key) + '" title="' + t(key) + '"',
  );
const heading = (label: string, desc = "") =>
  '<div class="page-heading"><h1>' +
  label +
  "</h1>" +
  (desc ? "<p>" + desc + "</p>" : "") +
  "</div>";
const hint = (v: string) => ' title="' + esc(v) + '" data-tip="' + esc(v) + '"';
const row = (label: string, value: string) =>
  '<div class="stat-row"><span>' + label + "</span><b>" + value + "</b></div>";
const flag = (text: string, ic = "star") =>
  '<span class="eyebrow">' + icon(ic, 15) + text + "</span>";
function store() {
  storageOK = persist(data);
}
function clearPick() {
  selected = null;
  aim = null;
  swapIds = [];
  swapMode = false;
  moving = false;
  from = null;
}
function apply(a: Action, show = true) {
  const phase = g().phase;
  const n = reduce(g(), a);
  if (n === g()) return false;
  data.game = n;
  claim(data);
  store();
  clearPick();
  if (show) {
    render();
    if (n.phase !== phase) window.scrollTo(0, 0);
  }
  return true;
}
const titleFor = (s: Game) =>
  t((["land", "ridge", "delta", "endland"] as Key[])[Math.min(3, region(s))]);
function nav(id: string, label: Key, ic: string) {
  return act(
    id,
    icon(ic, 17) + "<span>" + t(label) + "</span>",
    "nav-link " +
      (page === id || (id === "home" && page === "game") ? "active" : ""),
    'aria-label="' + t(label) + '"',
  );
}
function header() {
  return (
    '<header class="site-header"><div class="header-in">' +
    act("home", quiltMark + "<span>" + t("brand") + "</span>", "brand") +
    '<nav aria-label="' +
    t("studio") +
    '">' +
    nav("home", "studio", "needle") +
    nav("atlas", "atlas", "book") +
    nav("chron", "chron", "spool") +
    '</nav><div class="utilities">' +
    ib("sound", data.settings.mute ? "mute" : "sound", "sound") +
    ib("settings", "sliders", "settings") +
    "</div></div></header>"
  );
}
function footer() {
  return (
    '<footer><span class="foot-brand">' +
    quiltMark +
    t("edition") +
    '</span><span class="footer-stitch"></span>' +
    act("about", t("about"), "text-btn") +
    '<span class="little-star">✦</span></footer>'
  );
}
function home() {
  const active = data.game && g().phase !== "lost";
  const cards = [
    ["daily", "daily", "day", "dayText"],
    ["chron", "chest", "chest", "chestText"],
    ["atlas", "atlas", "catalog", "atlasText"],
  ] as const;
  return (
    '<section class="hero"><div class="hero-copy">' +
    "<h1>" +
    t("titleEng") +
    '</h1><p class="intro">' +
    t("intro") +
    '</p><div class="hero-actions">' +
    act(
      active ? "resume" : "new",
      icon("needle") + t(active ? "resume" : "start") + icon("arrow", 17),
      "primary",
    ) +
    act("help", icon("book", 18) + t("how"), "secondary") +
    '</div><div class="hero-meta"><span>' +
    icon("mountain", 16) +
    t("regions") +
    "</span><i></i><span>" +
    icon("sun", 16) +
    t("seasons") +
    "</span>" +
    (active ? act("new", t("newRun"), "text-btn") : "") +
    '</div></div><div class="art-mat"><div class="quilt-panel">' +
    picture +
    '</div><div class="fabric-tag">' +
    icon("leaf", 15) +
    t("illustration") +
    '<span>·</span>I</div><div class="crosses" aria-hidden="true">× × ×</div></div></section><section class="desk"><div class="section-title"><h2>' +
    t("table") +
    '</h2><i></i><span aria-hidden="true">✥</span></div><div class="desk-grid">' +
    cards
      .map(
        ([id, key, title, desc]) =>
          '<button class="desk-card ' +
          key +
          '" data-act="' +
          id +
          '"><div class="card-top">' +
          patchArt(key) +
          '<span class="card-arrow">' +
          icon("arrow", 17) +
          "</span></div><h3>" +
          t(title) +
          "</h3><p>" +
          t(desc) +
          "</p></button>",
      )
      .join("") +
    "</div></section>"
  );
}
function tileInfo(def: Tile, up = 0) {
  return (
    "<small>" +
    l(biomeNames[def.biome]) +
    "</small><strong>" +
    l(def.name) +
    '</strong><span class="rule">' +
    l(def.rule) +
    '</span><span class="base">' +
    icon("sprout", 14) +
    " " +
    (def.base + up) +
    "</span>"
  );
}
function tileCard(def: Tile, action: string, up = 0, cl = "", attrs = "") {
  return (
    '<button class="tile-card ' +
    cl +
    '" data-act="' +
    action +
    '" ' +
    attrs +
    hint(l(def.rule)) +
    ">" +
    swatch(def.biome, def.id) +
    '<span class="tile-txt">' +
    tileInfo(def, up) +
    "</span></button>"
  );
}
function guide() {
  return (
    '<div class="guide-list">' +
    (["1", "2", "3", "4"] as const)
      .map(
        (n, i) =>
          '<article><div class="guide-icon">' +
          icon(["needle", "sprout", "bag", "flag"][i], 23) +
          "</div><div><h3>" +
          t(("guide" + n) as Key) +
          "</h3><p>" +
          t(("guide" + n + "b") as Key) +
          "</p></div></article>",
      )
      .join("") +
    '</div><p class="key-guide"><b>' +
    t("keys") +
    ".</b> " +
    t("keyText") +
    "</p>"
  );
}
function atlas() {
  return (
    heading(t("catalog"), t("atlasLead")) +
    '<div class="tabs">' +
    (["tiles", "relics", "weather", "gloss"] as const)
      .map((k) =>
        act("tab:" + k, t(k), k === atlasTab ? "pill chosen" : "pill"),
      )
      .join("") +
    "</div>" +
    (atlasTab === "tiles"
      ? '<select id="biome" aria-label="' +
        t("all") +
        '"><option value="all">' +
        t("all") +
        "</option>" +
        Object.entries(biomeNames)
          .map(
            ([id, v]) =>
              '<option value="' +
              id +
              '" ' +
              (biome === id ? "selected" : "") +
              ">" +
              l(v) +
              "</option>",
          )
          .join("") +
        '</select><div class="atlas-grid">' +
        tiles
          .filter((d) => biome === "all" || d.biome === biome)
          .map(
            (d) =>
              '<article class="tile-card">' +
              swatch(d.biome, d.id) +
              '<div class="tile-txt">' +
              tileInfo(d) +
              "</div></article>",
          )
          .join("") +
        "</div>"
      : atlasTab === "gloss"
        ? guide()
        : atlasTab === "weather"
          ? '<div class="info-grid">' +
            Object.values({ ...weather, ...bosses })
              .map((w) => info(icon("cloud"), l(w.name), l(w.rule)))
              .join("") +
            "</div>"
          : '<div class="info-grid">' +
            relics
              .map((r) =>
                info(
                  icon("spool"),
                  l(r.name),
                  l(r.rule),
                  t((["common", "uncommon", "rare"] as const)[r.rarity]),
                ),
              )
              .join("") +
            "</div>")
  );
}
function info(mark: string, name: string, desc: string, sub = "") {
  return (
    '<article class="info"><div class="info-mark">' +
    mark +
    "</div><div>" +
    (sub ? "<small>" + sub + "</small>" : "") +
    "<h3>" +
    name +
    "</h3><p>" +
    desc +
    "</p></div></article>"
  );
}
function chronicles() {
  return (
    heading(t("chest"), t("chestLead")) +
    '<div class="currency">' +
    icon("spool") +
    " " +
    t("spools") +
    " <b>" +
    data.spools +
    '</b></div><div class="info-grid">' +
    Object.entries(unlocks)
      .map(([id, cost]) => {
        const d =
          legacies.find((v) => v.id === id) ?? tileById[id] ?? relicById[id];
        const owned = data.unlocks.includes(id);
        return (
          '<article class="unlock">' +
          info(
            icon(owned ? "check" : "spool"),
            l(d.name),
            "description" in d ? l(d.description) : l(d.rule),
            t(
              legacies.some((v) => v.id === id)
                ? "legacy"
                : tileById[id]
                  ? "tile"
                  : "relics",
            ),
          ) +
          act(
            "unlock:" + id,
            owned
              ? t("owned")
              : t("unlock") + " · " + cost + " " + icon("spool", 15),
            "secondary",
            owned || data.spools < cost ? "disabled" : "",
          ) +
          "</article>"
        );
      })
      .join("") +
    "</div><h2>" +
    t("history") +
    "</h2>" +
    (data.records.length
      ? data.records
          .map(
            (r) =>
              '<div class="record"><b>' +
              esc(r.seed) +
              "</b><span>" +
              t("season") +
              " " +
              r.season +
              "</span><span>" +
              t("best") +
              " " +
              r.best +
              "</span><span>+" +
              r.spools +
              " " +
              icon("spool", 16) +
              "</span></div>",
          )
          .join("")
      : "<p>" + t("emptyHistory") + "</p>")
  );
}
function bagCards(mode = "") {
  return (
    '<div class="bag-list">' +
    g()
      .deck.map((p) => {
        const d = tileById[p.type];
        return (
          "<div>" +
          swatch(d.biome, d.id) +
          "<span><b>" +
          l(d.name) +
          "</b><small>" +
          (g().board.some((v) => v.piece.id === p.id)
            ? t("placed") + " · "
            : "") +
          (p.loan ? t("loanTile") + " · " : "") +
          t("base") +
          " " +
          (d.base + p.up) +
          "</small></span>" +
          (mode
            ? act(
                "service:" + p.id,
                icon(mode === "cut" ? "cross" : "needle"),
                "icon-btn",
                'aria-label="' + l(d.name) + '" ' + (p.loan ? "disabled" : ""),
              )
            : "") +
          "</div>"
        );
      })
      .join("") +
    "</div>"
  );
}
function journal() {
  return g().last.steps.length
    ? '<ol class="journal">' +
        g()
          .last.steps.map(
            (p) =>
              "<li><span>" +
              l(tileById[p.type].name) +
              (p.repeat ? " · " + t("extra") : "") +
              "</span><b>" +
              num(p.y) +
              " " +
              icon("sprout", 14) +
              " &nbsp; " +
              num(p.h) +
              " " +
              icon("star", 14) +
              "</b></li>",
          )
          .join("") +
        "</ol>"
    : "<p>" + t("journalEmpty") + "</p>";
}
function toggle(
  k: "mute" | "reduced" | "safeColors" | "large" | "tutorial",
  title: Key,
) {
  return (
    '<label class="setting-row">' +
    t(title) +
    '<input type="checkbox" data-setting="' +
    k +
    '" ' +
    (data.settings[k] ? "checked" : "") +
    "></label>"
  );
}
function overlay() {
  let title = "",
    body = "";
  if (!modal) return "";
  if (modal === "settings") {
    title = t("settings");
    body =
      '<label class="setting-row">' +
      t("optLang") +
      '<select id="language"><option value="ru" ' +
      (data.settings.lang === "ru" ? "selected" : "") +
      '>Русский</option><option value="en" ' +
      (data.settings.lang === "en" ? "selected" : "") +
      '>English</option></select></label><label class="setting-row">' +
      t("volume") +
      '<input id="volume" type="range" min="0" max="1" step=".05" value="' +
      data.settings.volume +
      '"></label>' +
      toggle("mute", "mute") +
      toggle("reduced", "reduced") +
      toggle("safeColors", "colors") +
      toggle("large", "large") +
      toggle("tutorial", "tutorial");
  } else if (modal === "new") {
    title = t("chooseLegacy");
    body =
      "<p>" +
      t("legText") +
      '</p><div class="legacy-grid">' +
      legacies
        .map((d, i) => {
          const locked = d.cost > 0 && !data.unlocks.includes(d.id);
          return (
            '<button data-act="legacy:' +
            d.id +
            '" class="legacy ' +
            (legacy === d.id ? "selected" : "") +
            '" ' +
            (locked ? "disabled" : "") +
            ">" +
            swatch(
              (
                [
                  "field",
                  "forest",
                  "mountain",
                  "magic",
                  "village",
                  "marsh",
                ] as Biome[]
              )[i],
            ) +
            "<b>" +
            l(d.name) +
            "</b><small>" +
            (locked
              ? icon("lock", 13) + " " + d.cost + " " + t("spools")
              : l(d.description)) +
            "</small></button>"
          );
        })
        .join("") +
      "</div>" +
      replaceNote() +
      act("begin", t("begin") + icon("arrow"), "primary wide");
  } else if (modal === "daily") {
    title = t("day");
    body =
      patchArt("daily") +
      "<p>" +
      t("dailyIntro") +
      '</p><div class="record">' +
      t("dailyMark") +
      " <b>" +
      dailySeed().slice(6) +
      "</b></div>" +
      replaceNote() +
      act("beginDaily", t("dayButton") + icon("arrow"), "primary wide");
  } else if (modal === "help") {
    title = t("guide");
    body = guide();
  } else if (modal === "about") {
    title = t("about");
    body =
      '<div class="about-brand">' +
      quiltMark +
      "<h3>" +
      t("brand") +
      "</h3></div><p>" +
      t("aboutText") +
      '</p><a class="secondary" href="./onepager/" target="_blank" rel="noopener">' +
      icon("book") +
      t("onepager") +
      " ↗</a>";
  } else if (modal === "bag") {
    title = t("bag") + " · " + g().deck.length;
    body = bagCards();
  } else if (modal === "service") {
    title = t(service);
    body =
      "<p>" +
      t(service === "cut" ? "cutText" : "serviceText") +
      "</p>" +
      bagCards(service);
  } else if (modal === "journal") {
    title = t("log");
    body = journal();
  } else if (modal === "early") {
    title = t("closeEarly");
    body =
      "<p>" +
      (resolveScoring(g(), false).total < g().target
        ? t(
            g().threads === 1
              ? "lastThreadWarning"
              : seasonInRegion(g()) === 3
                ? "retryWarning"
                : "missWarning",
          )
        : t("earlyText")) +
      '</p><div class="actions">' +
      act("collectNow", t("closeEarly"), "primary") +
      act("close", t("cancel")) +
      "</div>";
  }
  return (
    '<dialog open aria-modal="true" aria-labelledby="dialog-title" class="modal"><div class="modal-head"><h2 id="dialog-title">' +
    title +
    "</h2>" +
    ib("close", "cross", "close") +
    "</div>" +
    body +
    "</dialog>"
  );
}
function replaceNote() {
  return data.game && !["lost", "won"].includes(g().phase)
    ? '<p class="notice">' + t("replace") + "</p>"
    : "";
}
function counters(s: Game) {
  return (
    '<div class="resources"><span>' +
    icon("spool", 19) +
    " " +
    s.threads +
    "<small>" +
    t("threads") +
    "</small></span><i></i><span>" +
    icon("coin", 19) +
    " " +
    s.coins +
    "<small>" +
    t("coins") +
    "</small></span></div>"
  );
}
function gameHead(s: Game) {
  return (
    '<div class="game-head"><div>' +
    flag(
      t("region") +
        " " +
        (region(s) + 1) +
        " · " +
        t(
          s.mode === "daily"
            ? "day"
            : s.mode === "endless"
              ? "infinite"
              : "normal",
        ),
      "mountain",
    ) +
    "<h1>" +
    titleFor(s) +
    '</h1></div><div class="game-head-right">' +
    counters(s) +
    ib("bag", "bag", "openBag") +
    ib("help", "help", "how") +
    "</div></div>"
  );
}
function targetPanel(s: Game) {
  const f = resolveScoring(s, false);
  const tutorialKey: Key =
    s.season === 2 ? "s4" : s.used === 0 ? "s1" : s.used === 1 ? "s2" : "s3";
  return (
    '<aside class="score-side"><div class="score-panel"><div class="tiny">' +
    icon("flag", 16) +
    t("season") +
    " " +
    (seasonInRegion(s) + 1) +
    " / 4</div><h2>" +
    t("goal") +
    '</h2><strong class="big-target">' +
    num(s.target) +
    '</strong><div class="divider"></div><small>' +
    '<span id="score-label">' +
    t("currentScore") +
    '</span></small><div class="forecast" id="forecast" aria-live="polite">' +
    num(f.total) +
    '</div><div id="delta"></div><div class="meter"><i id="meter" style="width:' +
    Math.min(100, (f.total / s.target) * 100) +
    '%"></i></div><div class="formula" id="formula">' +
    num(f.y) +
    " × " +
    num(1 + f.h) +
    '</div><small class="formula-caption">' +
    t("yield") +
    " × (1 + " +
    t("harmony") +
    ')</small><p class="score-status" id="score-status" aria-live="polite">' +
    scoreStatus(f.total, s.target) +
    '</p><button class="primary wide harvest" data-act="harvest">' +
    icon("sprout") +
    t("collect") +
    "</button></div>" +
    (data.settings.tutorial && s.season <= 2
      ? '<div class="tutorial"><div class="tiny">' +
        icon("needle", 17) +
        t("tip") +
        "</div><p>" +
        t(tutorialKey) +
        "</p></div>"
      : "") +
    "</aside>"
  );
}
function scoreStatus(total: number, target: number) {
  return total >= target
    ? t("targetReached")
    : t("pointsLeft") + " " + num(target - total);
}
function boardInstruction(s: Game, picked: Piece | undefined) {
  if (moving) return t(from === null ? "moveHint" : "moveDestination");
  if (swapMode) return t("discardHint");
  if (s.used >= places(s) || !s.hand.length) return t("doneHint");
  return picked
    ? l(tileById[picked.type].name) + " · " + t("placeHint")
    : t("selectHint");
}
function quiltBoard(s: Game) {
  const flood = nextFlood(s);
  const picked = piece();
  return (
    '<div class="board-col"><div class="board-top"><strong>' +
    t("work") +
    "</strong><small>" +
    t("season") +
    " " +
    (seasonInRegion(s) + 1) +
    "/4 · " +
    t("stitches") +
    " " +
    s.used +
    " / " +
    places(s) +
    '</small></div><p class="board-note" id="board-note" aria-live="polite">' +
    boardInstruction(s, picked) +
    '</p><div class="board" role="group" aria-label="' +
    t("work") +
    '" style="--n:' +
    s.size +
    '">' +
    Array.from({ length: s.size ** 2 }, (_, i) => {
      const cell = s.board.find((p) => p.pos === i),
        blocked = s.blocked.includes(i),
        atRisk = flood.includes(i),
        def = cell ? tileById[cell.piece.type] : null;
      return (
        '<button class="cell ' +
        (blocked ? "flood " : atRisk ? "next-flood " : "") +
        (cell ? "occupied" : "blank") +
        (moving && from === i ? " move-from" : "") +
        '" data-cell="' +
        i +
        '" aria-label="' +
        (Math.floor(i / s.size) + 1) +
        ", " +
        ((i % s.size) + 1) +
        " · " +
        (def ? l(def.name) : t(blocked ? "flood" : "empty")) +
        (atRisk ? " · " + t("nextFlood") : "") +
        '" ' +
        (def ? hint(l(def.name) + " · " + l(def.rule)) : "") +
        ">" +
        (def
          ? swatch(def.biome, def.id) +
            '<span class="cell-name">' +
            l(def.name) +
            "</span>"
          : blocked
            ? icon("cloud", 20)
            : '<span aria-hidden="true">+</span>') +
        "</button>"
      );
    }).join("") +
    "</div>" +
    (flood.length ? '<p class="flood-note">' + t("floodLegend") + "</p>" : "") +
    '<div id="touch-confirm" hidden><small id="touch-score"></small>' +
    act("confirm", t("commit") + icon("needle"), "primary") +
    '</div><div class="board-tools">' +
    act(
      "undo",
      icon("undo", 16) + t("undo"),
      "text-btn",
      s.undo ? "" : "disabled",
    ) +
    (s.relics.includes("compass")
      ? act(
          "move",
          icon("swap", 16) + t(moving ? "cancel" : "move"),
          "text-btn",
          s.moved ? "disabled" : "",
        )
      : "") +
    act("journal", icon("book", 16) + t("log"), "text-btn") +
    "</div></div>"
  );
}
const weatherIcon = (id: string) =>
  ["dry", "plenty", "drought"].includes(id)
    ? "sun"
    : id === "eclipse"
      ? "moon"
      : "cloud";
function rightPanel(s: Game) {
  const w = weather[s.weather],
    bo = bosses[s.boss];
  return (
    '<aside class="game-side">' +
    (bo
      ? '<div class="side-card boss" ' +
        hint(l(bo.rule)) +
        ">" +
        flag(t("boss"), "crown") +
        "<h3>" +
        l(bo.name) +
        "</h3><p>" +
        l(bo.rule) +
        "</p></div>"
      : "") +
    '<div class="side-card weather" ' +
    hint(l(w.rule)) +
    ">" +
    flag(t("weather"), weatherIcon(s.weather)) +
    "<h3>" +
    l(w.name) +
    "</h3><p>" +
    l(w.rule) +
    '</p></div><div class="side-card">' +
    flag(t("relics"), "spool") +
    (s.relics.length
      ? '<div class="relic-list">' +
        s.relics
          .map(
            (id) =>
              '<button data-act="relic:' +
              id +
              '" ' +
              hint(l(relicById[id].rule)) +
              ">" +
              icon("star", 14) +
              l(relicById[id].name) +
              "</button>",
          )
          .join("") +
        "</div>"
      : "<p>" + t("none") + "</p>") +
    '</div><div class="side-card path">' +
    flag(t("regionDetails"), "pin") +
    (["land", "ridge", "delta"] as const)
      .map(
        (k, i) =>
          '<div class="' +
          (region(s) === i ? "current" : "") +
          '"><i>' +
          ["I", "II", "III"][i] +
          "</i>" +
          t(k) +
          "</div>",
      )
      .join("") +
    "</div></aside>"
  );
}
function handPanel(s: Game) {
  return (
    '<section class="hand-panel"><div class="hand-head"><h2>' +
    t("hand") +
    " <small>" +
    s.hand.length +
    "</small></h2>" +
    act(
      "swap",
      icon("swap", 16) + t(swapMode ? "cancel" : "swap"),
      "secondary small",
      s.discarded || !s.hand.length || s.used >= places(s) ? "disabled" : "",
    ) +
    '</div><p class="hand-hint" id="hand-hint">' +
    t(swapMode ? "discardHint" : s.discarded ? "swapUsed" : "handHint") +
    '</p><div class="hand">' +
    s.hand
      .map((id, i) => {
        const p = s.deck.find((v) => v.id === id)!;
        return tileCard(
          tileById[p.type],
          "pick:" + id,
          p.up,
          (selected === id || swapIds.includes(id) ? "selected " : "") +
            "hand-card",
          'draggable="true" data-tile="' +
            id +
            '" aria-pressed="' +
            (selected === id || swapIds.includes(id)) +
            '" aria-keyshortcuts="' +
            (i + 1) +
            '"',
        );
      })
      .join("") +
    (s.hand.length ? "" : "<p>" + t("emptyHand") + "</p>") +
    "</div>" +
    (swapMode
      ? act(
          "swapDone",
          t("swap") + " (" + swapIds.length + "/2)",
          "primary",
          swapIds.length ? "" : "disabled",
        )
      : "") +
    "</section>"
  );
}
function play(s: Game) {
  return (
    gameHead(s) +
    '<div class="game-grid">' +
    targetPanel(s) +
    quiltBoard(s) +
    rightPanel(s) +
    handPanel(s) +
    "</div>"
  );
}
function animPanel(s: Game) {
  const st = s.last.steps[Math.max(0, anim)];
  const shown = s.last.steps.slice(0, anim + 1),
    y = Math.max(
      0,
      shown.reduce((a, p) => a + p.y, 0),
    ),
    h = shown.reduce((a, p) => a + p.h, 0);
  return (
    gameHead(s) +
    '<section class="harvest-scene"><div class="anim-head">' +
    flag(t("pending"), "sprout") +
    '<h2 aria-live="polite">' +
    num(Math.max(0, Math.floor(y * (1 + h)))) +
    "</h2><p>" +
    num(y) +
    " × " +
    num(1 + h) +
    "</p>" +
    (st
      ? "<b>" +
        l(tileById[st.type].name) +
        " · " +
        num(st.y) +
        " " +
        icon("sprout", 15) +
        " + " +
        num(st.h) +
        " " +
        icon("star", 15) +
        "</b>"
      : "") +
    '<div class="actions">' +
    [1, 2, 4]
      .map((n) =>
        act(
          "speed:" + n,
          "×" + n,
          data.settings.speed === n ? "pill chosen" : "pill",
        ),
      )
      .join("") +
    act("skip", t("skip"), "secondary") +
    '</div></div><div class="replay-board"><div class="board" style="--n:' +
    s.size +
    '">' +
    Array.from({ length: s.size ** 2 }, (_, i) => {
      const p = s.board.find((v) => v.pos === i);
      return (
        '<div class="cell ' +
        (i === st?.pos ? "scoring" : "") +
        '">' +
        (p ? swatch(tileById[p.piece.type].biome, p.piece.type) : "") +
        (i === st?.pos
          ? '<span class="float">' +
            (st.y > 0 ? "+" : "") +
            num(st.y) +
            "</span>"
          : "") +
        "</div>"
      );
    }).join("") +
    "</div></div></section>"
  );
}
function stage(s: Game) {
  if (s.phase === "lay") return play(s);
  if (s.phase === "result" && anim >= 0) return animPanel(s);
  let main = "";
  if (s.phase === "result") {
    const next = s.wonSeason
      ? s.season === 12 && !s.completed
        ? "finishRun"
        : "draft"
      : !s.threads
        ? "finishRun"
        : seasonInRegion(s) === 3
          ? "retrySeason"
          : "nextSeason";
    main =
      '<div class="outcome">' +
      icon(s.wonSeason ? "sprout" : "spool", 42) +
      "<h2>" +
      t(s.wonSeason ? "success" : "fail") +
      "</h2><strong>" +
      num(s.last.total) +
      "</strong><p>" +
      num(s.last.y) +
      " × " +
      num(s.last.h + 1) +
      " · " +
      t("goal") +
      " " +
      s.target +
      "</p>" +
      row(
        t(s.wonSeason ? "coins" : "threads"),
        s.wonSeason ? "+" + s.income : "−1",
      ) +
      '<div class="actions">' +
      act("advance", t(next) + icon("arrow"), "primary") +
      act("journal", t("log")) +
      "</div></div>";
  }
  if (s.phase === "draft")
    main =
      heading(t("draft"), t("draftText")) +
      '<div class="draft-grid">' +
      s.draft.map((id, i) => tileCard(tileById[id], "draft:" + i)).join("") +
      "</div>" +
      act("skipDraft", t("skipDraft"), "secondary");
  if (s.phase === "shop") {
    main =
      heading(t("shop"), t("shopLead")) +
      '<div class="shop-grid">' +
      s.shop
        .map((o, i) => {
          const d = o.kind === "tile" ? tileById[o.id] : relicById[o.id];
          return (
            '<article class="shop-card">' +
            (o.kind === "tile"
              ? swatch(tileById[o.id].biome)
              : '<div class="relic-art">' + icon("spool", 42) + "</div>") +
            "<small>" +
            t(o.kind === "tile" ? "tile" : "relics") +
            "</small><h3>" +
            l(d.name) +
            "</h3><p>" +
            l(d.rule) +
            "</p>" +
            act(
              "buy:" + i,
              o.sold
                ? t("sold")
                : t("buy") + " · " + o.price + " " + icon("coin", 15),
              "secondary",
              o.sold || s.coins < o.price ? "disabled" : "",
            ) +
            "</article>"
          );
        })
        .join("") +
      "</div><h3>" +
      t("services") +
      '</h3><div class="actions">' +
      (["cut", "upgrade", "expand"] as const)
        .map((k, i) =>
          act(
            k,
            t(k) +
              " · " +
              [B.cutPrice, B.upgradePrice, B.handPrice][i] +
              " " +
              icon("coin", 14),
            "secondary",
            s.coins < [B.cutPrice, B.upgradePrice, B.handPrice][i] ||
              (k === "expand" && s.handBonus + B.hand >= B.maxHand) ||
              (k === "cut" && s.deck.filter((p) => !p.loan).length <= B.minHand)
              ? "disabled"
              : "",
          ),
        )
        .join("") +
      "</div>" +
      act(
        "advance",
        t(seasonInRegion(s) === 3 ? "leaveRegion" : "nextSeason") +
          icon("arrow"),
        "primary shop-leave",
      );
  }
  if (s.phase === "event") {
    const e = events[s.event];
    main =
      flag(t("event"), "flag") +
      heading(l(e.name), t("regionEvent")) +
      '<div class="event-options">' +
      e.choices
        .map((v, i) =>
          act(
            "choose:" + i,
            (v.thread && v.extra && s.threads >= B.threads
              ? t("eventMeadow")
              : l(v.name)) + icon("arrow"),
            "secondary",
            v.thread && s.threads >= B.threads && !v.extra ? "disabled" : "",
          ),
        )
        .join("") +
      "</div>";
  }
  if (s.phase === "won" || s.phase === "lost") {
    main =
      '<div class="outcome">' +
      quiltMark +
      "<h2>" +
      t(s.phase === "won" ? "won" : "lost") +
      "</h2><p>" +
      t(s.phase === "won" ? "wonText" : "lostText") +
      "</p>" +
      row(t("best"), String(s.best)) +
      row(
        t("earned"),
        "+" + (data.records[0]?.spools ?? 0) + " " + icon("spool", 15),
      ) +
      '<div class="actions">' +
      (s.phase === "won" ? act("endless", t("endless"), "primary") : "") +
      act("home", t("runEnd")) +
      act("new", t("newRun")) +
      "</div></div>";
  }
  return gameHead(s) + '<section class="stage">' + main + "</section>";
}
function debugPanel() {
  if (!debug || page !== "game") return "";
  return (
    '<details class="debug"><summary>Debug · ' +
    Math.floor((Date.now() - sessionStart) / 1000) +
    ' s</summary><div class="actions"><input id="jump" type="number" min="1" value="' +
    g().season +
    '" aria-label="Season">' +
    act("jump", "→ Season") +
    '<select id="give">' +
    [...tiles, ...relics]
      .map((d) => '<option value="' + d.id + '">' + l(d.name) + "</option>")
      .join("") +
    "</select>" +
    act("give", "+ Item") +
    act("bot", "Autoplay") +
    "</div></details>"
  );
}
function dialogControls(dialog: HTMLDialogElement) {
  return [
    ...dialog.querySelectorAll<HTMLElement>("button,input,select,a[href]"),
  ].filter(
    (control) =>
      control.tabIndex >= 0 &&
      !control.matches(":disabled") &&
      control.getClientRects().length > 0 &&
      getComputedStyle(control).visibility === "visible",
  );
}
function dialogFocusKey(control: HTMLElement) {
  return (
    control.id ||
    control.dataset.act ||
    control.dataset.setting ||
    control.getAttribute("href")
  );
}
function render() {
  const y = window.scrollY;
  const active = document.activeElement;
  const focusKey =
    active instanceof HTMLElement &&
    app.querySelector("dialog")?.contains(active)
      ? dialogFocusKey(active)
      : null;
  document.documentElement.lang = data.settings.lang;
  document.documentElement.className = [
    data.settings.reduced ? "reduce" : "",
    data.settings.safeColors ? "safe" : "",
    data.settings.large ? "large" : "",
  ].join(" ");
  if (page === "game" && !data.game) page = "home";
  app.innerHTML =
    '<div class="shell" ' +
    (modal ? "inert" : "") +
    ">" +
    header() +
    '<div class="content ' +
    (page === "home" ? "home" : "inner-page") +
    '">' +
    (page === "home"
      ? home()
      : page === "atlas"
        ? atlas()
        : page === "chron"
          ? chronicles()
          : stage(g())) +
    debugPanel() +
    "</div>" +
    footer() +
    (!storageOK
      ? '<div role="status" class="save-warning">' + t("noStorage") + "</div>"
      : "") +
    "</div>" +
    (modal ? '<div class="scrim"></div>' + overlay() : "") +
    '<div class="popup-tip" id="tip" role="status" hidden></div>';
  document.body.classList.toggle("has-modal", !!modal);
  const dialog = app.querySelector("dialog");
  if (dialog) {
    const controls = dialogControls(dialog);
    const restored = focusKey
      ? controls.find((control) => dialogFocusKey(control) === focusKey)
      : undefined;
    (restored ?? controls[0])?.focus({ preventScroll: true });
  }
  window.scrollTo(0, y);
  if (page === "game" && selected !== null && aim !== null) forecast(aim);
}
function openDialog(id: string) {
  if (!modal) lastFocus = document.activeElement as HTMLElement;
  if (anim >= 0) stopAnim();
  modal = id;
  render();
}
function closeDialog() {
  const key = lastFocus?.dataset.act;
  modal = "";
  render();
  if (key)
    app
      .querySelector<HTMLElement>('[data-act="' + CSS.escape(key) + '"]')
      ?.focus({ preventScroll: true });
}
function navigate(p: typeof page) {
  stopAnim();
  modal = "";
  page = p;
  clearPick();
  render();
  window.scrollTo(0, 0);
}
function begin(daily: boolean) {
  const seed = daily
    ? dailySeed()
    : params.get("seed") ||
      crypto.getRandomValues(new Uint32Array(1))[0].toString(36);
  data.game = newGame(
    seed,
    daily ? "farmer" : legacy,
    daily ? "daily" : "normal",
    data.unlocks,
  );
  store();
  navigate("game");
}
function stopAnim() {
  if (timer) clearTimeout(timer);
  anim = -1;
}
function tick() {
  if (anim < 0) return;
  if (anim >= renderSteps) {
    stopAnim();
    tone(g().wonSeason ? "win" : "lose");
    render();
    return;
  }
  tone("tick", anim);
  render();
  timer = setTimeout(
    () => {
      anim++;
      tick();
    },
    Math.min(B.stepMs, B.replayMs / renderSteps) / data.settings.speed,
  );
}
function harvest() {
  modal = "";
  if (!apply({ type: "harvest" }, false)) return;
  window.scrollTo(0, 0);
  renderSteps = g().last.steps.length;
  if (
    renderSteps &&
    !data.settings.reduced &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    anim = 0;
    tick();
  } else {
    tone(g().wonSeason ? "win" : "lose");
    render();
  }
}
function piece() {
  return g().deck.find((p) => p.id === selected);
}
function forecast(pos: number): boolean {
  if (page !== "game" || g().phase !== "lay") return false;
  const p = piece();
  if (!p || !validPos(g(), p, pos) || g().used >= places(g())) {
    resetForecast();
    if (p && g().used < places(g())) {
      const note = app.querySelector("#board-note");
      if (note)
        note.textContent = t(g().blocked.includes(pos) ? "flood" : "needEmpty");
    }
    return false;
  }
  aim = pos;
  const s = g(),
    f = previewScore(s, p, pos, true),
    previous = resolveScoring(s),
    base = previous.total;
  app
    .querySelectorAll(".cell")
    .forEach((e) => e.classList.remove("aim", "neighbor", "affected"));
  const cell = app.querySelector<HTMLElement>('[data-cell="' + pos + '"]');
  cell?.classList.add("aim");
  for (const tile of s.board) {
    if (adjacent(pos, tile.pos, s.size))
      app
        .querySelector('[data-cell="' + tile.pos + '"]')
        ?.classList.add("neighbor");
  }
  const steps = f.steps,
    before = previous.steps;
  for (const old of s.board) {
    const sum = (list: typeof steps) =>
      list
        .filter((v) => v.id === old.piece.id)
        .map((v) => [v.y, v.h, v.c])
        .join("|");
    if (sum(steps) !== sum(before))
      app
        .querySelector('[data-cell="' + old.pos + '"]')
        ?.classList.add("affected");
  }
  const note = app.querySelector("#board-note");
  if (note) {
    const removed = s.board.find(
      (tile) =>
        tile.pos !== pos && !steps.some((step) => step.id === tile.piece.id),
    );
    const replaced = s.board.find((tile) => tile.pos === pos);
    const name = l(tileById[p.type].name);
    note.textContent = !steps.some((step) => step.id === p.id)
      ? t("locustNew")
      : removed
        ? t("locustOther") + " " + l(tileById[removed.piece.type].name)
        : replaced
          ? t("patchReplaces") + " " + l(tileById[replaced.piece.type].name)
          : name + " · " + t("forecast");
    if (nextFlood(s).includes(pos)) note.textContent += " · " + t("nextFlood");
  }
  updateScore(f, true);
  const peek = app.querySelector("#touch-score");
  if (peek)
    peek.textContent =
      (note?.textContent ?? "") + " · " + num(f.total) + " / " + s.target;
  const d = app.querySelector("#delta");
  if (d) d.textContent = (f.total >= base ? "+" : "") + num(f.total - base);
  return true;
}
function resetForecast() {
  aim = null;
  const box = app.querySelector<HTMLElement>("#touch-confirm");
  if (box) box.hidden = true;
  app
    .querySelectorAll(".aim,.neighbor,.affected")
    .forEach((e) => e.classList.remove("aim", "neighbor", "affected"));
  if (page !== "game" || !g() || g().phase !== "lay") return;
  const picked = piece();
  const note = app.querySelector("#board-note");
  if (note) note.textContent = boardInstruction(g(), picked);
  updateScore(resolveScoring(g(), false), false);
  const d = app.querySelector("#delta");
  if (d) d.textContent = "";
}
function updateScore(f: ReturnType<typeof resolveScoring>, preview: boolean) {
  const el = app.querySelector("#forecast");
  if (el) el.textContent = num(f.total);
  const label = app.querySelector("#score-label");
  if (label) label.textContent = t(preview ? "forecast" : "currentScore");
  const status = app.querySelector("#score-status");
  if (status) status.textContent = scoreStatus(f.total, g().target);
  const form = app.querySelector("#formula");
  if (form) form.textContent = num(f.y) + " × " + num(1 + f.h);
  const meter = app.querySelector<HTMLElement>("#meter");
  if (meter)
    meter.style.width = Math.min(100, (f.total / g().target) * 100) + "%";
}
function place(pos: number) {
  if (selected !== null && apply({ type: "place", id: selected, pos })) {
    app
      .querySelector<HTMLElement>('[data-cell="' + pos + '"]')
      ?.focus({ preventScroll: true });
    tone("place");
  }
}
function select(id: number) {
  if (swapMode) {
    if (swapIds.includes(id)) swapIds = swapIds.filter((v) => v !== id);
    else if (swapIds.length < 2) swapIds.push(id);
  } else {
    if (g().used >= places(g())) return;
    selected = selected === id ? null : id;
    aim = null;
    moving = false;
  }
  render();
  app
    .querySelector<HTMLElement>('[data-act="pick:' + id + '"]')
    ?.focus({ preventScroll: true });
  if (selected !== null && matchMedia("(pointer:coarse)").matches)
    app
      .querySelector(".board")
      ?.scrollIntoView({ block: "center", behavior: "instant" });
}
function adjustDebugSeason(n: number) {
  const s = g();
  if (!Number.isFinite(n)) return;
  data.game = debugSeason(s, Math.max(1, Math.min(50, Math.trunc(n))));
  store();
  clearPick();
  render();
}
import { debugSeason } from "../engine/debug";
export function autoplay() {
  if (!debug || !data.game) return;
  stopAnim();
  const b = brain(g().seed + "-auto");
  let count = 0;
  while (count++ < 400) {
    const a = botAction(g(), "lookahead", b);
    if (!a || !apply(a, false)) break;
  }
  render();
  return g().phase;
}
function clickAct(raw: string) {
  const [id, arg] = raw.split(":");
  const ix = Number(arg);
  switch (id) {
    case "home":
    case "atlas":
    case "chron":
      navigate(id);
      return;
    case "resume":
      navigate("game");
      return;
    case "close":
      closeDialog();
      return;
    case "settings":
    case "help":
    case "daily":
    case "about":
    case "bag":
    case "journal":
      openDialog(id);
      return;
    case "new":
      legacy = "farmer";
      openDialog("new");
      return;
    case "legacy":
      legacy = arg;
      render();
      return;
    case "begin":
    case "beginDaily":
      begin(id === "beginDaily");
      return;
    case "sound":
      data.settings.mute = !data.settings.mute;
      setVolume(data.settings);
      store();
      render();
      return;
    case "tab":
      atlasTab = arg;
      render();
      return;
    case "unlock":
      if (unlock(data, arg)) tone("buy");
      store();
      render();
      return;
    case "pick":
      select(ix);
      return;
    case "undo":
      apply({ type: "undo" });
      return;
    case "swap":
      clearPickExceptSwap();
      render();
      return;
    case "swapDone":
      apply({ type: "discard", ids: swapIds });
      return;
    case "move": {
      const wasMoving = moving;
      clearPick();
      moving = !wasMoving;
      render();
      return;
    }
    case "confirm":
      if (aim !== null) place(aim);
      return;
    case "harvest":
      if (resolveScoring(g(), false).total < g().target) {
        openDialog("early");
        return;
      }
      harvest();
      return;
    case "collectNow":
      harvest();
      return;
    case "speed":
      data.settings.speed = ix;
      store();
      render();
      return;
    case "skip":
      stopAnim();
      tone(g().wonSeason ? "win" : "lose");
      render();
      return;
    case "draft":
    case "choose":
    case "buy":
      if (apply({ type: id, index: ix }) && id === "buy") tone("buy");
      return;
    case "advance":
    case "skipDraft":
    case "endless":
    case "expand":
      apply({ type: id });
      window.scrollTo(0, 0);
      return;
    case "cut":
    case "upgrade":
      service = id;
      openDialog("service");
      return;
    case "service":
      if (apply({ type: service, index: ix }, false)) {
        tone("buy");
        closeDialog();
      }
      return;
    case "relic":
      showTip(l(relicById[arg].rule));
      return;
    case "jump":
      if (debug)
        adjustDebugSeason(
          Number(app.querySelector<HTMLInputElement>("#jump")?.value),
        );
      return;
    case "give":
      if (debug) {
        const item = app.querySelector<HTMLSelectElement>("#give")!.value;
        if (tileById[item]) {
          const p: Piece = { id: g().nextId++, type: item, up: 0 };
          g().deck.push(p);
          g().hand.push(p.id);
        } else if (!g().relics.includes(item)) g().relics.push(item);
        store();
        render();
      }
      return;
    case "bot":
      autoplay();
      return;
  }
}
function clearPickExceptSwap() {
  const next = !swapMode;
  clearPick();
  swapMode = next;
}
function cellClick(pos: number, touch: boolean) {
  if (moving) {
    if (from === null && g().board.some((p) => p.pos === pos)) {
      from = pos;
      const note = app.querySelector("#board-note");
      if (note) note.textContent = t("moveDestination");
      app
        .querySelector('[data-cell="' + pos + '"]')
        ?.classList.add("move-from");
    } else if (from === pos) {
      from = null;
      render();
    } else if (from !== null && !apply({ type: "move", from, to: pos })) {
      const note = app.querySelector("#board-note");
      if (note)
        note.textContent = t(g().blocked.includes(pos) ? "flood" : "needEmpty");
    }
    return;
  }
  if (selected === null) {
    const p = g().board.find((v) => v.pos === pos);
    if (p)
      showTip(
        l(tileById[p.piece.type].name) + " · " + l(tileById[p.piece.type].rule),
      );
    return;
  }
  if (!forecast(pos)) return;
  if (touch) {
    const box = app.querySelector<HTMLElement>("#touch-confirm");
    if (box) box.hidden = false;
  } else place(pos);
}
let lastTouch = false,
  held = false,
  holdTimer: ReturnType<typeof setTimeout> | undefined,
  tipTimer: ReturnType<typeof setTimeout> | undefined;
function showTip(v: string) {
  const el = app.querySelector<HTMLElement>("#tip");
  if (!el) return;
  el.hidden = false;
  el.textContent = v;
  if (tipTimer) clearTimeout(tipTimer);
  tipTimer = setTimeout(() => {
    el.hidden = true;
  }, 3800);
}
app.addEventListener("pointerdown", (e) => {
  engage(data.settings);
  lastTouch = e.pointerType === "touch" || e.pointerType === "pen";
  held = false;
  const target = (e.target as Element).closest<HTMLElement>("[data-tip]");
  if (target && lastTouch)
    holdTimer = setTimeout(() => {
      held = true;
      showTip(target.dataset.tip!);
    }, 520);
});
const cancelHold = () => {
  if (holdTimer) clearTimeout(holdTimer);
};
for (const ev of ["pointerup", "pointercancel", "pointermove"])
  app.addEventListener(ev, cancelHold);
app.addEventListener("click", (e) => {
  if (held) {
    held = false;
    return;
  }
  const el = (e.target as Element).closest<HTMLElement>(
    "[data-act],[data-cell],.scrim",
  );
  if (!el) return;
  if (el.matches(".scrim")) closeDialog();
  else if (el.dataset.cell !== undefined)
    cellClick(Number(el.dataset.cell), lastTouch);
  else if (el.dataset.act) clickAct(el.dataset.act);
});
app.addEventListener("focusin", (e) => {
  const cell = (e.target as HTMLElement).dataset.cell;
  if (
    cell !== undefined &&
    selected !== null &&
    !lastTouch &&
    Number(cell) !== aim
  )
    forecast(Number(cell));
});
app.addEventListener("pointerover", (e) => {
  if (e.pointerType !== "mouse") return;
  const c = (e.target as Element).closest<HTMLElement>("[data-cell]");
  if (c && selected !== null && Number(c.dataset.cell) !== aim)
    forecast(Number(c.dataset.cell));
});
app.addEventListener("pointerout", (e) => {
  if (
    e.pointerType === "mouse" &&
    (e.target as Element).closest(".board") &&
    !(e.relatedTarget as Element | null)?.closest?.(".board")
  )
    resetForecast();
});
app.addEventListener("dragstart", (e) => {
  const tile = (e.target as Element).closest<HTMLElement>("[data-tile]");
  if (tile && !swapMode && !moving && g().used < places(g())) {
    selected = Number(tile.dataset.tile);
    e.dataTransfer?.setData("text/plain", String(selected));
    tile.classList.add("selected");
  } else e.preventDefault();
});
app.addEventListener("dragover", (e) => {
  const cell = (e.target as Element).closest<HTMLElement>("[data-cell]");
  if (cell && selected !== null) {
    e.preventDefault();
    if (Number(cell.dataset.cell) !== aim) forecast(Number(cell.dataset.cell));
  }
});
app.addEventListener("drop", (e) => {
  const cell = (e.target as Element).closest<HTMLElement>("[data-cell]");
  if (cell && selected !== null) {
    e.preventDefault();
    if (forecast(Number(cell.dataset.cell))) place(Number(cell.dataset.cell));
  }
});
app.addEventListener("input", (e) => {
  const el = e.target as HTMLInputElement;
  if (el.id === "volume") {
    data.settings.volume = Number(el.value);
    setVolume(data.settings);
    store();
  }
});
app.addEventListener("change", (e) => {
  const el = e.target as HTMLInputElement;
  if (el.id === "language") {
    data.settings.lang = el.value === "en" ? "en" : "ru";
  } else if (el.id === "biome") {
    biome = el.value;
  } else if (el.dataset.setting) {
    const k = el.dataset.setting as
      "mute" | "reduced" | "safeColors" | "large" | "tutorial";
    data.settings[k] = el.checked;
    setVolume(data.settings);
  } else return;
  store();
  render();
});
const arrowDirections = new Map<string, [number, number]>([
  ["ArrowUp", [-1, 0]],
  ["ArrowDown", [1, 0]],
  ["ArrowLeft", [0, -1]],
  ["ArrowRight", [0, 1]],
]);
document.addEventListener("keydown", (e) => {
  engage(data.settings);
  lastTouch = false;
  if (modal) {
    if (e.key === "Escape") {
      e.preventDefault();
      closeDialog();
    }
    if (e.key === "Tab") {
      const dialog = app.querySelector("dialog");
      if (!dialog) return;
      const nodes = dialogControls(dialog);
      const first = nodes[0],
        last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    }
    return;
  }
  if (
    page !== "game" ||
    g().phase !== "lay" ||
    (e.target as Element).matches("input,select")
  )
    return;
  const k = e.key;
  if (k === "Escape") {
    clearPick();
    render();
    return;
  }
  if (k.toLowerCase() === "z") {
    apply({ type: "undo" });
    return;
  }
  if (/^[1-9]$/.test(k)) {
    const id = g().hand[Number(k) - 1];
    if (id !== undefined) select(id);
    return;
  }
  const direction = arrowDirections.get(k);
  if (selected !== null && direction) {
    e.preventDefault();
    const focusCell = (document.activeElement as HTMLElement)?.dataset.cell;
    const pos = focusCell === undefined ? aim : Number(focusCell);
    let next = 0;
    if (pos !== null) {
      const { size } = g();
      const [rowDelta, colDelta] = direction;
      const row = Math.floor(pos / size) + rowDelta;
      const col = (pos % size) + colDelta;
      if (row < 0 || row >= size || col < 0 || col >= size) return;
      next = row * size + col;
    }
    app
      .querySelector<HTMLElement>('[data-cell="' + next + '"]')
      ?.focus({ preventScroll: true });
    return;
  }
});
if (debug) {
  Object.assign(window, {
    quiltDebug: {
      state: () => structuredClone(data.game),
      start: (seed: string, id = "farmer") => {
        data.game = newGame(seed, id);
        store();
        navigate("game");
      },
      act: (a: Action) => apply(a),
      autoplay,
      jump: adjustDebugSeason,
    },
  });
}
render();
