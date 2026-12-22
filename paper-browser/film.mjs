import { mkdtemp, writeFile, rm, rename } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
const work = await mkdtemp(join(tmpdir(), "paper-film-"));
const audioOnly = process.argv.includes("--audio-only");
const video = audioOnly ? "Paper-Browser.mp4" : join(work, "video.mp4");
const pcm = join(work, "mix.raw");
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "vite";
const server = await createServer({ server: { port: 5192 } });
await server.listen();
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
p.on("pageerror", console.error);
await p.goto(server.resolvedUrls.local[0] + "?film");
await p.waitForFunction(() =>
  window.take?.pages.slice(0, 3).every((p) => p.img.naturalWidth),
);
await p.evaluate(async () => {
  await window.take.sounds.start();
  window.take.prop();
  const cursor = document.createElement("div");
  cursor.id = "cursor";
  document.body.append(cursor);
  cursor.style.cssText =
    "position:fixed;z-index:10;top:-1px;left:-1px;filter:drop-shadow(1px 2px 2px #0005)";
  cursor.innerHTML =
    '<svg width="27" height="32" viewBox="0 0 27 32"><path fill="#151515" stroke="white" stroke-width="1.7" stroke-linejoin="round" d="M1 1L2 26L9 20L14 31L20 28L14 18L25 18Z"/></svg>';
});
const enc =
  !audioOnly &&
  spawn(
    "ffmpeg",
    [
      "-loglevel",
      "error",
      "-y",
      "-f",
      "image2pipe",
      "-framerate",
      "60",
      "-i",
      "-",
      "-an",
      "-c:v",
      "libx264",
      "-preset",
      "fast",
      "-pix_fmt",
      "yuv420p",
      "-crf",
      "16",
      "-movflags",
      "+faststart",
      video,
    ],
    { stdio: ["pipe", "inherit", "inherit"] },
  );
const keys = [
  [0, 908, 560],
  [51, 1158, 733],
  [58, 1158, 733],
  [115, 1016, 614],
  [195, 817, 461],
  [240, 817, 461],
  [268, 501, 401],
  [299, 480, 415],
  [365, 534, 452],
  [433, 534, 452],
  [456, 448, 505],
  [474, 963, 744],
  [520, 997, 705],
  [620, 1156, 731],
  [659, 1095, 681],
];
for (let i = 0; i < 660; i++) {
  let j = keys.findIndex((k) => k[0] >= i) || 1;
  const [a, x, y] = keys[j - 1],
    [b, u, v] = keys[j],
    t = (i - a) / (b - a),
    f = t * t * (3 - 2 * t);
  await p.evaluate(
    ([i, x, y, skip]) => {
      const s = window.take;
      document
        .querySelector(".right")
        .classList.toggle("near", (i > 40 && i < 65) || i > 600);
      document.querySelector("#cursor").style.transform =
        "translate(" + x + "px," + y + "px)";
      if (i < 36)
        s.pages[0].f.contentWindow.scrollTo(
          0,
          Math.round(8 * (1 - Math.cos((i / 35) * Math.PI))),
        );
      if ([58, 365, 620].includes(i)) s.press(x, y);
      s.move(x, y);
      if ([299, 468].includes(i)) s.release();
      s.draw(1 / 60, skip);
      if (
        (i === 268 && s.objects.length !== 2) ||
        (i === 433 && s.objects[1].ball !== 1)
      )
        throw Error("Missed gesture " + i);
    },
    [i, x + (u - x) * f, y + (v - y) * f, audioOnly && i !== 364 && i !== 619],
  );
  if (i >= 470 && i % 15 === 0)
    console.log(
      i,
      await p.evaluate(() =>
        window.take.objects.map((o) => [
          Math.round(o.x + 270),
          Math.round(o.y + 199),
          Math.round(o.z),
        ]),
      ),
    );
  if (!enc) continue;
  const frame = await p.screenshot({ type: "jpeg", quality: 95 });
  if (!enc.stdin.write(frame)) await once(enc.stdin, "drain");
  if (i % 60 === 0) console.log(i);
}
if (enc) {
  enc.stdin.end();
  if ((await once(enc, "exit"))[0]) throw Error("Video encode failed");
}
await writeFile(
  pcm,
  Buffer.from(await p.evaluate(() => window.take.sounds.mix()), "base64"),
);
await browser.close();
await server.close();
const output = "Paper-Browser.mixed.mp4";
const mux = spawn(
  "ffmpeg",
  [
    "-loglevel",
    "error",
    "-y",
    "-i",
    video,
    "-f",
    "s16le",
    "-ar",
    "48000",
    "-ac",
    "2",
    "-i",
    pcm,
    "-map",
    "0:v:0",
    "-map",
    "1:a:0",
    "-c:v",
    "copy",
    "-c:a",
    "aac",
    "-b:a",
    "192k",
    "-movflags",
    "+faststart",
    output,
  ],
  { stdio: "inherit" },
);
if ((await once(mux, "exit"))[0]) throw Error("Audio mix failed");
await rename(output, "Paper-Browser.mp4");
await rm(work, { recursive: true });
