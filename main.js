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
const jump = (p) =>
  window.scrollTo({
    top: (p / 7) * (document.documentElement.scrollHeight - innerHeight),
    behavior: reduced.matches ? "instant" : "smooth",
  });
const cards = events.map(([title, date, time, copy], i) => {
  const el = document.createElement("article");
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
  jump(target >= 6.65 ? 0 : Math.max(2, Math.floor(target + 0.35) + 1));
function render() {
  frame = 0;
  const p = progress,
    w = document.documentElement.clientWidth,
    h = innerHeight,
    mobile = w / h < 0.8;
  const lift = reduced.matches ? Number(p > 0.65) : smooth((p - 0.12) / 1.3);
  const road = $("#road");
  road.style.opacity = smooth((lift - 0.08) * 2);
  road.style.backgroundPositionY = (reduced.matches ? 0 : p * h * 0.63) + "px";
  $("header").style.opacity = 1 - smooth(p * 2);
  $("#palace").style.transform = "scale(" + (1 + 0.11 * lift) + ")";
  const front = Math.min(
    h * (mobile ? 0.44 : 0.51),
    w * (mobile ? 0.84 : 0.56),
  );
  const width = front * (1 - lift) + Math.min(0.156 * h, 0.32 * w) * lift;
  const x = w / 2 + Math.sin(p * Math.PI) * width * 0.07 * lift;
  const y = h * ((mobile ? 0.7 : 0.66) * (1 - lift) + 0.235 * lift);
  const shadow = $("#shadow");
  shadow.style.cssText =
    "left:" +
    x +
    "px;top:" +
    (y + 0.386 * width * (1 - lift) + 0.03 * width * lift) +
    "px;width:" +
    width * (1.27 - 0.14 * lift) +
    "px;height:" +
    width * (0.16 + 2.7 * lift) +
    "px;opacity:" +
    (1 - 0.5 * lift);
  if (drawCar) drawCar({ w, h, x, y, width, lift, p });
  else {
    const img = $("#fallback");
    const position = "top:" + y + "px;left:" + x + "px;width:" + width + "px;";
    img.style.cssText =
      position +
      "opacity:" +
      (1 - smooth((lift - 0.23) / 0.35)) +
      ";transform:translate(-50%,-50%) rotateX(" +
      lift * 85 +
      "deg)";
    overhead.style.cssText =
      position +
      "opacity:" +
      smooth((lift - 0.28) / 0.32) +
      ";transform:translate(-50%,-50%) rotateX(" +
      (1 - lift) * 90 +
      "deg) rotate(" +
      (1 - smooth((lift - 0.55) / 0.45)) * 180 +
      "deg)";
  }
  cards.forEach((el, i) => {
    const delta = p - i - 2;
    el.style.opacity = 1 - smooth((Math.abs(delta) - 0.25) / 0.31);
    el.style.translate = "0 " + (reduced.matches ? 0 : delta * 32) + "vh";
  });
  $("#next span").textContent =
    p >= 6.65
      ? "Replay journey"
      : p < 0.3
        ? "Scroll to begin"
        : p >= 5.65
          ? "With love"
          : "Next stop";
  $("#next svg").style.transform = p >= 6.65 ? "rotate(180deg)" : "";
}
function tick() {
  progress += reduced.matches ? target - progress : (target - progress) * 0.15;
  if (Math.abs(progress - target) < 0.001) progress = target;
  render();
  if (progress !== target) frame = requestAnimationFrame(tick);
}
function update() {
  target =
    7 *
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
overhead.id = "overhead";
$("#fallback").after(overhead);
const canvas = $("canvas");
canvas.addEventListener("webglcontextlost", () => {
  drawCar = null;
  canvas.hidden = true;
  $("#fallback").hidden = overhead.hidden = false;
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
      $("#fallback").hidden = overhead.hidden = false;
    });
}
