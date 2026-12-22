// O corte do título: a lâmina passa e a metade de cima desliza.
requestAnimationFrame(() => {
  requestAnimationFrame(() => document.documentElement.classList.add("is-cut"));
});

// Riscar um freestyle na cabeça. Os traços ficam guardados em proporção (0 a 1),
// então redesenham certo quando a tela muda de tamanho.
(() => {
  const PRETO = "#16111C";
  const canvas = document.getElementById("pad");
  const pad = document.querySelector(".pad");
  const head = pad.querySelector("img");
  const save = document.querySelector(".pad__save");
  const clear = document.querySelector(".pad__clear");
  const ctx = canvas.getContext("2d");
  let strokes = [];
  let current = null;

  function paint(c, w, h) {
    c.strokeStyle = c.fillStyle = PRETO;
    c.lineCap = c.lineJoin = "round";
    c.lineWidth = w * 0.013;
    for (const s of strokes) {
      c.beginPath();
      c.moveTo(s[0].x * w, s[0].y * h);
      if (s.length === 1) c.lineTo(s[0].x * w + 0.1, s[0].y * h);
      for (let i = 1; i < s.length; i++) {
        const a = s[i - 1], b = s[i];
        c.quadraticCurveTo(a.x * w, a.y * h, (a.x + b.x) / 2 * w, (a.y + b.y) / 2 * h);
      }
      c.stroke();
    }
  }
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paint(ctx, canvas.width, canvas.height);
  }
  function sync() {
    const used = strokes.length > 0;
    pad.classList.toggle("is-used", used);
    save.disabled = clear.disabled = !used;
  }
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    draw();
  }
  function point(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    canvas.setPointerCapture(e.pointerId);
    current = [point(e)];
    strokes.push(current);
    draw(); sync();
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!current) return;
    current.push(point(e));
    draw();
  });
  const end = () => { current = null; };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);

  clear.addEventListener("click", () => { strokes = []; draw(); sync(); });
  save.addEventListener("click", () => {
    const out = document.createElement("canvas");
    out.width = 1080; out.height = 1350;
    const c = out.getContext("2d");
    c.fillStyle = PRETO;
    c.fillRect(0, 0, 1080, 1350);
    const w = 1000, h = w * head.naturalHeight / head.naturalWidth;
    c.translate(40, 1350 - h);
    c.drawImage(head, 0, 0, w, h);
    paint(c, w, h);
    const a = document.createElement("a");
    a.download = "meu-freestyle.png";
    a.href = out.toDataURL("image/png");
    a.click();
  });

  new ResizeObserver(resize).observe(canvas);
})();

// Botão fixo no celular: aparece só quando nenhum outro botão de agendar está na tela.
(() => {
  const dock = document.querySelector(".dock");
  const seen = new Set();
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target);
    const on = seen.size === 0;
    dock.classList.toggle("is-on", on);
    dock.inert = !on;
  });
  document.querySelectorAll(".hero__body .btn, .risque, .agendar, .foot").forEach((el) => io.observe(el));
})();
