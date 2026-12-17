import "./style.css";
const $ = (s) => document.querySelector(s);
const events = [
  [
    "Haldi",
    23,
    "Noon",
    "Come ready for turmeric-stained hands, bright yellow smiles and a little mischief.",
  ],
  [
    "Sangeet",
    23,
    "Evening",
    "Pick a side, learn a step or two, and meet us on the dance floor.",
  ],
  [
    "Sagai",
    24,
    "Morning",
    "Two rings, two families and the first promise of our wedding day.",
  ],
  [
    "Reception",
    24,
    "Evening",
    "Join us for dinner, photographs and the stories we’ll be telling for years.",
  ],
  [
    "Shubh Lagn",
    24,
    "Night",
    "As we take our seven steps around the sacred fire, we ask for your blessings.",
  ],
  ["Padharo Sa!", null, null, "We can’t wait to celebrate with you."],
];
const params = new URLSearchParams(location.search);
const guest = (params.get("guest") || params.get("name") || "")
  .trim()
  .slice(0, 80);
$("#name").value = guest;
if (guest) $("#guest").textContent = "Dear " + guest + ",";
const reduced = matchMedia("(prefers-reduced-motion:reduce)");
const dialog = $("dialog");
// Insert a memory on the way to Haldi, between the two days and before the vows.
const memories = [
  ["Where we began", "Illustrated portrait of Anup and Saloni at their engagement"],
  ["Just us", "Illustrated portrait of Saloni applying haldi to Anup"],
  ["One more dance", "Illustrated portrait of Anup and Saloni dancing at Sangeet"],
];
const route = [...events];
for (const [index, photo] of [
  [4, 2],
  [2, 1],
  [0, 0],
])
  route.splice(index, 0, [memories[photo][0], null, null, null, photo]);
const last = route.length + 1;
document.body.style.height = (last + 1) * 100 + "svh";
const photoFrames = [];
function memory(el, photo, title) {
  el.className = "memory";
  el.innerHTML = '<div class="arch"><img alt=""></div><h2></h2>';
  const img = el.querySelector("img");
  img.alt = memories[photo][1];
  img.src = "/memories/" + (photo + 1) + ".webp";
  el.querySelector("h2").textContent = title;
  photoFrames[photo] = img;
  $("#stops").append(el);
  return el;
}
let previews = [];
function restore() {
  photoFrames.forEach((img, i) => {
    img.src = "/memories/" + (i + 1) + ".webp";
    img.alt = memories[i][1];
  });
  previews.forEach((url) => URL.revokeObjectURL(url));
  previews = [];
  $("#photos").value = "";
  $("details small").textContent = "";
}
$("#restore").onclick = restore;
$("#photos").onchange = async (e) => {
  const files = [...e.target.files].slice(0, 3);
  if (!files.length) return;
  restore();
  for (const file of files) {
    const url = URL.createObjectURL(file);
    const test = new Image();
    test.src = url;
    try {
      await test.decode();
    } catch {
      URL.revokeObjectURL(url);
      continue;
    }
    const img = photoFrames[previews.length];
    img.src = url;
    img.alt = "Anup and Saloni • pre-wedding portrait";
    previews.push(url);
  }
  if (!previews.length) {
    $("details small").textContent = "Try a JPEG, PNG or WebP photo.";
    return;
  }
  dialog.close();
  jump(2);
};
const jump = (p) =>
  window.scrollTo({
    top: (p / last) * (document.documentElement.scrollHeight - innerHeight),
    behavior: reduced.matches ? "instant" : "smooth",
  });
const cards = route.map(([title, date, time, copy, photo], i) => {
  const el = document.createElement("article");
  if (photo !== undefined) return memory(el, photo, title);
  el.innerHTML =
    '<div class="small">' +
    (date ? "✦ &nbsp; " + time + " &nbsp; ✦" : "With love") +
    "</div><h2>" +
    title +
    '</h2><div class="date">' +
    (date ? date + " February 2027" : "Anup & Saloni") +
    "</div><p></p>";
  el.querySelector("p").textContent = copy;
  $("#stops").append(el);
  if (date) {
    const link = document.createElement("button");
    link.innerHTML = title + "<span>" + date + " Feb · " + time + "</span>";
    link.onclick = () => {
      dialog.close();
      jump(i + 2);
    };
    $("#links").append(link);
  }
  return el;
});
$("#menu").onclick = () => dialog.showModal();
$("#copy").onclick = async () => {
  const url = new URL(location.pathname, location.origin);
  const name = $("#name").value.trim();
  if (name) url.searchParams.set("guest", name);
  try {
    await navigator.clipboard.writeText(url.href);
    $("output").textContent = "Link copied!";
  } catch {
    $("output").textContent = url.href;
  }
};
$("#name").oninput = () => ($("output").textContent = "");
for (let i = 0; i < 21; i++) {
  const petal = document.createElement("i");
  petal.style.cssText =
    "left:" +
    ((i * 37) % 100) +
    "%;width:" +
    (6 + (i % 7)) +
    "px;height:" +
    (4 + (i % 4)) +
    "px;animation-duration:" +
    (8 + (i % 6)) +
    "s;animation-delay:-" +
    i * 3.73 +
    "s;opacity:.67";
  $("#petals").append(petal);
}
// A soft, plucked pentatonic refrain. Audio starts only on a guest gesture.
let audio, beat, timer;
$("#music").onclick = async (e) => {
  const button = e.currentTarget;
  if (!audio) {
    audio = new AudioContext();
    beat = 0;
    const play = () => {
      const note = [0, 7, 12, 14, 16, 14, 12, 7, 9, 12, 9, 7, 4, 2, 0, 7][
        beat++ % 16
      ];
      for (const [interval, volume] of [
        [note, 0.055],
        [note + 12, 0.009],
        [-12, 0.023],
      ]) {
        const osc = audio.createOscillator(),
          gain = audio.createGain(),
          now = audio.currentTime;
        osc.frequency.value = 261.63 * 2 ** (interval / 12);
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(volume, now + 0.024);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.95);
        osc.connect(gain).connect(audio.destination);
        osc.start();
        osc.stop(now + 2);
      }
    };
    play();
    timer = setInterval(play, 460);
  } else {
    clearInterval(timer);
    await audio.close();
    audio = null;
  }
  button.setAttribute("aria-pressed", String(!!audio));
  button.setAttribute("aria-label", audio ? "Pause music" : "Play music");
};
const clamp = (n) => Math.max(0, Math.min(1, n));
const smooth = (n) => clamp(n) ** 2 * (3 - 2 * clamp(n));
let drawCar,
  progress = 0,
  target = 0,
  frame;
$("#next").onclick = () =>
  jump(target >= last - 0.35 ? 0 : Math.max(2, Math.floor(target + 0.35) + 1));
function render() {
  frame = 0;
  const p = progress,
    w = document.documentElement.clientWidth,
    h = innerHeight,
    mobile = w / h < 0.8;
  const lift = reduced.matches ? Number(p > 0.8) : smooth((p - 0.04) / 1.52);
  const topView = lift >= 0.5;
  const cover = reduced.matches
    ? 0
    : smooth((lift - 0.13) / 0.31) * (1 - smooth((lift - 0.56) / 0.32));
  const road = $("#road");
  road.style.opacity = smooth((lift - 0.24) / 0.5);
  road.style.backgroundPositionY = (reduced.matches ? 0 : p * h * 0.52) + "px";
  $("header").style.opacity = 1 - smooth((lift - 0.03) / 0.32);
  $("#palace").style.transform = "scale(" + (1 + 0.09 * lift) + ")";
  const focus = Math.max(
    ...[0, 3, 6].map((i) => 1 - smooth((Math.abs(p - i - 2) - 0.2) / 0.65)),
  );
  const start = Math.min(
    h * (mobile ? 0.42 : 0.51),
    w * (mobile ? 0.84 : 0.56),
  );
  const end = Math.min(0.156 * h, 0.32 * w) * (1 - 0.27 * focus);
  const width = topView
    ? end * (0.82 + 0.18 * smooth((lift - 0.5) * 2))
    : start * (1 - 0.48 * smooth(lift * 2));
  const x = w / 2;
  const y =
    h * ((mobile ? 0.69 : 0.66) * (1 - lift) + (0.235 - 0.054 * focus) * lift);
  const tilt = (topView ? -1 : 1) * 0.25 * Math.sin(lift * Math.PI);
  const canopy = $("#canopy");
  const diameter = Math.max(start * 1.1, h * 0.54);
  canopy.style.cssText =
    "top:" +
    y +
    "px;width:" +
    diameter +
    "px;opacity:" +
    smooth(cover * 2) +
    ";transform:translate(-50%,-50%) scale(" +
    cover +
    ")";
  const shadow = $("#shadow");
  shadow.style.cssText =
    "top:" +
    (y + width * (topView ? 0.03 : 0.386)) +
    "px;width:" +
    width * 1.18 +
    "px;height:" +
    width * (topView ? 2.8 : 0.16) +
    "px;opacity:" +
    (topView ? 0.45 : 1);
  if (drawCar) drawCar({ w, h, x, y, width, topView, tilt });
  else {
    const img = topView ? overhead : $("#fallback");
    $("#fallback").hidden = topView;
    overhead.hidden = !topView;
    img.style.cssText =
      "top:" +
      y +
      "px;left:50%;width:" +
      width +
      "px;transform:translate(-50%,-50%) perspective(" +
      h * 1.8 +
      "px) rotateX(" +
      tilt +
      "rad)";
  }
  cards.forEach((el, i) => {
    const delta = p - i - 2;
    const d = Math.abs(delta);
    el.style.opacity = 1 - smooth((d - 0.35) / 0.22);
    el.style.visibility = d >= 0.57 ? "hidden" : "visible";
    if (el.classList.contains("memory")) {
      const travel = reduced.matches
        ? 0
        : Math.max(-1, Math.min(1, delta * 1.8));
      el.style.transform =
        "translate(-50%,-50%) perspective(900px) rotateY(" +
        travel * 15 +
        "deg) scale(" +
        (1 - 0.1 * travel ** 2) +
        ")";
      el.querySelector("img").style.transform =
        "scale(" + (1.08 + 0.07 * travel) + ") translateY(" + travel * 2 + "%)";
    }
    el.style.translate = "0 " + (reduced.matches ? 0 : delta * 23) + "vh";
  });
  $("#next span").textContent =
    p >= last - 0.35
      ? "Replay journey"
      : p < 0.3
        ? "Scroll to begin"
        : p >= last - 1.35
          ? "With love"
          : "Next stop";
  $("#next svg").style.transform = p >= last - 0.35 ? "rotate(180deg)" : "";
}
let previousTime;
function tick(time) {
  const dt = previousTime ? Math.min(60, time - previousTime) : 16;
  previousTime = time;
  progress += reduced.matches
    ? target - progress
    : (target - progress) * (1 - Math.exp(-dt / 90));
  if (Math.abs(progress - target) < 0.001) progress = target;
  render();
  if (progress !== target) frame = requestAnimationFrame(tick);
  else previousTime = 0;
}
function update() {
  target =
    last *
    clamp(
      scrollY /
        Math.max(1, document.documentElement.scrollHeight - innerHeight),
    );
  if (!frame) frame = requestAnimationFrame(tick);
}
addEventListener("scroll", update, { passive: true });
addEventListener("resize", update);
update();
const overhead = document.createElement("img");
overhead.src = "/above.webp";
overhead.alt = "";
overhead.hidden = true;
overhead.id = "overhead";
$("#fallback").after(overhead);
const canvas = $("canvas");
canvas.addEventListener("webglcontextlost", () => {
  drawCar = null;
  canvas.hidden = true;
  $("#fallback").hidden = progress >= 0.8;
  overhead.hidden = progress < 0.8;
  update();
});
if (
  !reduced.matches &&
  canvas.getContext("webgl2", { alpha: true, antialias: true })
) {
  import("./journey.js")
    .then((m) => m.setup(canvas))
    .then((draw) => {
      drawCar = draw;
      $("#fallback").hidden = overhead.hidden = true;
      update();
    })
    .catch(() => {
      canvas.hidden = true;
      $("#fallback").hidden = progress >= 0.8;
      overhead.hidden = progress < 0.8;
    });
}
