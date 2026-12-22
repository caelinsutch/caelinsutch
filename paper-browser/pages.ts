export const names = ["structures", "weather", "classifieds"];
export function random(seed: number) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const rand = random(23);
function print() {
  const canvas = document.createElement("canvas");
  canvas.width = 1000;
  canvas.height = 960;
  const c = canvas.getContext("2d")!;
  c.scale(2, 2);
  function poly(color: string, ...p: number[]) {
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.fill();
  }
  c.fillStyle = "#e2dfd2";
  c.fillRect(0, 0, 500, 480);
  const red = "#ef4722",
    dark = "#34160f";
  poly("#b63119", 0, 233, 142, 182, 220, 235, 220, 480, 0, 480);
  poly(red, 142, 182, 340, 221, 340, 480, 142, 480);
  poly("#f94b22", 173, 106, 385, 27, 385, 480, 173, 480);
  poly("#9b2816", 385, 27, 500, 110, 500, 480, 385, 480);
  poly(dark, 414, 135, 500, 188, 500, 412, 414, 400);
  poly("#cc3518", 435, 180, 500, 218, 500, 412, 435, 400);
  c.fillStyle = "#33140d";
  c.beginPath();
  c.ellipse(279, 184, 63, 76, 0.42, 0, 7);
  c.fill();
  c.save();
  c.clip();
  c.fillStyle = "#93230e";
  c.beginPath();
  c.ellipse(310, 202, 63, 76, 0.42, 0, 7);
  c.fill();
  poly("#dcd9cb", 280, 80, 371, 80, 371, 244, 280, 217);
  c.restore();
  for (let x = 181; x < 385; x += 35)
    for (let y = 119; y < 323; y += 46) {
      let h = y - (x - 173) * 0.35;
      if (Math.hypot(x - 279, h - 184) > 79) {
        c.fillStyle = "#89270c99";
        c.beginPath();
        c.arc(x, h, 1.35, 0, 7);
        c.fill();
      }
    }
  poly("#a92c15", 0, 315, 349, 250, 500, 329, 500, 480, 0, 480);
  poly(red, 0, 315, 349, 250, 349, 480, 0, 480);
  poly(dark, 16, 358, 310, 320, 310, 480, 16, 480);
  poly("#a12913", 16, 358, 126, 391, 126, 480, 16, 480);
  poly("#fc5225", 126, 391, 310, 374, 310, 480, 126, 480);
  poly("#771c0d", 0, 448, 500, 392, 500, 480, 0, 480);
  for (let i = 0; i < 23; i++) {
    let x = 485 - i * 14,
      y = 302 + i * 9;
    poly("#fa5a30", x, y, x + 15, y - 1, x + 77, y + 32, x + 61, y + 35);
    poly("#5d190e", x, y, x + 61, y + 35, x + 61, 530, x, 530);
    poly(red, x + 61, y + 35, x + 77, y + 32, x + 77, 530, x + 61, 530);
  }
  for (const [x, y, s] of [
    [66, 95, 1],
    [99, 74, 0.72],
    [127, 94, 0.52],
    [84, 115, 0.43],
  ]) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    poly("#24201b", -15, -6, -4, -4, 0, 0, 6, -6, 15, -9, 5, -3, 0, 4, -6, -2);
    c.restore();
  }
  const im = c.getImageData(0, 0, 1000, 960);
  for (let i = 0; i < im.data.length; i += 4) {
    let t =
      (rand() + rand() + rand() - 1.5) * (im.data[i + 1] < 100 ? 51 : 18) +
      (rand() < 0.012 ? 90 : 0);
    for (let j = 0; j < 3; j++) im.data[i + j] += t;
  }
  c.putImageData(im, 0, 0);
  return canvas.toDataURL("image/jpeg", 0.94);
}
const repeat = (n: number, f: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => f(i)).join("");
const text = (x: number, y: number, size: number, s: string, attr = "") =>
  `<text x="${x}" y="${y}" font-size="${size}" ${attr}>${s}</text>`;
const sans = 'font-family="Arial"';
const label = sans + ' font-weight="bold" letter-spacing="1.1"';
const articles = [
  [
    "The Shape",
    "of Silence",
    "ARCHITECTURE",
    "How light, mass, and empty space",
    "give a building its quiet voice.",
    "Elena Marín",
    "The courtyard is empty when we arrive. A band of sunlight cuts the red wall in two, and the only sound comes from a pair of shoes on the gravel behind us. From the street we could see the roof. Here, all we can see is sky.",
    "At the head of the stairs a round opening frames a small piece of the city. Take two steps to the left and the city disappears. The architect spent a week here with a cardboard circle, watching where the afternoon shadows fell.",
    "The walls are thick enough to sit in. We take our coffee there and watch the light move across the floor. By the time we leave, the line has reached the door.",
  ],
  [
    "Coastal",
    "Forecast",
    "WEATHER",
    "A low over the Pacific brings",
    "morning fog and a westerly swell.",
    "Owen Reed",
    "A bank of sea fog has settled over the headlands overnight. Look for the first breaks around noon as dry air arrives from the hills. The outer beaches will stay cool through the afternoon.",
    "The lighthouse keeper records a steady drop in pressure. Offshore, the long swell arriving from the west is visible in the spacing of the white lines beyond the point.",
    "By evening the wind eases. Inland valleys hold on to the warmth of the day while mist gathers in the low ground near the bay.",
  ],
  [
    "Small",
    "Notices",
    "CLASSIFIEDS",
    "Useful things looking for homes,",
    "and the people looking for them.",
    "Field Press",
    "For sale • A black steel road bike with a well worn leather saddle, brass bell and a basket just big enough for a small dog. Collect from the print room on Saturday morning.",
    "Wanted • A place to practice the cello, preferably within cycling distance of the harbor. Happy to trade lessons for the use of a quiet room on Tuesday evenings.",
    "Found • One pair of tortoiseshell glasses in the last row at the Rialto. Ask the projectionist after the early show.",
  ],
];
function art(i: number) {
  if (!i) return `<image width="500" height="480" href="${print()}"/>`;
  if (i === 1)
    return `<rect width="500" height="480" fill="#94c9ec"/><g fill="none" stroke="#215d95">${repeat(21, (n) => `<ellipse transform="rotate(-32 205 215)" cx="205" cy="215" rx="${40 + n * 21}" ry="${28 + n * 15}"/>`)}<path fill="#efeede" d="M319 0L349 50 338 94 365 139 347 151 388 211 366 228 391 230 407 268 398 312 476 409 482 480H500V0Z"/>${repeat(10, (n) => `<path stroke="#fff9" d="M${n * 50} 0v480M0 ${n * 50}h500"/>`)}</g>${text(192, 228, 40, "L", sans)}${text(55, 345, 17, "1016", sans)}${text(325, 259, 14, "●  57°F", sans)}${text(36, 441, 21, "Pacific Ocean", 'font-style="italic"')}`;
  return `<rect width="500" height="480" fill="#ffd74b"/><g stroke="#191917" stroke-width="8" fill="none" transform="rotate(-12 250 246)"><circle cx="119" cy="286" r="85"/><circle cx="379" cy="286" r="85"/><path d="M119 286L182 163 223 286Z M223 286L331 163H182L169 128H133 202M379 286L314 112H368a22 22 0 0 1 0 44"/><circle cx="223" cy="286" r="23"/></g>${text(32, 64, 32, "FOR SALE", label)}${text(353, 425, 50, "$120")}`;
}
export function page(i: number) {
  const [a, b, kicker, l1, l2, author, ...body] = articles[i];
  let y = 676;
  const copy = body
    .map((p) => {
      let line = "",
        s = "";
      for (const w of p.split(" ")) {
        if (line.length + w.length > 59) {
          s += text(155, y, 22, line);
          y += 31;
          line = "";
        }
        line += w + " ";
      }
      s += text(155, y, 22, line);
      y += 55;
      return s;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="${(y + 110) * 2}" viewBox="0 0 900 ${y + 110}" font-family="Times New Roman" fill="#191917">
<rect width="900" height="100%" fill="${["#faf8ef", "#d6eafa", "#ffea88"][i]}"/>
<g transform="translate(55 39)">${repeat(12, (n) => `<rect x="-2.4" y="-17" width="4.8" height="17" transform="rotate(${30 * n})"/>`)}</g>
${text(80, 50, 34, "Field Press", 'font-weight="bold" letter-spacing="-1.7"')}
${["Structures", "Weather", "Classifieds"].map((s, j) => `<a href="#${names[j]}">${text([609, 701, 785][j], 45, 14, s, sans + (j === i ? ' font-weight="bold"' : ""))}</a>`).join("")}
<path stroke="#222" d="M38 75H862"/>
<svg x="390" y="100" width="472" height="453.12" viewBox="0 0 500 480" overflow="hidden">${art(i)}</svg>
<rect x="39" y="135" width="9" height="9" fill="#eb4623"/>${text(58, 144, 11, kicker, label)}
${text(36, 237, 78, a, 'letter-spacing="-4.4"')}${text(36, 310, 78, b, 'letter-spacing="-4.4"')}
${text(40, 369, 21, l1)}${text(40, 397, 21, l2)}
<path stroke="#222" d="M40 444h36"/>${text(40, 477, 14, "By " + author, sans + ' font-weight="bold"')}${text(40, 502, 13, "June 14, 2026   ·   2 min read", sans)}
${text(390, 576, 12, ["Fig. 1     The south courtyard, late afternoon.", "Fig. 2     Surface pressure at noon.", "Fig. 3     A very good bicycle."][i], sans)}
${copy}<path stroke="#222" d="M38 ${y}h824"/><a href="#${names[(i + 1) % 3]}">${text(155, y + 49, 20, "Next   →   " + articles[(i + 1) % 3][2], sans)}</a></svg>`;
}
