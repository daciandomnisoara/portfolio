//text scramble thingy
const chars = "!<>-_\\/[]{}=+*^?#@$%&0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

function scramble(el, duration = 600) {
  return new Promise(resolve => {
    const nodes = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const originals = nodes.map(n => n.textContent);

    // each letter gets its own random lock-in time
    const lockTimes = originals.map(text =>
      [...text].map(() => Math.random() * duration)
    );

    const start = performance.now();
    let last = 0;

    function frame(now) {
      const elapsed = now - start;

      // update only every ~50ms so it looks choppy, not smooth
      if (now - last > 50 || elapsed >= duration) {
        last = now;
        nodes.forEach((node, i) => {
          node.textContent = [...originals[i]].map((ch, idx) => {
            if (ch.trim() === "") return ch;
            if (elapsed >= lockTimes[i][idx]) return ch;
            return chars[Math.floor(Math.random() * chars.length)];
          }).join("");
        });
      }

      if (elapsed < duration) requestAnimationFrame(frame);
      else resolve();
    }
    requestAnimationFrame(frame);
  });
}

//scramble on tab click, then go to next page
document.querySelectorAll("nav a").forEach(link => {
  link.addEventListener("click", async e => {
    if (e.ctrlKey || e.metaKey) return;   // let new-tab clicks work normally
    e.preventDefault();
    await scramble(link, 200);
    if (!link.classList.contains("active")) {
      window.location.href = link.href;
    }
  });
});

//scramble all text once, when the site is first opened
if (!sessionStorage.getItem("opened")) {
  sessionStorage.setItem("opened", "1");
  document.querySelectorAll("nav a, h1").forEach(el => scramble(el, 1200));
}

const photoBox = document.querySelector(".box-tall");
if (photoBox) {
  const img = photoBox.querySelector("img");
  const layer = document.createElement("div");
  layer.className = "binary";
  photoBox.appendChild(layer);

  const bands = [];
  for (let i = 0; i < 5; i++) {
    const b = document.createElement("div");
    b.className = "band";
    layer.appendChild(b);
    bands.push(b);
  }

  const bits = n => Array.from({ length: n }, () => (Math.random() < 0.5 ? "0" : "1")).join("");

  function tick() {
    bands.forEach(b => {
      b.style.top = Math.random() * 90 + "%";
      b.style.height = 4 + Math.random() * 22 + "%";
      b.style.transform = `translateX(${(Math.random() - 0.5) * 16}px)`;
      b.style.opacity = Math.random() < 0.75 ? 0.35 + Math.random() * 0.4 : 0;
      b.textContent = bits(300);
    });
    img.style.transform = `translateX(${(Math.random() - 0.5) * 10}px)`;
    img.style.filter = `drop-shadow(-4px 0 rgba(255,0,60,.8)) drop-shadow(4px 0 rgba(0,255,255,.6)) saturate(${1 + Math.random() * 2})`;
    img.style.opacity = 0.5 + Math.random() * 0.4;
  }

  function reset() {
    bands.forEach(b => (b.style.opacity = 0));
    img.style.transform = "";
    img.style.filter = "";
    img.style.opacity = "";
  }

  function burst() {
    let n = 0;
    const id = setInterval(() => {
      if (++n > 10) { clearInterval(id); reset(); return; }
      tick();
    }, 70);
    setTimeout(burst, 4000 + Math.random() * 4000);
  }

  setTimeout(burst, 2000);
}

//background glitch rain effect
const rain = document.createElement("canvas");
rain.id = "rain";
document.body.prepend(rain);
const ctx = rain.getContext("2d");

const SIZE = 14;
let cols = [];

function setup() {
  rain.width = innerWidth;
  rain.height = innerHeight;
  const n = Math.floor(rain.width / SIZE);
  cols = [];
  for (let i = 0; i < n; i++) {
    const f = i / n;
    const edge = Math.max(0, 1 - f / 0.35, 1 - (1 - f) / 0.3);
    const density = 0.45 + 0.55 * edge;
    cols.push({
      on: Math.random() < density,
      head: Math.random() * rain.height,
      speed: 0.6 + Math.random() * 1.6,
      len: 8 + Math.floor(Math.random() * 26),
    });
  }
}

const bit = () => (Math.random() < 0.5 ? "0" : "1");

function draw() {
  ctx.clearRect(0, 0, rain.width, rain.height);
  ctx.font = `bold ${SIZE - 2}px monospace`;
  ctx.textAlign = "center";

  cols.forEach((c, i) => {
    if (!c.on) return;
    c.head += c.speed * SIZE * 1.1; //faster/slower or smoother/rougher
    if (c.head - c.len * SIZE > rain.height) {
      c.head = 0;
      c.speed = 0.6 + Math.random() * 1.6;
      c.len = 8 + Math.floor(Math.random() * 26);
    }
    for (let k = 0; k < c.len; k++) {
      const y = c.head - k * SIZE;
      if (y < 0 || y > rain.height) continue;
      const fade = (1 - k / c.len) * (1 - (y / rain.height) * 0.5);
      ctx.fillStyle = `rgba(255, 225, 255, ${0.55 * fade})`;
      ctx.fillText(bit(), i * SIZE + SIZE / 2, y);
    }
  });

  // glitch: occasionally shift a few horizontal slices sideways
  if (Math.random() < 0.06) {
    for (let s = 0; s < 2 + Math.floor(Math.random() * 3); s++) {
      const y = Math.random() * rain.height;
      const h = 10 + Math.random() * 50;
      const dx = (Math.random() - 0.5) * 60;
      ctx.drawImage(rain, 0, y, rain.width, h, dx, y, rain.width, h);
    }
  }
}

setup();
window.addEventListener("resize", setup);

if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  draw();
} else {
  setInterval(draw, 40);
}

/*phone*/
const phone = document.getElementById("phone");
if (phone) {
  const facts = document.getElementById("facts");
  const ring = new Audio("audio/ringtone.mp3");
  const pickup = new Audio("audio/cyberpunk_answer.mp3");
  ring.loop = true;

  function showPhone() {
    phone.classList.add("show");
    ring.play().catch(() => {
      // blocked: ring on the first click or key instead
      ["pointerdown", "keydown"].forEach(evt =>
        addEventListener(evt, () => ring.play().catch(() => {}), { once: true })
      );
    });
  }

  setTimeout(showPhone, 3000);

  phone.addEventListener("click", () => {
    ring.pause();
    ring.currentTime = 0;
    pickup.play().catch(() => {});
    phone.style.display = "none";
    facts.hidden = false;
    facts.querySelectorAll("h2, li").forEach(el => scramble(el, 700));
  });
}

//scramble on skills page
// scramble the skills text once on load, then it stays readable
document.querySelectorAll(".skill-box").forEach(el => scramble(el, 1400));

// scramble the project heading and description once on load
document.querySelectorAll(".project-box h2, .desc-box").forEach(el => scramble(el, 1200));