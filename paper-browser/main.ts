import wikipedia from "./start-wikipedia.json";
import apple from "./start-apple.json";
import github from "./start-github.json";
import { errorPrint } from "./error-page";
import { seamProgress } from "./tear";
import { PaperSound } from "./sound";
import { bounce, radius, rise, launch } from "./bounce";
import { render } from "./light";
import "./style.css";
import { page, names } from "./pages";
import {
  Paper,
  scene,
  camera,
  renderer,
  layout,
  W,
  H,
  X,
  Y,
  clamp,
} from "./paper";
import {
  Raycaster,
  Vector2,
  CanvasTexture,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
} from "three";
const $ = <T extends HTMLElement = HTMLElement>(s: string) =>
  document.querySelector<T>(s)!;
const film = location.search.includes("film");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const crunchSeconds = 0.8;
document.body.classList.toggle("film", film);
layout();
const address = $<HTMLInputElement>("#location");
type Snapshot = {
  failure?: string;
  embeddable: boolean;
  img: HTMLImageElement;
  links: {
    x: number;
    y: number;
    w: number;
    h: number;
    href: string;
    label: string;
  }[];
};
type Visit = {
  page: number;
  address: string;
  url?: string;
  snapshot?: Snapshot;
};
const starters = [
  { ...wikipedia, name: "Wikipedia", height: 2274 },
  { ...apple, name: "Apple", height: 7200 },
  { ...github, name: "GitHub", height: 7200 },
];
const first =
  film || new URLSearchParams(location.search).has("field") ? 0 : names.length;
const starter = (page: number) => starters[page - names.length];
const entry = (page: number): Visit => ({
  page,
  address: starter(page)?.url ?? "field.press/" + names[page],
});
let current = first,
  history = [entry(first)],
  index = 0,
  seed = 1;
const sounds = new PaperSound(film, () => clock);
const pages = names.map((name, i) => {
  const f = document.createElement("iframe"),
    img = new Image(),
    svg = page(i);
  img.src = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  f.title = name;
  $("section").append(f);
  const doc = f.contentDocument!;
  doc.open();
  doc.write(
    `<!doctype html><style>*{margin:0;scrollbar-width:none}svg{width:100%;height:auto;display:block}a:hover{text-decoration:underline;fill:#ad3618}</style>${svg}`,
  );
  doc.close();
  doc.addEventListener("click", (e) => {
    const link = (e.target as Element).closest("a");
    if (link) {
      e.preventDefault();
      navigate(names.indexOf(link.getAttribute("href")!.slice(1)));
    }
  });
  doc.addEventListener("keydown", key);
  return { f, img };
});
function websiteFrame(title: string) {
  const frame = document.createElement("iframe");
  frame.title = title;
  $("section").append(frame);
  const remoteDoc = frame.contentDocument!;
  remoteDoc.open();
  remoteDoc.write(
    "<!doctype html><style>*{margin:0;scrollbar-width:none}img{width:100%;display:block}button:hover,button:focus-visible{outline:2px solid #1545b4;outline-offset:3px}button:active{box-shadow:inset 0 3px 6px #0004}a{position:absolute}a:hover{background:#558bff16;outline:1px solid #558bff55}</style><body>",
  );
  remoteDoc.close();
  remoteDoc.addEventListener("keydown", key);

  return frame;
}
for (const site of starters) {
  const f = websiteFrame(site.name);
  const img = new Image(1800, site.height);
  img.src = "/start/" + site.name.toLowerCase() + ".jpg";
  const preview = f.contentDocument!.createElement("img");
  preview.src = img.src;
  preview.alt = site.name;
  f.contentDocument!.body.append(preview);
  pages.push({ f, img });
}
const external = pages.length;
pages.push({ f: websiteFrame("Website snapshot"), img: new Image() });
const mode = $<HTMLButtonElement>("#mode");
let closeWebsite = () => {};
function displaySnapshot(snapshot: Snapshot) {
  const frame = pages[current].f;
  const remoteDoc = frame.contentDocument!;
  const { img, links } = snapshot;
  pages[current].img = img;
  const visual = remoteDoc.createElement("img");
  visual.src = img.src;
  visual.draggable = false;
  visual.alt = history[index].address;
  const layer = remoteDoc.createElement("div");
  layer.style.position = "relative";
  layer.append(visual);
  if (snapshot.failure) {
    visual.alt = "This page fell apart. " + snapshot.failure;
    const retry = remoteDoc.createElement("button");
    retry.setAttribute("aria-label", "Try again");
    retry.style.cssText =
      "position:absolute;left:41.22%;top:69.05%;width:17.56%;height:8.8%;border:0;border-radius:99px;background:transparent;cursor:pointer";
    retry.onclick = () => {
      if (!pending) void openSite(history[index].url!, index);
    };
    layer.append(retry);
    remoteDoc.body.replaceChildren(layer);
    closeWebsite = () => remoteDoc.body.replaceChildren();
    return;
  }
  for (const link of links) {
    const a = remoteDoc.createElement("a");
    a.href = link.href;
    a.setAttribute("aria-label", link.label);
    a.style.cssText =
      "left:" +
      link.x / 9 +
      "%;width:" +
      link.w / 9 +
      "%;top:" +
      (link.y * 200) / img.height +
      "%;height:" +
      (link.h * 200) / img.height +
      "%";
    a.onclick = (e) => {
      e.preventDefault();
      void openSite(link.href);
    };
    layer.append(a);
  }
  layer.style.overflow = "hidden";
  remoteDoc.body.replaceChildren(layer);
  const url = starter(current)?.url ?? history[index].url!;
  let live: HTMLIFrameElement | undefined;
  let timer: number;
  function resizeLive() {
    if (live) live.style.transform = "scale(" + layer.clientWidth / 900 + ")";
  }
  function removeLive() {
    clearTimeout(timer);
    live?.remove();
    live = undefined;
  }
  function setMode(label: string, hint: string) {
    mode.hidden = !snapshot.embeddable;
    mode.disabled = !snapshot.embeddable;
    mode.dataset.mode = label;
    mode.title = hint;
    mode.setAttribute("aria-label", hint);
  }
  function still() {
    removeLive();
    setMode(
      "Snapshot",
      snapshot.embeddable ? "Try live view" : "This page restricts embedding",
    );
  }
  function embed() {
    const site = remoteDoc.createElement("iframe");
    live = site;
    site.title = "Live website";
    site.sandbox.add("allow-scripts");
    // Let sites use their own temporary storage only in credentialless frames.
    if ("credentialless" in site) {
      site.setAttribute("credentialless", "");
      site.sandbox.add("allow-same-origin");
    }
    site.referrerPolicy = "no-referrer";
    site.setAttribute("scrolling", "no");
    // Let the host own scrolling, so the texture crop follows the viewport.
    site.style.cssText =
      "position:absolute;left:0;top:0;width:900px;height:" +
      img.naturalHeight / 2 +
      "px;border:0;transform-origin:0 0;visibility:hidden";
    resizeLive();
    setMode("Loading", "Keep the printed page");
    timer = window.setTimeout(still, 8500);
    site.onerror = () => {
      if (live === site) still();
    };
    let loaded = false;
    site.onload = () => {
      if (live !== site) return;
      if (loaded) {
        still();
        statusLine.textContent =
          "Live page changed. Follow a snapshot link to load new paper.";
        return;
      }
      loaded = true;
      clearTimeout(timer);
      site.style.visibility = "visible";
      setMode("Live", "Preview the page used for tearing");
    };
    site.src = url;
    // Captured links stay above the frame and route through paper history.
    visual.after(site);
  }
  mode.onclick = () => (live ? still() : embed());
  frame.contentWindow!.addEventListener("resize", resizeLive);
  closeWebsite = () => {
    removeLive();
    frame.contentWindow!.removeEventListener("resize", resizeLive);
    if (current === external) remoteDoc.body.replaceChildren();
    delete mode.dataset.mode;
    mode.onclick = null;
    mode.hidden = true;
  };
  // Starter pages should be readable even if the sandbox blocks site storage.
  const autoLive = current === external || "credentialless" in frame;
  if (snapshot.embeddable && autoLive) embed();
  else still();
}
function nextPage() {
  if (current < names.length) return (current + 1) % names.length;
  const i =
    current === external
      ? starters.findIndex((site) => site.url === history[index].url)
      : current - names.length;
  return i < 0 ? first : names.length + ((i + 1) % starters.length);
}
function show(n: number) {
  pages.forEach(
    ({ f }, i) => (f.style.visibility = i === n ? "visible" : "hidden"),
  );
}
let sheet: Paper | undefined,
  objects: Paper[] = [],
  held: Paper | undefined;
// Keep the binding above flat paper, below lifted folds and loose sheets.
const strip = document.createElement("canvas");
strip.width = 1800;
strip.height = 48;
const ink = strip.getContext("2d")!;
ink.scale(2, 2);
const binding = new CanvasTexture(strip);
binding.colorSpace = SRGBColorSpace;
const fringe = new Mesh(
  new PlaneGeometry(1, 1),
  new MeshBasicMaterial({ map: binding, transparent: true, depthWrite: false }),
);
fringe.renderOrder = 1;
fringe.visible = false;
type Remnant = { outline: Path2D; threads: Path2D };
const remnants: Remnant[] = [];
function fibers(p?: Paper) {
  ink.clearRect(0, 0, 900, 24);
  fringe.visible = !!p;
  if (!p) {
    remnants.length = 0;
    return;
  }
  const n = p.damage;
  const dir = p.side;
  let path = "",
    threads = "";
  for (let j = 0; j <= n * 2; j++) {
    const u = dir > 0 ? 96 - j : j,
      xx = (u * 900) / 96,
      yy = 4 - p.edge[u];
    if (j) {
      const prev = 4 - p.edge[u + dir];
      for (let m = 1; m < 6; m++) {
        const h =
          prev + ((yy - prev) * m) / 6 + Math.sin(j * 42 + m * 169) * 0.95;
        path += "L" + (xx + dir * 9.375 * (1 - m / 6)) + " " + h;
      }
    }
    path += "L" + xx + " " + yy;
    if (j % 3 === 1)
      threads +=
        "M" +
        xx +
        " " +
        yy +
        "l" +
        Math.sin(j) * 1.4 +
        " " +
        (1.6 + Math.cos(j * 3) * 1.3);
    if (j > n * 2 - 6 && j < n * 2 && n < 48)
      threads +=
        "M" +
        xx +
        " " +
        yy +
        "q-1 2 " +
        -dir * (n * 2 - j) * 0.72 +
        " " +
        (4 + (n * 2 - j) * 0.95);
  }
  const fresh = {
    outline: new Path2D("M" + (dir > 0 ? 900 : 0) + " 0" + path + "V0Z"),
    threads: new Path2D(threads),
  };
  const layers = [...remnants, fresh].slice(-4);
  layers.forEach(({ outline, threads }, i) => {
    ink.save();
    ink.translate(0, (layers.length - 1 - i) * 2);
    ink.shadowColor = "#4f341c55";
    ink.shadowBlur = 3;
    ink.shadowOffsetY = 2;
    ink.fillStyle = "#fffdf4";
    ink.fill(outline);
    ink.strokeStyle = "#eee9d7";
    ink.lineWidth = 0.85;
    ink.stroke(threads);
    ink.restore();
  });
  if (n === 48) {
    remnants.push(fresh);
    if (remnants.length > 3) remnants.shift();
  }
  binding.needsUpdate = true;
}
let initialDamage = 0;
let startX = 0,
  startY = 0,
  x = 0,
  y = 0,
  baseX = 0,
  baseY = 0,
  age = 0,
  canPinch = false,
  clock = 0;
let samples: number[][] = [],
  pointer = -1,
  hinted = false;
const statusLine = $("output");
let pending: AbortController | undefined;
function cancelLoad() {
  pending?.abort();
  pending = undefined;
  $("#address").removeAttribute("aria-busy");
  statusLine.textContent = "";
}
function navigate(n: number, push = true, visit = entry(n)) {
  if (sheet || n < 0 || n > external) return;
  cancelLoad();
  if (push) {
    history.splice(++index);
    history.push(visit);
  }
  closeWebsite();
  closeWebsite = () => {};
  current = n;
  const site = starter(n);
  if (site)
    displaySnapshot({
      img: pages[n].img,
      links: site.links,
      embeddable: site.embeddable,
    });
  if (n === external) displaySnapshot(history[index].snapshot!);
  show(n);
  pages[n].f.contentWindow!.scrollTo(0, 0);
  address.value = history[index].address;
  $<HTMLButtonElement>("#back").disabled = !index;
  $<HTMLButtonElement>("#forward").disabled = index === history.length - 1;
}
async function openSite(url: string, replaceAt?: number) {
  if (sheet) {
    statusLine.textContent = "Finish the tear or press R to reset first.";
    return;
  }
  cancelLoad();
  const request = (pending = new AbortController());
  address.value = url;
  $("#address").setAttribute("aria-busy", "true");
  const img = new Image();
  let visit: Visit;
  let reason = "We couldn’t load this site. Check the address or try again.";
  try {
    const response = await fetch("/__paper/capture", {
      method: "POST",
      headers: { "X-Paper": "capture" },
      body: url,
      signal: request.signal,
    });
    if (!response.headers.get("content-type")?.includes("application/json")) {
      reason = "Run the local preview to load websites.";
      throw Error();
    }
    const data = await response.json();
    if (!response.ok) {
      if (response.status === 400)
        reason = "Enter a public HTTP or HTTPS address to load a page.";
      if (response.status === 429)
        reason = "Another page is still loading. Try again in a moment.";
      throw Error();
    }

    img.src = "data:image/jpeg;base64," + data.image;
    await img.decode();
    if (request.signal.aborted) return;
    visit = {
      page: external,
      address: data.url,
      url: data.url,
      snapshot: { embeddable: data.embeddable, img, links: data.links },
    };
  } catch {
    if (request.signal.aborted) return;
    img.src = errorPrint(reason);
    await img.decode();
    if (request.signal.aborted) return;
    visit = {
      page: external,
      address: url,
      url,
      snapshot: { img, links: [], embeddable: false, failure: reason },
    };
  }
  if (replaceAt !== undefined) {
    index = replaceAt;
    history[index] = visit;
  }
  navigate(external, replaceAt === undefined, visit);
  // Keep a small decoded history. Older captures are fetched again on demand.
  history.forEach((v, i) => {
    if (Math.abs(i - index) > 3) delete v.snapshot;
  });
}
function restore(i: number) {
  const visit = history[i];
  if (!visit || sheet) return;
  if (visit.url && !visit.snapshot) return void openSite(visit.url, i);
  index = i;
  navigate(visit.page, false);
}
navigate(first, false);
address.addEventListener("focus", () => {
  cancelLoad();
  address.select();
});
address.addEventListener("blur", () => {
  history[index].address = address.value;
  address.scrollLeft = 0;
});
address.addEventListener("keydown", (e) => {
  if (e.isComposing) return;
  if (e.key === "Escape") {
    e.preventDefault();
    address.value = history[index].address;
    address.blur();
  } else if (e.key === "Enter") {
    e.preventDefault();
    const path = address.value
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/\/$/, "");
    const target = names.findIndex(
      (name) => path === "field.press/" + name || path === "/" + name,
    );
    const raw = address.value.trim();
    const website =
      /^https?:\/\//i.test(raw) ||
      /^[^\s/:]+\.[^\s/:]+(?::\d+)?(?:[/?#]|$)/.test(raw);
    if (target >= 0 || website) {
      address.value = history[index].address;
      address.blur();
      if (sheet) {
        statusLine.textContent = "Finish the tear or press R to reset first.";
        return;
      }
      if (target >= 0) navigate(target);
      else void openSite(/^https?:\/\//i.test(raw) ? raw : "https://" + raw);
    } else address.blur();
  }
});
$("#back").onclick = () => {
  restore(index - 1);
};
$("#forward").onclick = () => {
  restore(index + 1);
};
$("#next").onclick = () => navigate(nextPage());
$("#reload").onclick = () => {
  const url = starter(current)?.url ?? history[index].url;
  if (url) void openSite(url, index);
  else navigate(current, false);
};
$("#sound").onclick = () => {
  const muted = sounds.toggle();
  $("#sound").title = muted ? "Unmute sound" : "Mute sound";
  $("#waves").setAttribute(
    "d",
    muted ? "M12 7l5 5m0-5-5 5" : "M12 6q3 3 0 6M14 3q5 6 0 12",
  );
};
function clearSheet() {
  sheet?.dispose();
  sheet = undefined;
  show(current);
  document.body.classList.remove("torn");
  pages.forEach(({ f }) => (f.style.pointerEvents = ""));
}
function reset() {
  dirty = true;
  release(true);
  clearSheet();
  fibers();
  objects.forEach((p) => p.dispose());
  objects = [];
  index = 0;
  history = [entry(first)];
  seed = 1;
  navigate(first, false);
  $("aside").style.opacity = "0";
}
$("#reset").onclick = reset;
function key(e: KeyboardEvent) {
  if (e.target === address) return;
  if (e.code === "KeyR" && !e.metaKey && !e.ctrlKey) reset();
  if (e.code === "Escape") {
    cancelLoad();
    address.value = history[index].address;
    release(true);
  }
  if (e.code === "Space" && held) {
    e.preventDefault();
    crush();
  }
}
window.addEventListener("keydown", key);
const ray = new Raycaster();
function hit(x: number, y: number) {
  ray.setFromCamera(
    new Vector2((2 * x) / innerWidth - 1, 1 - (2 * y) / innerHeight),
    camera,
  );
  return objects
    .slice()
    .reverse()
    .find((p) => !p.crushing && ray.intersectObject(p.mesh).length);
}
const handleSize = 64;
function corner(cx: number, cy: number) {
  if (cy < Y + H - handleSize || cy > Y + H + 10) return 0;
  if (cx >= X - 10 && cx <= X + handleSize) return -1;
  if (cx >= X + W - handleSize && cx <= X + W + 10) return 1;
  return 0;
}
let suppressClick = false;
function press(cx: number, cy: number, time = clock) {
  if (held) return;
  const obj = hit(cx, cy);
  if (obj) {
    held = obj;
    objects.splice(objects.indexOf(obj), 1);
    objects.push(obj);
    obj.anchorX = cx - X - obj.x;
    obj.anchorY = cy - Y - obj.y;
    baseX = obj.x;
    baseY = obj.y;
    canPinch = !obj.ball;
    obj.y -= obj.z * rise;
    baseY = obj.y;
    obj.vx = obj.vy = obj.spin = obj.vz = obj.z = 0;
  } else {
    if (!sheet) {
      if (!corner(cx, cy)) return;
      if (pending || statusLine.textContent) {
        cancelLoad();
        address.value = history[index].address;
      }
      const { img, f } = pages[current];
      if (!img.naturalWidth) return;
      const offset = (f.contentWindow!.scrollY * 900) / W;
      sheet = new Paper(cx > X + W / 2 ? 1 : -1, img, offset, ++seed);
      sheet.gx = clamp(cx - X, 0, W);
      sheet.gy = clamp(cy - Y, 0, H);
    } else if (!ray.intersectObject(sheet.mesh).length) {
      // The loose tip moves when released. Keep its original handle reachable.
      const corner = X + (sheet.side > 0 ? W : 0);
      if (!sheet.damage || Math.hypot(cx - corner, cy - Y - H) > 68) return;
    }
    initialDamage = sheet.damage;
    held = sheet;
    baseX = sheet.dx;
    baseY = sheet.dy;
    canPinch = false;
  }
  age = 0;
  startX = x = cx;
  startY = y = cy;
  samples = [[time, x, y]];
  document.body.classList.add("busy");
  sounds.grip(x, held.ball);
}
function move(cx: number, cy: number, time = clock) {
  const p = held;
  if (!p) return;
  const lastX = x,
    lastY = y;
  x = cx;
  y = cy;
  if (time - samples.at(-1)![0] > 0.08)
    samples = [[time - 0.016, lastX, lastY]];
  samples.push([time, x, y]);
  while (samples.length > 2 && time - samples[1][0] > 0.08) samples.shift();
  const dx = x - startX,
    dy = y - startY;
  if (Math.hypot(dx, dy) > 7) canPinch = false;
  if (p.loose) {
    if (!p.ball && !p.crushing) {
      sounds.bend(x, Math.hypot(cx - lastX, cy - lastY));
      p.dragX = clamp(p.dragX + (cx - lastX) * 0.48, -W * 0.064, W * 0.064);
      p.dragY = clamp(p.dragY + (cy - lastY) * 0.48, -W * 0.064, W * 0.064);
    }
    p.x = baseX + dx;
    p.y = baseY + dy;
    return;
  }
  if (!p.damage && !p.tx && !p.ty && Math.hypot(dx, dy) < 5) return;
  if (!document.body.classList.contains("torn")) {
    document.body.classList.add("torn");
    pages[nextPage()].f.contentWindow!.scrollTo(0, 0);
    show(nextPage());
    pages.forEach(({ f }) => (f.style.pointerEvents = "none"));
  }
  p.tx = p.dx = baseX + dx;
  p.ty = p.dy = baseY + dy;
  const damage = seamProgress(
    initialDamage,
    p.side,
    dx,
    dy,
    W,
    H,
    innerHeight - startY,
  );
  if (!damage) sounds.bend(x, Math.hypot(cx - lastX, cy - lastY));
  if (damage > p.damage) {
    sounds.tear(
      damage,
      damage - p.damage,
      X + W * (p.side > 0 ? 1 - damage / 48 : damage / 48),
    );
    p.impulse = Math.min(32, p.impulse + (damage - p.damage) * 4);
    p.damage = damage;
    fibers(p);
    if (damage === 48) {
      // Carry the downward displacement into desk coordinates so the
      // corner remains under the pointer through the final break.
      p.loose = true;
      p.y = Math.max(0, p.dy);
      p.dy -= p.y;
      p.wave = 38;
      p.anchorX = x - X;
      p.anchorY = y - Y - p.y;
      // Detaching keeps the existing stack intact. A fresh grip raises the sheet.
      objects.unshift(p);
      sheet = undefined;
      baseX = 0;
      baseY = p.y;
      startX = x;
      startY = y;
      clearSheet();
      navigate(nextPage());

      if (objects.length > 6) {
        const old =
          objects.find((o) => o !== p && Math.hypot(o.vx, o.vy) < 5) ??
          objects.at(-1)!;
        objects.splice(objects.indexOf(old), 1);
        old.dispose();
      }
      if (!hinted) {
        hinted = true;
        $("aside").style.opacity = "1";
        setTimeout(() => ($("aside").style.opacity = "0"), 2500);
      }
    }
  }
}
function crush() {
  const p = held;
  if (!p?.loose || p.ball || p.crushing) return;
  p.pivotX = x - X - p.x;
  p.pivotY = y - Y - p.y;
  p.crunch.begin(
    p.geo.attributes.position.array as Float32Array,
    W,
    p.pivotX,
    p.pivotY,
  );
  p.crushing = true;
  canPinch = false;
  sounds.crush(0, x);
}
function release(cancel = false) {
  const p = held;
  if (!p) return;
  dirty = true;
  held = undefined;
  document.body.classList.remove("busy");
  if (pointer >= 0 && document.body.hasPointerCapture(pointer))
    document.body.releasePointerCapture(pointer);
  pointer = -1;
  if (
    !cancel &&
    !p.crushing &&
    !p.ball &&
    (p.loose || Math.hypot(p.dx, p.dy) > 20)
  )
    sounds.settle(x);
  if (!p.loose) {
    p.tx = p.damage ? p.dx * 0.78 : 0;
    p.ty = p.damage ? p.dy * 0.78 : 0;
    if (!p.damage && !p.dx && !p.dy) clearSheet();
    return;
  }
  const [t, ox, oy] = samples[0];
  const factor = cancel
    ? 0
    : Math.min(
        1 / Math.max(0.016, samples.at(-1)![0] - t),
        3200 / (Math.hypot(x - ox, y - oy) || 1),
      );
  p.vx = (x - ox) * factor;
  p.vy = (y - oy) * factor;
  if (p.ball === 1 || p.crushing) {
    p.vz = launch(Math.hypot(p.vx, p.vy), W);
    p.spin =
      p.vx * 0.007 -
      p.vy * 0.002 +
      ((x - X - p.x) * p.vy - (y - Y - p.y) * p.vx) * 0.0001;
  }
}
function input(doc: Document, frame = false) {
  const point = (e: MouseEvent): [number, number] => [
    e.clientX + (frame ? X : 0),
    e.clientY + (frame ? Y : 0),
  ];
  doc.addEventListener(
    "click",
    (e) => {
      if (suppressClick && e.detail > 0) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
      suppressClick = false;
    },
    true,
  );
  doc.addEventListener(
    "pointerdown",
    (e) => {
      suppressClick = false;
      if (e.button || !e.isPrimary || held || e.target === address) return;
      const [cx, cy] = point(e);
      press(cx, cy, e.timeStamp / 1000);
      if (!held) return;
      address.blur();
      e.preventDefault();
      suppressClick = true;
      pointer = e.pointerId;
      // WebKit may reject cross-document capture when starting on an iframe.
      // The busy layer also routes movement to the parent while dragging.
      try {
        document.body.setPointerCapture(pointer);
      } catch (error) {
        if (!(error instanceof DOMException)) throw error;
      }
    },
    true,
  );
  doc.addEventListener("pointermove", (e) => {
    if (held) {
      if (e.pointerId === pointer) move(...point(e), e.timeStamp / 1000);
    } else {
      const [cx, cy] = point(e);
      const hover =
        hit(cx, cy) ||
        (!sheet && corner(cx, cy)) ||
        (sheet &&
          (ray.intersectObject(sheet.mesh).length ||
            Math.hypot(cx - X - (sheet.side > 0 ? W : 0), cy - Y - H) < 68));
      doc.body.style.cursor = hover ? "grab" : "";
    }
  });
  doc.addEventListener("pointerup", (e) => {
    if (!held || pointer !== e.pointerId) return;
    move(...point(e), e.timeStamp / 1000);
    release();
  });
  doc.addEventListener("pointercancel", (e) => {
    if (e.pointerId === pointer) release(true);
  });
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) release(true);
});
document.body.addEventListener("lostpointercapture", (e) => {
  if (e.pointerId === pointer) release(true);
});
input(document);
pages.forEach(({ f }) => input(f.contentDocument!, true));
window.addEventListener("blur", () => {
  release(true);
});
window.addEventListener("resize", () => {
  dirty = true;
  release(true);
  const old = W;
  layout();

  for (const p of [...objects, ...(sheet ? [sheet] : [])]) {
    p.frozen = false;
    p.solver.active = false;
    const scale = W / old;
    p.x *= scale;
    p.y *= scale;
    p.dx *= scale;
    p.dy *= scale;
    p.tx *= scale;
    p.ty *= scale;
    p.gx *= scale;
    p.gy *= scale;
    p.pivotX *= scale;
    p.pivotY *= scale;
  }
});
function step(dt: number) {
  clock += dt;
  if (held && canPinch && (age += dt) > 0.22) crush();
  if (sheet) sheet.impulse *= Math.exp(-dt * 16);
  if (sheet && sheet !== held) {
    sheet.dx += (sheet.tx - sheet.dx) * dt * 18;
    sheet.dy += (sheet.ty - sheet.dy) * dt * 18;
    if (!sheet.damage && Math.hypot(sheet.dx, sheet.dy) < 0.5) clearSheet();
  }
  const r = radius * W;
  for (const p of objects) {
    p.phase += dt * 19;
    p.bounce *= Math.exp(-dt * 22);
    p.wave *= Math.exp(-dt * 8);
    p.dragX *= Math.exp(-dt * 11);
    p.dragY *= Math.exp(-dt * 11);
    const goal = p === held && !p.ball ? W * (canPinch ? 0.075 : 0.051) : 0;
    p.liftSpeed += ((goal - p.lift) * 420 - 29 * p.liftSpeed) * dt;
    p.lift += p.liftSpeed * dt;
    if (p.crushing) {
      const prev = p.ball;
      p.ball =
        !film && reduceMotion.matches
          ? 1
          : Math.min(1, p.ball + dt / crunchSeconds);
      for (const [stage, t] of [0.3, 0.61, 0.88].entries())
        if (prev < t && p.ball >= t && (film || !reduceMotion.matches))
          sounds.crush(stage + 1, X + p.x + p.pivotX);
      if (p.ball === 1) {
        p.crushing = false;
        p.x += p.pivotX;
        p.y += p.pivotY;
        if (p === held) {
          baseX = p.x;
          baseY = p.y;
          startX = x;
          startY = y;
        }
      }
    }
    if (p === held) continue;
    const ball = p.ball === 1;
    if (ball) {
      p.tumble(p.vx, p.vy, dt * (p.z > 0 ? 0.51 : 1));
      bounce(p, dt, W, -X, -Y, innerWidth - X, innerHeight - Y, (speed, wall) =>
        sounds.hit(speed, wall, X + p.x),
      );
    }
    if (!ball) {
      const drag = Math.exp(-dt * (p.crushing ? 1.2 : 5));
      p.vx *= drag;
      p.vy *= drag;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (!p.crushing) {
        p.dragX += p.vx * dt * 0.28;
        p.dragY += p.vy * dt * 0.28;
        const relax = 1 - Math.exp(-dt * 5);
        p.x += p.dx * 0.28 * relax;
        p.y += p.dy * 0.28 * relax;
        p.dx *= 1 - relax;
        p.dy *= 1 - relax;
      }
      p.x = clamp(p.x, 80 - X - W, innerWidth - X - 80);
      p.y = clamp(p.y, 80 - Y - H, innerHeight - Y - 80);
      continue;
    }
    for (const b of objects) {
      if (b === p || b.ball !== 1) continue;
      const dx = p.x - b.x,
        dy = p.y - b.y,
        d = Math.hypot(dx, dy) || 0.001;
      const reach = Math.sqrt(Math.max(0, 4 * r * r - (p.z - b.z) ** 2));
      if (d >= reach) continue;
      const nx = dx / d,
        ny = dy / d,
        v = Math.min(0, (p.vx - b.vx) * nx + (p.vy - b.vy) * ny) * 0.78;
      p.x += nx * (reach - d);
      p.y += ny * (reach - d);
      p.vx -= v * nx;
      p.vy -= v * ny;
      if (b !== held) {
        b.vx += v * nx;
        b.vy += v * ny;
      }
      if (v < -50) {
        p.bounce = b.bounce = Math.min(0.11, -v * 0.00035);
        if (b !== held) {
          b.spin += v * 0.006;
          b.vz = Math.max(b.vz, Math.min(395, -v * 0.34));
        }
        p.vz = Math.max(p.vz, Math.min(305, -v * 0.29));
        sounds.hit(-v, false, X + p.x);
      }
    }
  }
}
let elapsed = 0,
  last = performance.now(),
  dirty = true;
function draw(dt: number, skipRender = false) {
  elapsed += dt;
  while (elapsed >= 1 / 120) {
    step(1 / 120);
    elapsed -= 1 / 120;
  }
  if (skipRender || (!dirty && !held && !sheet)) return;
  dirty =
    !!sheet ||
    !!held ||
    objects.some(
      (p) =>
        p.crushing ||
        p.bounce > 0.001 ||
        Math.abs(p.lift) + Math.abs(p.liftSpeed) > 0.1 ||
        Math.hypot(p.vx, p.vy, p.vz) > 0.1 ||
        (!p.ball && Math.hypot(p.dx, p.dy) > 0.1),
    );
  if (sheet) sheet.mesh.visible = document.body.classList.contains("torn");
  sheet?.update(0, dt);
  objects.forEach((p, i) => p.update(i + 1, dt));
  fringe.position.set(X + W / 2, -Y - 12, 3);
  fringe.scale.set(W, 24, 1);
  render(renderer, scene, camera, fringe);
}
function loop(now: number) {
  draw(Math.min(0.06, (now - last) / 1000));
  last = now;
  requestAnimationFrame(loop);
}
if (!film) requestAnimationFrame(loop);
function prop() {
  const ball = new Paper(1, pages[2].img, 0, 44);
  ball.x = 156 - X;
  ball.y = 314 - Y;
  ball.loose = true;
  ball.ball = 1;
  ball.tumble(600, -300, 0.14);
  objects.push(ball);
}
if (film)
  Object.assign(window, {
    take: { sounds, draw, press, move, release, crush, pages, objects, prop },
  });
