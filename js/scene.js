/* Cảnh mở đầu: phố đêm mưa. Mỗi từ đã học thắp sáng một ô cửa bên kia sông. */
(function () {
  const MAN = [920 / 1920, 490 / 1200, 340 / 1920, 490 / 1200]; // vị trí người trong ảnh gốc
  const WINDOWS = [[0.8516,0.5508],[0.7031,0.5425],[0.3969,0.5242],[0.0922,0.5458],[0.8516,0.4958],[0.3969,0.5975],[0.9583,0.5267],[0.4656,0.5558],[0.0464,0.5525],[0.0833,0.6008],[0.3349,0.59],[0.0464,0.5158],[0.6927,0.5992],[0.4479,0.5375],[0.8792,0.565],[0.0464,0.4975],[0.749,0.5358],[0.7875,0.5383],[0.3052,0.555],[0.3792,0.5608],[0.4479,0.4458],[0.1583,0.5492],[0.9583,0.5817],[0.4568,0.5192],[0.2453,0.5983],[0.9672,0.6],[0.1406,0.5492],[0.9026,0.59],[0.1885,0.4992],[0.976,0.545],[0.749,0.5908],[0.3792,0.4692],[0.8516,0.5692],[0.8792,0.51],[0.8938,0.5533],[0.9828,0.5283],[0.1885,0.5358],[0.7875,0.5017],[0.8516,0.5325],[0.0641,0.5708],[0.8026,0.5667],[0.3667,0.5033],[0.2453,0.5617],[0.037,0.5775],[0.0193,0.5042],[0.1583,0.5125],[0.2453,0.5067],[0.0281,0.5958],[0.6839,0.5442],[0.2021,0.5283],[0.938,0.5617],[0.9469,0.5983],[0.8203,0.6033],[0.3052,0.5733],[0.976,0.5267],[0.4656,0.4458],[0.1885,0.4808],[0.7208,0.5792],[0.1406,0.4942],[0.1339,0.5858],[0.0833,0.5458],[0.388,0.4692],[0.6839,0.5075],[0.749,0.5542],[0.7208,0.5608],[0.7698,0.5383],[0.675,0.4892],[0.4568,0.5558],[0.1339,0.6042],[0.326,0.5167],[0.3172,0.5717],[0.2276,0.5617],[0.4656,0.4642],[0.1495,0.5858],[0.0922,0.4725],[0.9672,0.545],[0.4297,0.5017],[0.013,0.4933],[0.1406,0.6042],[0.2109,0.6017],[0.2198,0.565],[0.9115,0.5533],[0.9026,0.6083],[0.3792,0.5242],[0.7875,0.52],[0.0833,0.4542],[0.1406,0.5675],[0.101,0.4542],[0.4656,0.5008],[0.2365,0.5433],[0.8026,0.5117],[0.8203,0.585],[0.013,0.475],[0.1885,0.5175],[0.0641,0.5892],[0.675,0.5075],[0.675,0.5808],[0.8792,0.4917],[0.6927,0.4892],[0.976,0.5633],[0.4656,0.5192],[0.0641,0.5525],[0.7875,0.575],[0.8938,0.6083],[0.1797,0.5358],[0.9828,0.51],[0.8938,0.5717],[0.7786,0.465],[0.7875,0.4833],[0.8427,0.4958],[0.1495,0.4942],[0.7786,0.4833],[0.0193,0.5958],[0.9026,0.535],[0.8792,0.5467],[0.8703,0.565],[0.6839,0.5625],[0.2365,0.5983],[0.888,0.5467],[0.3172,0.5167],[0.101,0.5092],[0.888,0.4917],[0.3969,0.5608],[0.101,0.4358],[0.0464,0.5708],[0.7786,0.575],[0.4297,0.5567],[0.9115,0.535],[0.013,0.5483],[0.6927,0.5075],[0.349,0.5033],[0.0042,0.5483],[0.0833,0.5642],[0.1583,0.5858],[0.9828,0.565],[0.4656,0.4825],[0.712,0.5792],[0.8115,0.5667],[0.888,0.5283],[0.675,0.5442],[0.8339,0.6058],[0.1406,0.5125],[0.0641,0.5158],[0.1885,0.5725],[0.1708,0.5725],[0.326,0.59],[0.7875,0.465],[0.349,0.54],[0.2719,0.5867],[0.2807,0.5867],[0.037,0.5042],[0.3578,0.5767],[0.7698,0.52],[0.2365,0.58],[0.8026,0.585],[0.9917,0.5833],[0.675,0.5258],[0.1708,0.4992],[0.9026,0.5167],[0.1339,0.5492],[0.888,0.5833],[0.3792,0.5058],[0.1797,0.4992],[0.8516,0.5875],[0.0464,0.5342],[0.4479,0.4825],[0.9292,0.5067],[0.7401,0.5358],[0.9026,0.4983],[0.8203,0.5483],[0.3172,0.5533],[0.101,0.5825],[0.0193,0.5225],[0.4568,0.5008],[0.8203,0.5667],[0.3969,0.4692],[0.749,0.5725],[0.1708,0.5908],[0.3349,0.535],[0.4568,0.4642],[0.3578,0.5217],[0.3792,0.5792],[0.7698,0.4833],[0.0552,0.5525]];
  const timeOf = (h) => (h >= 6 && h < 16 ? "matin" : "nuit");

  function create(canvas, onPick) {
    const ctx = canvas.getContext("2d"), front = canvas.parentNode.querySelector(".front"), fctx = front.getContext("2d"), still = matchMedia("(prefers-reduced-motion: reduce)");
    const photo = new Image(), man = new Image(), base = document.createElement("canvas");
    let W = 0, H = 0, R = 1, box = { x: 0, y: 0, w: 1, h: 1 }, cards = [], name = "nuit", timer = 0, tick = 0, visible = true, dawn = 0;
    const drops = Array.from({ length: 130 }, () => ({ x: Math.random() * 1.2, y: Math.random(), l: 0.03 + Math.random() * 0.06, v: 0.075 + Math.random() * 0.06 }));

    /* Cắt ảnh cho vừa khung, luôn giữ người cầm ô và dãy nhà trong hình. */
    function paint() {
      if (!photo.naturalWidth || !W) return;
      const k = Math.max(W / photo.naturalWidth, H / photo.naturalHeight), w = photo.naturalWidth * k, h = photo.naturalHeight * k;
      box = { x: Math.min(0, Math.max(W - w, W * 0.5 - w * (W < 700 ? 0.5 : 0.5))), y: Math.min(0, Math.max(H - h, H * 0.6 - h * 0.62)), w, h };
      base.width = W * R; base.height = H * R;
      const g = base.getContext("2d"); g.scale(R, R); g.imageSmoothingQuality = "high"; g.drawImage(photo, box.x, box.y, w, h);
      const s = Math.max(1.5, w * 0.0021);
      cards.forEach((c, i) => {
        const [px, py] = WINDOWS[i % WINDOWS.length], x = box.x + px * w, y = box.y + py * h;
        const glow = g.createRadialGradient(x, y, 0, x, y, s * 7);
        glow.addColorStop(0, "rgba(255,240,190,.34)"); glow.addColorStop(1, "rgba(255,240,190,0)");
        g.fillStyle = glow; g.fillRect(x - s * 7, y - s * 7, s * 14, s * 14);
        g.fillStyle = i % 5 ? "#fff3cf" : "#ffe14a"; g.fillRect(x - s * 0.8, y - s * 1.2, s * 1.6, s * 2.5);
      });
    }
    function draw() {
      ctx.setTransform(R, 0, 0, R, 0, 0);
      if (!base.width) return;
      // Phim chạy qua cổng máy chiếu: khung hình rung rất nhẹ, đèn chập chờn.
      const jx = still.matches ? 0 : Math.sin(tick * 1.7) * 0.5, jy = still.matches ? 0 : Math.sin(tick * 2.3) * 0.7;
      ctx.drawImage(base, jx - 2, jy - 2, W + 4, H + 4);
      // Lớp người nằm trên chữ tựa đề, tạo chiều sâu.
      fctx.setTransform(R, 0, 0, R, 0, 0); fctx.clearRect(0, 0, W, H);
      if (man.naturalWidth) fctx.drawImage(man, box.x + MAN[0] * box.w + jx, box.y + MAN[1] * box.h + jy, MAN[2] * box.w, MAN[3] * box.h);
      if (!still.matches) {
        ctx.fillStyle = `rgba(0,0,0,${0.03 + Math.abs(Math.sin(tick * 0.9) * Math.sin(tick * 0.37)) * 0.05})`; ctx.fillRect(0, 0, W, H);
        if (name === "nuit") {
          ctx.strokeStyle = "rgba(235,235,228,.17)"; ctx.lineWidth = 1; ctx.beginPath();
          drops.forEach((d) => { d.y += d.v; if (d.y > 1.1) { d.y = -0.1; d.x = Math.random() * 1.2; } const x = (d.x - d.y * 0.1) * W, y = d.y * H; ctx.moveTo(x, y); ctx.lineTo(x - d.l * H * 0.16, y + d.l * H); });
          ctx.stroke();
        }
        if (tick % 97 < 2) { ctx.fillStyle = "rgba(240,238,230,.35)"; ctx.fillRect(((tick * 131) % 1000) / 1000 * W, 0, 1, H); }
      }
      if (dawn > 0) { ctx.fillStyle = `rgba(255,248,225,${(dawn / 20) * 0.5})`; ctx.fillRect(0, 0, W, H); dawn--; }
    }
    function run() {
      clearInterval(timer); timer = 0; draw();
      if (visible && !document.hidden && !still.matches) timer = setInterval(() => { tick++; draw(); }, 83);
    }
    function resize() {
      const r = canvas.getBoundingClientRect(); if (!r.width || !r.height) return;
      W = r.width; H = r.height; R = Math.min(devicePixelRatio || 1, 2); canvas.width = front.width = W * R; canvas.height = front.height = H * R; paint(); draw();
    }
    photo.onload = () => { paint(); draw(); };
    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver((e) => { visible = e[0].isIntersecting; run(); }).observe(canvas);
    document.addEventListener("visibilitychange", run); still.addEventListener("change", run);
    canvas.addEventListener("click", (e) => {
      const r = canvas.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top; let best = null, near = 26;
      cards.forEach((c, i) => { const [px, py] = WINDOWS[i % WINDOWS.length], q = Math.hypot(box.x + px * box.w - mx, box.y + py * box.h - my); if (q < near) { near = q; best = c; } });
      if (best) onPick(best, mx, my);
    });
    return {
      set(time) { name = time; photo.src = `img/pont-${time}.jpg`; man.src = `img/homme-${time}.png`; man.onload = draw; },
      update(list) { cards = list; paint(); draw(); },
      burst() { if (!still.matches) dawn = 20; }
    };
  }
  window.TP_SCENE = { create, timeOf };
})();
