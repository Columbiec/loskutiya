import type { Biome } from "../content/schema";
const paths: Record<string, string> = {
  leaf: '<path d="M5 19C1 8 12 4 21 3c0 11-4 18-14 16m-3 3L17 8m-8 9v-5m3 2 5-1"/>',
  sprout:
    '<path d="M12 21v-9M4 5c6 0 9 2 8 9-6 0-8-4-8-9Zm16-1c1 6-2 10-7 11 0-6 2-9 7-11Z"/>',
  book: '<path d="M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1Zm9 1v14M6 9h3m6 0h3"/>',
  crown: '<path d="m3 7 5 4 4-7 4 7 5-4-2 12H5Z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  settings:
    '<path d="m10 3 .6-1h2.8l.6 2 2 .8 1.8-1 2 2-1 1.8.8 2 2 .6v2.8l-2 .6-.8 2 1 1.8-2 2-1.8-1-2 .8-.6 2h-2.8l-.6-2-2-.8-1.8 1-2-2 1-1.8-.8-2-2-.6v-2.8l2-.6.8-2-1-1.8 2-2 1.8 1 2-.8Z"/><circle cx="12" cy="12" r="3"/>',
  sound: '<path d="m3 9 4 0 5-4v14l-5-4H3Zm13-1q4 4 0 8m3-11q7 7 0 14"/>',
  mute: '<path d="m3 9 4 0 5-4v14l-5-4H3Zm13 0 6 6m0-6-6 6"/>',
  spool:
    '<path d="m6 4 12 0v3H6Zm0 13h12v3H6Zm2-10v10m8-10v10m-8-7 8-2m-8 5 8-2m-8 5 8-2m2 6q4 3 4-3"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back: '<path d="M20 12H5m6-6-6 6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  cross: '<path d="m6 6 12 12M18 6 6 18"/>',
  play: '<path d="m7 4 13 8-13 8Z" fill="currentColor" stroke="none"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v5m10-5v5M3 10h18m-14 4h3m4 0h3m-10 4h3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  moon: '<path d="M19 17A9 9 0 0 1 8 4 9 9 0 1 0 19 17Z"/>',
  needle: '<path d="M3 21 16 4q4-4 5-1 1 2-3 5Zm14-15 2-2m0 0q1 7 4 7"/>',
  mountain: '<path d="m2 20 8-16 5 9 3-6 5 13Zm5-10 3 2 2-3"/>',
  pin: '<path d="M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13Z"/><circle cx="12" cy="9" r="2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v7l4 2"/>',
  flag: '<path d="M5 22V3q4-3 7 0t8 0v11q-5 3-8 0t-7 0"/>',
  coin: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="6"/><path d="m12 9 2 3-2 3-2-3Z"/>',
  swap: '<path d="M3 8h16l-4-4m6 12H5l4 4"/>',
  undo: '<path d="M4 11h10q7 0 7 7M4 11l5-6m-5 6 5 5"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5m0 2v1"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  check: '<path d="m4 12 5 6L20 6"/>',
  star: '<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/>',
  sliders:
    '<path d="M3 6h7m5 0h6M3 12h2m5 0h11M3 18h10m5 0h3"/><circle cx="12" cy="6" r="2"/><circle cx="7" cy="12" r="2"/><circle cx="15" cy="18" r="2"/>',
  heart: '<path d="M12 21 3 12C-1 4 7 1 12 7c5-6 13-3 9 5Z"/>',
  bag: '<path d="M7 3h10l-3 5c12 13 6 14-2 14S-2 21 10 8Zm2 5h6"/>',
  cloud: '<path d="M6 17a5 5 0 0 1 1-10 7 7 0 0 1 13 4c5 4 1 7-2 7H6Z"/>',
};
export const icon = (name: string, size = 20) =>
  '<svg aria-hidden="true" width="' +
  size +
  '" height="' +
  size +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
  (paths[name] ?? paths.star) +
  "</svg>";
export const quiltMark =
  '<svg aria-hidden="true" viewBox="0 0 48 48" width="43" height="43"><path fill="#405846" d="m24 1 9 9-9 9-9-9Zm0 28 9 9-9 9-9-9ZM1 24l9-9 9 9-9 9Zm28 0 9-9 9 9-9 9Z"/><path fill="#ad6247" d="M8 8h13l3 13-13 3Zm32 32H27l-3-13 13-3Z"/><path fill="#bc9652" d="M40 8v13l-13 3-3-13ZM8 40V27l13-3 3 13Z"/><path fill="#f3e5b9" d="m24 17 7 7-7 7-7-7Z"/></svg>';
const palette: Record<Biome, string[]> = {
  forest: ["#8caa78", "#385b45", "#c4c58e"],
  field: ["#dbb967", "#aa813e", "#f3d996"],
  water: ["#81a9a7", "#416f76", "#cedcbd"],
  mountain: ["#b0a7a4", "#706c74", "#e2d9bf"],
  village: ["#c58b72", "#965743", "#efd4a1"],
  magic: ["#aa96b1", "#6b5b79", "#e7cda6"],
  marsh: ["#96a389", "#536e60", "#cbd1a2"],
  plain: ["#c8bda0", "#968762", "#e7d8b7"],
};
export const biomeColor = (b: Biome) => palette[b][0];
const seam = (d: string, c = "#f4e3bf", w = 1.5, dash = "4 4") =>
  '<path d="' +
  d +
  '" fill="none" stroke="' +
  c +
  '" stroke-width="' +
  w +
  '" stroke-dasharray="' +
  dash +
  '" stroke-linecap="round"/>';
const shape = (d: string, fill: string) =>
  '<path d="' + d + '" fill="' + fill + '"/>';
function tree(x: number, y: number, s: number, c: string, pine = false) {
  return (
    '<g transform="translate(' +
    x +
    " " +
    y +
    ") scale(" +
    s +
    ')">' +
    (pine
      ? shape("M0-52 -14-29h6l-12 17h8L-23 2H23L13-12h7L8-29h6Z", c)
      : '<path d="M0-48C16-52 25-32 19-17c8 19-10 27-21 22-18 5-30-9-20-24-5-12 5-29 22-29Z" fill="' +
        c +
        '"/>') +
    seam("M0-39V6m0-20 9-9m-9 16-10-10", "#e3d3a6", 1.2, "3 3") +
    shape("M-2-3h4v17h-4Z", "#786747") +
    "</g>"
  );
}
function house(x: number, y: number, s: number, roof: string) {
  return (
    '<g transform="translate(' +
    x +
    " " +
    y +
    ") scale(" +
    s +
    ')">' +
    shape("M-22-27h43V2h-43Z", "#edcf98") +
    shape("m-26-26 24-22 28 22Z", roof) +
    shape("M5-39v-14h7v19Z", roof) +
    shape("M-5-15h9V2h-9Z", "#715841") +
    shape("M10-20h7v8h-7Zm-27 0h7v8h-7Z", "#657f77") +
    seam("M-21-26-2-43l22 17M-19-22v21h37", "#fcdfac", 1.2, "3 3") +
    "</g>"
  );
}
function sprigs(x: number, y: number, n: number, s: number, c: string) {
  let v = "";
  for (let i = 0; i < n; i++) {
    const dx = x + i * 11 * s,
      dy = y + Math.sin(i * 1.6) * 5 * s;
    v +=
      '<g transform="translate(' +
      dx +
      " " +
      dy +
      ") scale(" +
      s +
      ')" stroke="' +
      c +
      '" fill="none" stroke-width="1.8" stroke-linecap="round"><path d="M0 4 3-8m-2 7-4-4m5 1 5-4"/></g>';
  }
  return v;
}
function motif(b: Biome) {
  const [, a, light] = palette[b];
  switch (b) {
    case "forest":
      return (
        tree(35, 52, 0.65, a, true) +
        tree(71, 56, 0.82, a, true) +
        tree(53, 66, 0.47, "#5d7c50", true)
      );
    case "field":
      return Array.from(
        { length: 5 },
        (_, i) =>
          '<g transform="translate(' +
          (25 + i * 12) +
          " " +
          (58 - Math.sin(i) * 4) +
          ')" stroke="' +
          a +
          '" stroke-width="2" fill="' +
          light +
          '"><path d="M0 7 0-26"/>' +
          [0, 1, 2]
            .map(
              (j) =>
                '<path d="M0 ' +
                -j * 7 +
                'q-10-2-9-11 9 4 9 11Zm0 0q10-2 9-11-9 4-9 11Z"/>',
            )
            .join("") +
          "</g>",
      ).join("");
    case "mountain":
      return (
        shape("M8 66 40 22 55 42 70 15 98 66Z", a) +
        shape("m31 35 9-13 12 17-11-6-6 6Zm29-1 10-19 10 19-9-7-5 8Z", light) +
        seam("M12 65 40 26m16 16 14-24 23 45")
      );
    case "village":
      return house(36, 58, 0.68, a) + house(70, 65, 0.75, "#97523d");
    case "water":
      return [0, 1, 2]
        .map(
          (i) =>
            '<path d="M12 ' +
            (35 + i * 12) +
            'q12-10 25-1t26 0 28-1" fill="none" stroke="' +
            (i === 1 ? light : a) +
            '" stroke-width="3" stroke-linecap="round"/>',
        )
        .join("");
    case "magic":
      return (
        shape("m23 66 4-34 11-5 3 39Zm29 0 2-41 12-6 7 46Z", a) +
        seam("m31 60 2-23m27 20 1-28") +
        shape("m78 23 2-7 3 7 6 2-6 3-3 6-2-6-6-3Z", light)
      );
    case "marsh":
      return (
        sprigs(22, 58, 6, 1.3, a) + seam("M14 66q17-4 32 0t35-1", light, 2)
      );
    default:
      return sprigs(25, 57, 5, 1.15, a) + sprigs(37, 34, 3, 0.8, light);
  }
}
function stitchPattern(color: string) {
  return (
    '<g fill="none" stroke="' +
    color +
    '" opacity=".22" stroke-width="1">' +
    Array.from({ length: 38 }, (_, i) => {
      const x = (i * 37) % 109,
        y = (i * 23) % 85;
      return '<path d="M' + x + " " + y + 'l4-2"/>';
    }).join("") +
    "</g>"
  );
}
export function swatch(b: Biome, id = "") {
  const [p, a] = palette[b];
  return (
    '<svg class="swatch" aria-hidden="true" viewBox="0 0 108 80" preserveAspectRatio="xMidYMid slice"><rect width="108" height="80" fill="' +
    p +
    '"/>' +
    stitchPattern(a) +
    motif(b) +
    seam("M4 4H104V76H4Z", "#fcf0ce", 1.2, "3 3") +
    (id ? "<title>" + id + "</title>" : "") +
    "</svg>"
  );
}
const cloth = (d: string, fill: string) =>
  shape(d, fill) + seam(d, "#f3dfb2", 1.6, "4.5 4");
function fieldLines(d: string, c: string, gap: number, slant: number) {
  return (
    '<g clip-path="url(#' +
    d +
    ')" stroke="' +
    c +
    '" fill="none" opacity=".77">' +
    Array.from(
      { length: 34 },
      (_, i) =>
        '<path d="M' +
        (-80 + i * gap) +
        " 235q" +
        slant +
        " 125 " +
        slant * 1.4 +
        ' 245" stroke-width="2" stroke-dasharray="7 3"/>',
    ).join("") +
    "</g>"
  );
}
export function landscape() {
  const w = 648,
    h = 390;
  const left = "M-10 240Q110 210 253 279L340 401H-10Z",
    gold = "M-10 326Q124 249 240 268L365 401H-10Z",
    right = "M369 275Q493 209 668 223V402H290Z",
    front = "M373 401Q445 293 661 289v113Z";
  let art =
    '<defs><pattern id="weave" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 .6h4M.8 0v4" stroke="#382d23" opacity=".16" stroke-width=".55"/><path d="M0 2.5h4" stroke="#ffedcd" opacity=".24" stroke-width=".7"/></pattern><filter id="fiber"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" stitchTiles="stitch"/></filter>' +
    [
      ["goldArea", gold],
      ["hillArea", right],
      ["frontArea", front],
    ]
      .map(
        ([id, d]) =>
          '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath>',
      )
      .join("") +
    "</defs>";
  art +=
    '<rect width="648" height="390" fill="#c6d3c6"/>' +
    stitchPattern("#607f76");
  art +=
    '<circle cx="452" cy="81" r="39" fill="#d9a14e"/><circle cx="452" cy="81" r="34" fill="none" stroke="#f8d997" stroke-width="2" stroke-dasharray="4 3"/>';
  for (const [x, y, s] of [
    [85, 56, 0.9],
    [245, 49, 0.55],
    [540, 86, 0.74],
    [25, 98, 0.51],
  ])
    art +=
      '<g transform="translate(' +
      x +
      " " +
      y +
      ") scale(" +
      s +
      ')">' +
      cloth(
        "M0 10Q-3 0 10-2 11-15 24-15q9-9 22 3 15-3 18 10 13-1 16 12Z",
        "#eae5cb",
      ) +
      "</g>";
  art += cloth(
    "M-6 173 62 104 96 128 157 59 213 122 267 80 325 133 379 97 457 161 518 119 589 158 666 111V245H-5Z",
    "#8aa299",
  );
  art += cloth("m89 139 68-80 62 69-37-23-12 5-14-20-16 20-9-4Z", "#e3dfbe");
  art += cloth(
    "M-8 179Q80 108 166 157T339 159Q452 111 560 151t104 2v112H-8Z",
    "#97aa7e",
  );
  art += cloth(
    "M-8 196Q110 133 238 195t235-13q109-45 195-14v123H-8Z",
    "#728f69",
  );
  art += cloth(
    "M-9 223Q89 161 222 201T424 194Q530 143 661 179v120H-9Z",
    "#aab580",
  );
  art += cloth("M-6 242Q105 185 223 218t238-13q126-46 203-9v98H-8Z", "#5d8166");
  art += cloth(
    "M245 207Q360 213 318 233t16 19q122 9 74 42t-36 107H222q13-51 63-76t53-48q-7-12-47-17t-22-24q45-18-24-29Z",
    "#7eaaa5",
  );
  art += seam(
    "M268 213q78 9 28 28t37 23q91 12 44 43t-63 87",
    "#d5d9bb",
    2,
    "9 5",
  );
  art +=
    cloth(left, "#8da276") +
    cloth(gold, "#d0a151") +
    fieldLines("goldArea", "#f2d594", 13, 125);
  art += cloth(right, "#9dac77") + fieldLines("hillArea", "#d5c997", 17, -120);
  art += cloth(front, "#bc7958") + fieldLines("frontArea", "#e4bc8e", 14, -195);
  art +=
    cloth("M-15 388q92-48 200-53 40 28 79 66H-15Z", "#627e5c") +
    seam("M-6 382q80-38 175-43", "#d4cda6", 2);
  for (const [x, y, s, p] of [
    [22, 219, 0.7, 1],
    [44, 216, 0.9, 1],
    [65, 214, 0.55, 1],
    [4, 222, 1, 1],
    [97, 194, 0.36, 0],
    [114, 194, 0.38, 0],
    [199, 201, 0.37, 1],
    [215, 203, 0.48, 1],
    [485, 202, 0.65, 0],
    [521, 200, 0.55, 0],
    [550, 198, 0.65, 1],
    [578, 196, 0.8, 1],
    [604, 194, 0.53, 1],
    [641, 200, 0.8, 1],
  ])
    art += tree(x, y, s, p ? "#42654e" : "#54775b", !!p);
  art +=
    house(108, 235, 0.73, "#a55944") +
    house(151, 230, 0.58, "#b6704d") +
    house(435, 231, 0.61, "#a45840") +
    tree(178, 230, 0.7, "#557757") +
    tree(413, 227, 0.52, "#476b51", true);
  art +=
    tree(548, 296, 1, "#42674c", true) +
    tree(574, 300, 1.26, "#365943", true) +
    tree(604, 306, 0.79, "#4e7253", true) +
    tree(628, 303, 1.1, "#43634a", true);
  art +=
    tree(33, 324, 0.9, "#496749") +
    tree(65, 316, 1.2, "#416144") +
    tree(87, 322, 0.64, "#627b51") +
    sprigs(15, 370, 9, 0.95, "#d4c58a") +
    sprigs(430, 343, 7, 0.8, "#e1ba91");
  art +=
    '<rect width="648" height="390" fill="url(#weave)"/><rect width="648" height="390" opacity=".085" filter="url(#fiber)" style="mix-blend-mode:multiply"/>';
  return (
    '<svg class="landscape" viewBox="0 0 ' +
    w +
    " " +
    h +
    '" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Лоскутное панно с горами, рекой и деревней">' +
    art +
    "</svg>"
  );
}
export function patchArt(key: string) {
  const sets: Record<string, string[]> = {
    daily: ["#cfa95f", "#876c3b", "#f4e4b7"],
    chest: ["#899b79", "#516c55", "#e9dcb6"],
    atlas: ["#c58670", "#945e50", "#f3d8b6"],
  };
  const [base, dark, light] = sets[key];
  const emblem =
    key === "daily"
      ? '<rect x="19" y="19" width="35" height="32" fill="#e9d8a6" stroke="' +
        dark +
        '" stroke-width="2"/>' +
        shape("M18 18h37v9H18Z", dark) +
        '<path d="M27 14v10m19-10v10" stroke="' +
        light +
        '" stroke-width="3"/>' +
        shape("m36 30 3 4 5 2-5 2-3 5-2-5-5-2 5-2Z", dark)
      : key === "chest"
        ? '<g transform="rotate(-17 36 36)">' +
          shape("M24 17h24v7H24Zm1 26h23v8H25Z", "#695c42") +
          shape("M28 23h17v21H28Z", "#e6cb95") +
          seam(
            "m29 26 15 3m-15 1 15 3m-15 1 15 3m-15 1 15 3",
            dark,
            1.8,
            "20 0",
          ) +
          '</g><path d="M36 50q16 13 23 0" fill="none" stroke="' +
          dark +
          '" stroke-width="2"/>'
        : shape("M15 22q10-7 20 0 11-7 22-1v29q-12-4-22 2-9-6-20-1Z", dark) +
          shape(
            "M17 18q10-4 18 2v28q-8-6-18-3Zm20 2q8-6 18-3v28q-11-2-18 3Z",
            light,
          ) +
          seam("m19 25 12 2m-12 3 12 2m9-7 10-3m-10 9 10-3", dark, 1, "12 0");
  return (
    '<svg class="patch-art" aria-hidden="true" viewBox="0 0 72 66"><g transform="rotate(-6 36 33)"><path d="M5 6 65 4 67 59 7 62Z" fill="' +
    base +
    '"/>' +
    seam("M9 10 61 8 63 55 11 58Z", light, 1.3, "3 2") +
    emblem +
    "</g></svg>"
  );
}
