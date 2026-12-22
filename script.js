// O corte do título: a lâmina passa, a metade de cima desliza.
requestAnimationFrame(() => {
  requestAnimationFrame(() => document.documentElement.classList.add("is-cut"));
});

// Área para riscar um freestyle.
(() => {
  const pad = document.querySelector(".pad");
  const canvas = document.getElementById("pad");
  const clearBtn = document.querySelector(".pad__clear");
  if (!pad || !canvas) return;
  const ctx = canvas.getContext("2d");
  let drawing = false;
  let last = null;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { width, height } = canvas.getBoundingClientRect();
    const snapshot = canvas.width ? ctx.getImageData(0, 0, canvas.width, canvas.height) : null;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (snapshot) ctx.putImageData(snapshot, 0, 0);
  }

  function point(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() };
  }

  function stroke(a, b) {
    // Traço mais fino quanto mais rápido, como a navalha.
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const speed = dist / Math.max(b.t - a.t, 1);
    ctx.lineWidth = Math.max(2, 9 - speed * 3);
    ctx.strokeStyle = "#BE9BFF";
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  pad.addEventListener("pointerdown", (e) => {
    if (e.target === clearBtn) return;
    drawing = true;
    last = point(e);
    pad.setPointerCapture(e.pointerId);
    pad.classList.add("is-used");
    clearBtn.hidden = false;
  });
  pad.addEventListener("pointermove", (e) => {
    if (!drawing) return;
    const p = point(e);
    stroke(last, p);
    last = p;
  });
  const end = () => { drawing = false; last = null; };
  pad.addEventListener("pointerup", end);
  pad.addEventListener("pointercancel", end);

  clearBtn.addEventListener("click", () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pad.classList.remove("is-used");
    clearBtn.hidden = true;
  });

  resize();
  window.addEventListener("resize", resize);
})();

// Botão fixo de agendar no celular: aparece quando o botão do topo sai da tela.
(() => {
  const dock = document.querySelector(".dock");
  const heroCta = document.querySelector(".hero .btn");
  const foot = document.querySelector(".onde");
  if (!dock || !heroCta || !("IntersectionObserver" in window)) return;
  let heroVisible = true, footVisible = false;
  const sync = () => dock.classList.toggle("is-on", !heroVisible && !footVisible);
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; sync(); }).observe(heroCta);
  new IntersectionObserver(([e]) => { footVisible = e.isIntersecting; sync(); }).observe(foot);
})();
