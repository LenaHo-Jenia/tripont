(function () {
  const D = window.TP_DATA, C = window.TP_CORE, S = window.TP_SCENE, K = window.TP_COURSE;
  const KEY = "tripont.v1";
  const $ = (id) => document.getElementById(id);
  const byId = new Map(D.cards.map((c) => [c.id, c]));
  const today = () => C.dayKey(new Date());

  /* Tạo phần tử. Chữ luôn đi qua text node nên không thể chèn HTML. */
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "class") el.className = v;
      else if (k === "value") el.value = v;
      else el.setAttribute(k, v === true ? "" : v);
    }
    kids.flat(Infinity).forEach((c) => c != null && c !== false && el.append(c));
    return el;
  }

  /* ---- Lưu trữ ---- */
  let saveFailed = false;
  let state;
  try { state = C.cleanState(JSON.parse(localStorage.getItem(KEY)), D.cards); }
  catch { state = C.cleanState(null, D.cards); }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); saveFailed = false; }
    catch { saveFailed = true; }
  }

  /* ---- Giọng đọc ----
     Tiếng Pháp dùng bản thu sẵn trong thư mục audio, nên không phụ thuộc trình duyệt.
     Tiếng Anh, và câu nào chưa thu, dùng giọng của máy. */
  const A = window.TP_AUDIO;
  const player = new Audio();
  player.preload = "auto";
  let playing = 0, stopAt = 0;
  const synth = window.speechSynthesis;
  let voices = [];
  const loadVoices = () => { voices = synth ? synth.getVoices() : []; };
  loadVoices();
  if (synth) synth.addEventListener("voiceschanged", loadVoices);

  function soundFail(reason) {
    if (reason && reason.name === "AbortError") return;
    const n = $("sound-note");
    n.firstChild.textContent = reason && reason.name === "NotAllowedError"
      ? "Trình duyệt chặn tự phát tiếng. Bấm vào nút loa để nghe."
      : "Không phát được tiếng. Hãy giữ thư mục audio nằm cạnh index.html rồi tải lại trang.";
    n.hidden = false;
  }
  function hush() { playing++; cancelAnimationFrame(stopAt); player.pause(); if (synth && (synth.speaking || synth.pending)) synth.cancel(); }

  function playClip(clip, rate) {
    const id = playing, [file, from, to] = clip, src = "audio/" + A.files[file];
    const go = () => {
      if (id !== playing) return;
      player.playbackRate = rate; player.preservesPitch = true;
      player.play().then(() => {
        $("sound-note").hidden = true;
        const watch = () => { if (id !== playing) return; if (player.currentTime >= to) player.pause(); else stopAt = requestAnimationFrame(watch); };
        watch();
      }).catch((e) => { if (id === playing) soundFail(e); });
    };
    const seek = () => { if (id !== playing) return; player.addEventListener("seeked", go, { once: true }); player.currentTime = from; };
    if (player.dataset.src !== src) { player.dataset.src = src; player.src = src; }
    if (player.readyState >= 1) seek(); else player.addEventListener("loadedmetadata", seek, { once: true });
  }
  player.addEventListener("error", () => { player.dataset.src = ""; soundFail(); });

  function speak(text, lang, rate) {
    hush();
    const clip = lang !== "en" && A && A.clips[text];
    if (clip) return playClip(clip, rate ? Math.max(rate, 0.6) : 1);
    if (!synth) return soundFail();
    const id = playing, want = lang || "fr";
    const u = new SpeechSynthesisUtterance(text);
    u.lang = want === "en" ? "en-GB" : "fr-FR"; u.rate = rate || 0.9;
    const v = voices.find((x) => x.lang.toLowerCase().startsWith(want) && x.localService) || voices.find((x) => x.lang.toLowerCase().startsWith(want));
    if (v) u.voice = v;
    // Chờ một nhịp: vài trình duyệt bỏ qua câu mới nếu gọi ngay sau khi hủy câu cũ.
    setTimeout(() => { if (id === playing) synth.speak(u); }, 60);
  }
  const slowBtn = (text) => h("button", { class: "quiet", type: "button", onclick: () => speak(text, "fr", 0.55) }, "Nghe chậm");
  function sayBtn(text, lang, cls) {
    const b = h("button", { class: "say " + (cls || ""), type: "button", "aria-label": lang === "en" ? "Nghe tiếng Anh" : "Nghe tiếng Pháp", onclick: (e) => { e.stopPropagation(); speak(text, lang); } });
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13 3a4 4 0 0 0-2-3.5v7a4 4 0 0 0 2-3.500zM14 3.200v2.100a7 7 0 0 1 0 13.400v2.100a9 9 0 0 0 0-17.600z"/></svg>';
    return b;
  }

  /* ---- Tiếng phim trường, tạo ngay trong máy ---- */
  let ac = null;
  function knock(kind) {
    if (!state.sfx) return;
    try { ac = ac || new AudioContext(); if (ac.state === "suspended") ac.resume(); } catch { return; }
    const burst = (at, len, freq, vol) => {
      const n = Math.ceil(ac.sampleRate * len), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
      const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = buf; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = 0.9; g.gain.value = vol;
      src.connect(f).connect(g).connect(ac.destination); src.start(ac.currentTime + at);
    };
    if (kind === "ok") { burst(0, 0.035, 2600, 0.5); burst(0.07, 0.035, 3400, 0.5); } // máy ảnh lên phim
    else if (kind === "no") burst(0, 0.12, 190, 0.9);
    else { burst(0, 0.09, 1500, 1.5); burst(0.004, 0.2, 480, 1); } // thanh clap
  }

  /* ---- Cảnh mở đầu ---- */
  const time = S.timeOf(new Date().getHours());
  document.documentElement.dataset.time = time;
  let tagTimer;
  const scene = S.create($("canvas"), (card, x, y) => {
    const t = $("tag");
    t.textContent = `${card.fr} · ${card.en} · ${card.vi}`;
    t.hidden = false;
    const half = t.offsetWidth / 2 + 8;
    t.style.left = Math.min(Math.max(x, half), innerWidth - half) + "px"; t.style.top = y + "px";
    speak(card.fr);
    clearTimeout(tagTimer); tagTimer = setTimeout(() => { t.hidden = true; }, 2600);
  });
  scene.set(time);
  const known = () => Object.entries(state.cards).sort((a, b) => (a[1].seen < b[1].seen ? -1 : 1)).map(([id]) => byId.get(id));
  const unitSeen = (id) => D.words.filter((w) => w.unit === id && state.cards[w.id]).length;
  const refreshScene = () => scene.update(known());

  const genderText = (c) => (c.g === "m" ? "giống đực" : c.g === "f" ? "giống cái" : "");
  const STILLS = ["pont-nuit", "facade", "cabine", "tunnel", "micro", "bobine", "pont-matin"];
  const stillFor = (c) => STILLS[c.unit === "bridge" ? c.fr.length % 7 : D.units.findIndex((u) => u.id === c.unit) % 7];
  /* Một từ là một cảnh phim: khung hình và phụ đề ba thứ tiếng. */
  function shot(c) {
    return h("figure", { class: "shot", style: `background-image:url(img/${stillFor(c)}.jpg)` },
      h("div", { class: "word", lang: "fr" }, h("b", {}, c.fr), h("span", { class: "ipa" }, `[${c.ipa}] ${genderText(c)}`)),
      h("figcaption", { class: "subs" }, h("p", { lang: "fr" }, c.exFr), h("p", { lang: "en" }, c.exEn), h("p", {}, c.exVi)),
      h("div", { class: "gloss" }, h("span", { lang: "en" }, c.en), h("span", {}, c.vi), c.colloc && h("span", { lang: "en" }, "IELTS: " + c.colloc)));
  }

  /* ---- Trang chính ---- */
  const baseLeft = () => D.words.filter((w) => w.line === "base" && !state.cards[w.id]).length;
  const plan = () => C.planFor(today(), state.exam, baseLeft());
  const doneToday = () => state.tasks[today()] || [];
  const nextTask = () => C.TASKS.find((t) => !doneToday().includes(t));
  const taskMinutes = (t) => (t === "words" ? state.minutes : TASK[t].min);

  const HI = { matin: "Bonjour", nuit: "Bonsoir" };
  function home() {
    const due = Object.values(state.cards).filter((s) => s.due <= today()).length;
    const n = Object.keys(state.cards).length;
    const subCard = (known().slice(-12)[Math.floor(Math.random() * Math.min(12, n))]) || D.cards.find((c) => c.fr === (time === "nuit" ? "il pleut" : "bonjour"));
    const day = Math.floor(Date.now() / 864e5);
    const w = D.bridge[day % D.bridge.length], u = D.units[day % D.units.length];
    const next = nextTask(), pl = plan();
    const left = C.TASKS.filter((t) => !doneToday().includes(t)).reduce((m, t) => m + taskMinutes(t), 0);
    const date = h("input", { type: "date", id: "exam-date", min: today(), value: state.exam, onchange: () => { state.exam = date.value; save(); render(); } });
    const advice = {
      free: "Chọn ngày thi để app tự tính mỗi ngày cần học bao nhiêu từ mới. Chưa đăng ký thì cứ để trống.",
      build: `Còn ${pl.days} ngày. Mỗi ngày ${pl.fresh} từ mới là học hết phần nền tảng trước khi vào hai tuần ôn đề.`,
      final: `Còn ${pl.days} ngày. Bớt từ mới, mỗi ngày làm một bài viết và một bài nói trong mục Luyện thi.`,
      past: "Ngày thi đã qua. Chọn ngày mới nếu bạn thi tiếp."
    }[pl.phase];
    const seg = h("div", { class: "seg", role: "group", "aria-label": "Thời lượng phần từ vựng", style: "justify-self:start" }, [3, 7, 15].map((m) => h("button", {
      type: "button", "aria-pressed": String(state.minutes === m), onclick: () => { state.minutes = m; save(); render(); } }, `${m} phút`)));
    return [
      h("section", { class: "hero" },
        h("h1", { lang: "fr" }, HI[time]),
        h("div", { class: "subs" }, h("p", { lang: "fr" }, subCard.exFr), h("p", { lang: "en" }, subCard.exEn), h("p", {}, subCard.exVi)),
        h("div", { class: "launch" },
          h("span", { class: "reel" }, next ? `Cảnh ${C.TASKS.indexOf(next) + 1}/${C.TASKS.length}` : "Fin"),
          h("button", { class: "go", type: "button", onclick: () => launch(next || "words") }, next ? `Diễn: ${TASK[next].name}` : "Quay thêm cảnh từ vựng"),
          h("span", { class: "reel" }, next ? `còn ${left} phút` : "à demain"))),
      h("section", { "aria-label": "Năm cảnh hôm nay" }, h("ol", { class: "sheet" }, C.TASKS.map((t, i) => {
        const ok = doneToday().includes(t), mark = h("span", { class: "grease" });
        if (ok) mark.innerHTML = '<svg viewBox="0 0 100 70" preserveAspectRatio="none" aria-hidden="true"><path d="M14 40C8 12 44 4 66 8C96 14 98 46 72 60C46 72 8 62 12 34C15 18 38 9 58 11"/></svg>';
        return h("li", {}, h("button", { type: "button", class: "take", onclick: () => launch(t) },
          h("span", { class: "pic", style: `background-image:url(img/${TASK[t].still}.jpg)` }, mark), h("span", { class: "no" }, String(i + 1)),
          h("span", {}, h("b", {}, TASK[t].name), h("small", {}, ok ? "Đã quay xong" : TASK[t].about(due))), h("span", { class: "time" }, `${taskMinutes(t)} phút`)));
      }))),
      h("section", { class: "panel split" }, h("h2", {}, "Ngày thi DELF A1"),
        h("div", {}, h("label", { for: "exam-date", class: "soft" }, "Ngày bạn dự định thi"), date, h("p", {}, advice)),
        h("div", {}, h("h3", {}, "Thời gian cho từ vựng"), seg, h("p", { class: "soft" }, `${n} từ đã học, ${due} từ cần ôn hôm nay.`)),
        pl.tight && h("p", { class: "verdict no" }, "Lịch này quá gấp cho người mới. Nên lùi ngày thi nếu được.")),
      h("section", { class: "two" },
        h("div", { class: "panel" }, h("h2", {}, "Một từ, ba phụ đề"), h("p", { class: "soft" }, "Từ cầu nối hôm nay, dùng được cho IELTS."), shot(w), h("div", { class: "row" }, sayBtn(w.exFr), sayBtn(w.exEn, "en"))),
        h("div", { class: "panel" }, h("h2", {}, "Một phút cho IELTS"), h("p", {}, h("b", { class: "en" }, u.speak.en)), timer(60),
          reveal("Xem câu trả lời mẫu", () => [h("p", { class: "model" }, u.speak.enA), h("div", { class: "row" }, sayBtn(u.speak.enA, "en"))])))
    ];
  }

  function reveal(label, make) {
    const box = h("div", { style: "display:grid;gap:.8rem" });
    const b = h("button", { class: "quiet", type: "button", onclick: () => { box.replaceChildren(...make()); b.remove(); } }, label);
    return h("div", { style: "display:grid;gap:.8rem;justify-items:start" }, b, box);
  }
  function timer(seconds) {
    let left = seconds, id = 0;
    const fmt = () => `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
    const b = h("button", { class: "go", type: "button", style: "justify-self:start" }, `Bắt đầu nói ${fmt()}`);
    b.onclick = () => {
      if (id) { clearInterval(id); id = 0; left = seconds; b.textContent = `Bắt đầu nói ${fmt()}`; return; }
      b.textContent = `Đang nói ${fmt()}, bấm để dừng`;
      const end = Date.now() + seconds * 1000;
      id = setInterval(() => {
        left = Math.max(0, Math.round((end - Date.now()) / 1000));
        if (!b.isConnected) return clearInterval(id);
        if (!left) { clearInterval(id); id = 0; left = seconds; b.textContent = "Hết giờ. Nói lại lần nữa"; return; }
        b.textContent = `Đang nói ${fmt()}, bấm để dừng`;
      }, 250);
    };
    return b;
  }

  /* ---- Bài học ---- */
  const wordRow = (w) => h("li", {}, sayBtn(w.fr), h("span", { lang: "fr" }, h("b", { class: "fr" }, w.fr), h("small", {}, `[${w.ipa}] ${genderText(w)}`)),
    h("span", { lang: "en", class: "en" }, w.en, w.colloc && h("small", {}, w.colloc)), h("span", {}, w.vi));
  function lessons(id) {
    const u = D.units.find((x) => x.id === id);
    if (u) return [
      h("div", { class: "row" }, h("a", { href: "#lessons" }, "← Tất cả bài học")),
      h("div", { class: "row", style: "justify-content:space-between" }, h("div", {}, h("h2", { class: "fr", lang: "fr" }, u.fr), h("p", { class: "soft" }, u.vi)),
        h("button", { class: "go", type: "button", onclick: () => start(u.id) }, "Học bài này")),
      h("p", { class: "model" }, u.tip),
      h("div", { class: "panel" }, h("ul", { class: "words" }, D.words.filter((w) => w.unit === u.id).map(wordRow))),
      h("div", { class: "two" },
        h("div", { class: "panel" }, h("h3", {}, "Hỏi và đáp tiếng Pháp"), h("p", { class: "fr", lang: "fr" }, u.speak.fr), h("p", { lang: "fr" }, u.speak.frA), sayBtn(`${u.speak.fr} ${u.speak.frA}`)),
        h("div", { class: "panel" }, h("h3", {}, "Cùng chủ đề, IELTS Speaking"), h("p", { class: "en", lang: "en" }, u.speak.en), h("p", { lang: "en" }, u.speak.enA), sayBtn(`${u.speak.en} ${u.speak.enA}`, "en")))
    ];
    const grid = (line) => h("div", { class: "programme" }, D.units.filter((x) => x.line === line).map((x) => {
      const n = unitSeen(x.id);
      return h("button", { class: "film", type: "button", onclick: () => { location.hash = "lessons/" + x.id; } }, h("span", { class: "pic", style: `background-image:url(img/${STILLS[D.units.indexOf(x) % 7]}.jpg)` }), h("b", { lang: "fr" }, x.fr), h("span", {}, x.vi),
        h("span", { class: "lamps", role: "img", "aria-label": `Đã học ${n} trên 8 từ` }, Array.from({ length: 8 }, (_, i) => h("i", { class: i < n ? "on" : "" }))));
    }));
    return [
      h("div", {}, h("h2", {}, "Nền tảng"), h("p", { class: "soft" }, "Đủ để tự giới thiệu, hỏi đường, gọi món và nêu ý kiến.")), grid("base"),
      h("div", {}, h("h2", {}, "Ngữ pháp vừa đủ cho A1"), h("p", { class: "soft" }, "Tám điểm này xuất hiện trong gần như mọi câu bạn nói và viết khi thi.")),
      h("div", { class: "two" }, K.grammar.map((g) => h("div", { class: "panel" }, h("h3", {}, g.title), g.points.map((x) => h("p", {}, x)), g.examples.map(([fr, vi]) => h("div", { class: "row" }, sayBtn(fr), h("span", {}, h("b", { class: "fr", lang: "fr" }, fr), h("small", { class: "soft", style: "display:block" }, vi))))))),
      h("div", {}, h("h2", {}, "Mười động từ phải thuộc")),
      h("div", { class: "verbs" }, K.verbs.map((v) => h("div", { class: "panel" }, h("h3", {}, h("span", { class: "fr", lang: "fr" }, v.inf), ` ${v.vi}`), h("dl", { class: "facts", lang: "fr" }, v.forms.flatMap((f, i) => [h("dt", { class: "soft" }, i === 0 && /^[aeéih]/.test(f) ? "j'" : K.people[i]), h("dd", {}, h("b", {}, f))]))))),
      h("button", { class: "go", type: "button", style: "justify-self:start", onclick: () => run_("verbs", () => verbSteps(true)) }, "Luyện cả 10 động từ"),
      h("div", {}, h("h2", {}, "Tiếng Pháp cho dân CS"), h("p", { class: "soft" }, "Lập trình, dữ liệu, AI, robot và phỏng vấn.")), grid("cs"),
      h("div", {}, h("h2", {}, "Từ cầu nối"), h("p", { class: "soft" }, "Gần giống nhau trong tiếng Anh và tiếng Pháp. Cột tiếng Anh kèm cụm từ dùng cho IELTS.")),
      h("div", { class: "panel" }, h("ul", { class: "words" }, D.bridge.map(wordRow)), h("button", { class: "go", type: "button", style: "justify-self:start", onclick: () => start("bridge") }, "Học từ cầu nối")),
      h("div", {}, h("h2", {}, "Cẩn thận, trông giống mà khác nghĩa")),
      h("div", { class: "panel" }, h("ul", { class: "words" }, D.falseFriends.map(([fr, en, vi, note]) => h("li", {}, sayBtn(fr), h("b", { class: "fr", lang: "fr" }, fr), h("span", {}, vi), h("span", { class: "soft" }, `Không phải “${en}”. ${note}`)))))
    ];
  }

  /* ---- Phát âm ---- */
  function sound() {
    const drillBtn = (label, about, go) => h("button", { class: "lesson", type: "button", onclick: go }, h("b", { style: "font-size:1.3rem" }, label), h("span", {}, about));
    return [
      h("div", {}, h("h2", {}, "Mười hai âm người Việt hay sai"), h("p", { class: "soft" }, "Mỗi âm khoảng 3 phút: xem cách đặt miệng, phân biệt hai từ gần giống, rồi thu âm và tự so.")),
      h("div", { class: "lessons" }, K.sounds.map((x) => h("button", { class: "lesson", type: "button", onclick: () => run_("sound", () => soundSteps(x)) }, h("b", { lang: "fr", class: "ipa" }, `[${x.ipa}]`), h("span", {}, x.title), h("small", { class: "soft" }, "Viết là: " + x.spell)))),
      h("div", { class: "two" },
        h("div", { class: "panel" }, h("h3", {}, "Những âm bạn có sẵn"), h("p", { class: "soft" }, "Đọc gần đúng ngay nhờ tiếng Việt."), h("dl", { class: "facts three" }, K.freeSounds.flatMap(([a, b, w]) => [h("dt", { lang: "fr" }, a), h("dd", {}, "≈ " + b), h("dd", { class: "row" }, h("b", { class: "fr", lang: "fr" }, w), sayBtn(w))]))),
        h("div", { class: "panel" }, h("h3", {}, "Sáu quy tắc đọc"), K.rules.map((x) => h("div", { class: "row", style: "flex-wrap:nowrap;align-items:start" }, sayBtn(x.say), h("p", {}, h("b", {}, x.title + ". "), x.text))))),
      h("div", {}, h("h2", {}, "Luyện tai"), h("p", { class: "soft" }, "Số, giá, giờ và ngày. Bài nghe A1 hỏi những thứ này rất nhiều.")),
      h("div", { class: "lessons" }, [["number", "Số", "0 đến 99"], ["price", "Giá tiền", "euro và xu"], ["time", "Giờ", "theo 24 giờ"], ["date", "Ngày", "ngày và tháng"]].map(([k, a, b]) => drillBtn(a, b, () => run_("ear", () => earSteps([k]))))),
      h("div", { class: "row" }, h("button", { class: "go", type: "button", onclick: () => launch("mouth") }, "Luyện nói bốn câu"))
    ];
  }

  /* ---- Luyện thi ---- */
  function exam(id) {
    const e = D.exams.find((x) => x.id === id) || D.exams[0];
    const drills = D.drills.filter((d) => e.levels.includes(d.level));
    const count = h("span", { class: "soft" });
    const key = "exam." + e.id;
    const upd = (t) => { const n = C.wordCount(t); count.textContent = `${n} từ, cần tối thiểu ${e.write.min}`; };
    const area = h("textarea", { "aria-label": "Bài viết", lang: e.write.lang, value: state.notes[key] || "", oninput: () => { state.notes[key] = area.value; save(); upd(area.value); } });
    upd(area.value);
    return [
      h("div", { class: "seg", role: "group", "aria-label": "Chọn kỳ thi", style: "justify-self:start" }, D.exams.map((x) => h("button", { type: "button", "aria-pressed": String(x === e), onclick: () => { location.hash = "exam/" + x.id; } }, x.name))),
      h("div", { class: "two" },
        h("div", { style: "display:grid;gap:.8rem;align-content:start" }, h("h2", {}, e.name), h("p", { class: "soft" }, e.goal), h("p", {}, e.pass), h("p", {}, h("a", { href: e.url, target: "_blank", rel: "noopener" }, "Xem trang chính thức trước khi đăng ký"))),
        h("dl", { class: "facts panel", style: "grid-template-columns:auto 1fr" }, e.facts.flatMap(([a, b]) => [h("dt", {}, a), h("dd", {}, b)]))),
      drills.length ? h("div", { class: "two" }, drills.map(drill)) : h("p", { class: "model" }, "Phần đọc và nghe IELTS nên luyện bằng đề chính thức. Ở đây bạn luyện nói, viết và vốn từ học thuật qua mục Từ cầu nối."),
      h("div", { class: "two" },
        h("div", { class: "panel" }, h("h3", {}, "Viết"), h("p", {}, e.write.prompt), area, count, reveal("Xem bài mẫu", () => [h("p", { class: "model" }, e.write.model)])),
        h("div", { class: "panel" }, h("h3", {}, "Nói"), h("p", { lang: e.speak.lang }, e.speak.prompt), timer(e.speak.seconds), reveal("Xem câu trả lời mẫu", () => [h("p", { class: "model", lang: e.speak.lang }, e.speak.model), sayBtn(e.speak.model, e.speak.lang)])))
    ];
  }
  function drill(d) {
    const listen = d.kind === "listen";
    const out = h("div", { "aria-live": "polite" });
    const order = C.shuffle(d.options.map((t, i) => ({ t, ok: i === d.answer })), Math.random);
    const btns = order.map((o) => h("button", { class: "opt", type: "button", onclick: (ev) => {
      btns.forEach((b, i) => { b.disabled = true; if (order[i].ok) b.classList.add("right"); });
      if (!o.ok) ev.currentTarget.classList.add("wrong");
      state.drills[d.id] = o.ok; save();
      out.replaceChildren(h("div", { class: "verdict " + (o.ok ? "ok" : "no") }, h("p", {}, d.why), listen && h("p", { lang: "fr", style: "margin-top:.5rem" }, d.text)));
    } }, o.t));
    return h("div", { class: "panel" }, h("div", { class: "row" }, h("h3", {}, listen ? "Nghe" : "Đọc"), h("span", { class: "soft" }, "Trình độ " + d.level)),
      listen ? h("div", { class: "row" }, sayBtn(d.text), h("span", {}, "Bấm để nghe")) : h("p", { lang: "fr", class: "model" }, d.text),
      h("p", {}, h("b", {}, d.q)), h("div", { class: "opts" }, btns), out);
  }

  /* ---- Hành trình ---- */
  function download(name, text, type) {
    const a = h("a", { href: URL.createObjectURL(new Blob([text], { type })), download: name });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function me() {
    const t = today(), cs = Object.values(state.cards), n = cs.length;
    const strong = cs.filter((s) => s.box >= 4).length;
    const start0 = C.addDays(t, -(12 * 7) - ((new Date().getDay() + 6) % 7));
    const cells = [];
    for (let d = start0; d <= t; d = C.addDays(d, 1)) { const v = state.days[d] || 0; cells.push(h("i", { class: v ? (v < 10 ? "l1" : v < 25 ? "l2" : "l3") : "", title: `${d}: ${v} câu` })); }
    const msg = h("p", { role: "status" });
    const file = h("input", { type: "file", accept: "application/json", hidden: true, onchange: async () => {
      try {
        const raw = JSON.parse(await file.files[0].text());
        if (!raw || raw.v !== 1) throw new Error();
        if (!confirm("Thay tiến độ hiện tại bằng dữ liệu trong file này?")) return;
        state = C.cleanState(raw, D.cards); save(); refreshScene(); render();
      } catch { msg.textContent = "Không đọc được file. Hãy chọn file .json đã tải từ TriPont."; }
      file.value = "";
    } });
    const acc = (line) => { const l = state.log.filter((e) => byId.get(e[1]).line === line); return l.length ? Math.round((100 * l.filter((e) => e[4]).length) / l.length) + "%" : "chưa có"; };
    return [
      h("h2", {}, "Hành trình của bạn"),
      h("div", { class: "stats" }, [[C.streak(state.days, t), "ngày liên tiếp"], [n, `trên ${D.cards.length} từ đã học`], [strong, "từ nhớ chắc"]].map(([a, b]) => h("div", {}, h("b", {}, String(a)), b))),
      h("div", { class: "panel" }, h("h3", {}, "13 tuần gần đây"), h("div", { class: "weeks", role: "img", "aria-label": `Đã học ${Object.keys(state.days).length} ngày` }, cells)),
      h("div", { class: "two" },
        h("div", { class: "panel" }, h("h3", {}, "Dữ liệu nghiên cứu"), h("p", {}, "Tỉ lệ trả lời đúng theo nhóm từ, tính từ nhật ký học trên máy này."),
          h("dl", { class: "facts" }, [["Nền tảng", acc("base")], ["CS", acc("cs")], ["Cầu nối", acc("bridge")], ["Số lần trả lời", String(state.log.length)]].flatMap(([a, b]) => [h("dt", {}, a), h("dd", {}, b)])),
          h("button", { class: "quiet", type: "button", disabled: !state.log.length, style: "justify-self:start", onclick: () => download("tripont-log.csv", C.toCsv(state.log, D.cards), "text/csv") }, "Tải nhật ký CSV")),
        h("div", { class: "panel" }, h("h3", {}, "Tiếng phim trường"), h("p", {}, "Tiếng máy ảnh khi đúng, tiếng clap khi xong một cảnh."), h("button", { class: "quiet", type: "button", "aria-pressed": String(state.sfx), style: "justify-self:start", onclick: () => { state.sfx = !state.sfx; save(); knock("ok"); render(); } }, state.sfx ? "Đang bật, bấm để tắt" : "Đang tắt, bấm để bật")),
        h("div", { class: "panel" }, h("h3", {}, "Sao lưu"), h("p", {}, saveFailed ? "Trình duyệt đang chặn lưu dữ liệu. Hãy tải file sao lưu trước khi đóng trang." : "Tiến độ chỉ nằm trong trình duyệt này. Tải file để chuyển sang máy khác."),
          h("div", { class: "row" }, h("button", { class: "quiet", type: "button", onclick: () => download(`tripont-${t}.json`, JSON.stringify(state), "application/json") }, "Tải file sao lưu"), h("button", { class: "quiet", type: "button", onclick: () => file.click() }, "Nhập file"), file), msg))
    ];
  }

  /* ---- Buổi học ---- */
  const stage = $("stage");
  let run = null;
  function wordSteps(unit) {
    const pl = plan(), fresh = !unit && pl.phase !== "free" && pl.phase !== "past" ? pl.fresh : undefined;
    const steps = C.buildSession(D.cards, state.cards, state.minutes, today(), { unit, fresh, canListen: true });
    if (steps.length) return steps;
    // Không còn từ mới hay từ đến hạn: luyện thêm, không đổi lịch ôn.
    const pool = D.cards.filter((c) => (unit ? c.unit === unit : true) && state.cards[c.id]);
    return C.shuffle(pool, Math.random).slice(0, 8).map((card, i) => ({ card, mode: C.modeFor(card, state.cards[card.id].box, i, true), extra: true }));
  }
  const level = () => C.ladder(state.tasks, today(), K.sounds.length, K.verbs.length);
  const soundToday = () => K.sounds[level().sound];
  function soundSteps(x) {
    const steps = [{ mode: "sound", sound: x }];
    C.shuffle([...x.pairs, ...x.pairs.map(([a, b]) => [b, a])], Math.random).forEach(([say, other]) =>
      steps.push({ mode: "ask", tint: "listen", kind: "Bạn nghe thấy từ nào?", say, answer: say, options: C.shuffle([say, other], Math.random), lang: "fr", after: `Bạn vừa nghe: ${say}. Từ kia là: ${other}.` }));
    x.words.slice(0, 2).forEach((w) => steps.push({ mode: "voice", text: w }));
    return steps;
  }
  function earSteps(kinds, top) {
    const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
    const teach = !top ? null : top === 20 ? range(0, 20) : top === 60 ? [20, 21, 22, 30, 31, 40, 41, 50, 51, 60] : kinds.length === 1 ? [70, 71, 72, 77, 80, 81, 85, 90, 91, 99] : null;
    const intro = teach ? [{ mode: "table", tint: "sound", title: "Bấm từng số để nghe", rows: teach.map((n) => [String(n), C.frNumber(n), C.frNumber(n)]) }] : [];
    return intro.concat(Array.from({ length: 8 }, (_, i) => {
      const it = C.earItem(kinds[i % kinds.length], Math.random, top);
      return { mode: "ask", tint: "listen", kind: "Bạn nghe thấy gì?", say: it.say, answer: it.answer, options: it.options, after: it.text, slow: true };
    }));
  }
  function verbSteps(all) {
    const lv = level(), open = all ? K.verbs : K.verbs.slice(0, lv.verbs), last = open[open.length - 1];
    const card = { mode: "table", tint: "sound", title: `${last.inf}: ${last.vi}`, rows: last.forms.map((f, i) => { const who = i === 0 && /^[aeéih]/.test(f) ? "j'" : K.people[i]; return [who, f, who + (who === "j'" ? "" : " ") + f]; }) };
    return (all ? [] : [card]).concat(Array.from({ length: 8 }, (_, i) => {
    // Một nửa số câu dành cho động từ mới nhất.
    const it = C.verbItem(all || i % 2 ? open : [last], K.people, Math.random, K.verbs);
    return { mode: "ask", tint: "build", kind: `${it.inf}: ${it.vi}`, big: `${it.who.trim()} …`, bigLang: "fr", answer: it.answer, options: it.options, lang: "fr", after: it.text, sayAfter: it.text };
    }));
  }
  function mouthSteps() {
    const mine = C.shuffle(D.cards.filter((c) => state.cards[c.id] && C.pieces(c.exFr).length > 2), Math.random).slice(0, 3);
    const u = [...D.units].reverse().find((x) => x.line === "base" && unitSeen(x.id) >= 4) || D.units[0];
    const list = mine.length ? mine : D.words.slice(0, 3);
    return [...list.map((c) => ({ mode: "voice", text: c.exFr, vi: c.exVi })), { mode: "voice", text: u.speak.frA, vi: `Trả lời câu hỏi: ${u.speak.fr}` }];
  }
  const TASK = {
    sound: { name: "Phát âm", still: "micro", min: 3, about: () => soundToday().title, make: () => soundSteps(soundToday()) },
    words: { name: "Từ vựng", still: "facade", about: (due) => (due ? `${due} từ cần ôn, thêm từ mới` : "Từ mới, lịch ôn tự tính"), make: () => wordSteps() },
    verbs: { name: "Chia động từ", still: "bobine", min: 2, about: () => (level().verbs < 2 ? "Bắt đầu với être" : `${level().verbs} động từ đã mở`), make: () => verbSteps() },
    ear: { name: "Luyện tai", still: "cabine", min: 3, about: () => (level().kinds.length > 1 ? "Số, giờ, giá, ngày" : `Số từ 0 đến ${level().top}`), make: () => earSteps(level().kinds, level().top) },
    mouth: { name: "Luyện nói", still: "tunnel", min: 3, about: () => "Nghe, thu âm, so lại", make: mouthSteps }
  };
  const launch = (task) => run_(task, TASK[task].make);
  const start = (unit) => run_("words", () => wordSteps(unit));
  function run_(task, make) {
    const steps = make();
    const back = run ? run.back : document.activeElement;
    if (run && run.stop) run.stop();
    run = { steps, task, make, i: 0, right: 0, asked: 0, combo: 0, best: 0, fresh: steps.filter((s) => s.mode === "meet").length, back };
    document.body.style.overflow = "hidden"; stage.hidden = false;
    show();
  }
  function close() {
    if (!run) return;
    const back = run.back; if (run.stop) run.stop(); run = null; keyNext = null;
    hush();
    stage.hidden = true; document.body.style.overflow = ""; stage.replaceChildren();
    refreshScene(); render(); if (back && back.isConnected) back.focus();
  }
  let keyNext = null, keyPick = null, shownAt = 0;
  /* Nền buổi học: thẻ chữ một màu kiểu phim Pháp những năm 60. */
  function frame(kids) {
    const step = h("div", { class: "step", tabindex: "-1" }, kids);
    const bar = h("i", { style: `transform:scaleX(${run.i / run.steps.length})` });
    stage.replaceChildren(h("div", { class: "stage-top" }, h("button", { class: "x", type: "button", "aria-label": "Dừng buổi học", onclick: close }, "×"), h("div", { class: "track" }, bar), h("span", { class: "combo" }, run.combo > 1 ? `${run.combo} liên tiếp` : "")), step);
    stage.scrollTop = 0; stage.dataset.mode = run.steps[run.i] ? run.steps[run.i].tint || run.steps[run.i].mode : "finish";
    return step;
  }
  const advance = () => { run.i++; show(); };
  const nextBtn = (label) => { const b = h("button", { class: "go next", type: "button", onclick: advance }, label || "Tiếp tục"); keyNext = b; return b; };

  function show() {
    keyNext = null; keyPick = null;
    if (run.i >= run.steps.length) return finish();
    if (run.stop) { run.stop(); run.stop = null; }
    const s = run.steps[run.i];
    shownAt = performance.now();
    if (s.mode === "meet") return meet(s.card);
    if (s.mode === "match") return match(s.cards);
    if (s.mode === "sound") return soundCard(s.sound);
    if (s.mode === "table") return table(s);
    if (s.mode === "ask") return ask(s);
    if (s.mode === "voice") return voice(s);
    ({ choose, reverse: choose, listen: choose, type: typing, build })[s.mode](s);
  }
  function meet(c) {
    const f = frame([h("p", { class: "kind" }, c.line === "bridge" ? "Từ cầu nối Anh, Pháp" : "Từ mới"), shot(c), h("div", { class: "row", style: "justify-content:center" }, sayBtn(c.fr), sayBtn(c.exFr), h("span", { class: "soft" }, "Nghe từ, nghe cả câu, rồi đọc theo")), nextBtn("Đã rõ")]);
    f.focus(); speak(c.fr);
  }
  function soundCard(x) {
    const f = frame([h("p", { class: "kind" }, "Viết là " + x.spell), h("p", { class: "ask fr ipa", lang: "fr" }, `[${x.ipa}]`), h("p", { class: "how" }, x.how), h("p", { class: "verdict no" }, x.trap),
      h("div", { class: "tiles", lang: "fr" }, x.words.map((w) => h("button", { type: "button", onclick: () => speak(w, "fr", 0.7) }, w))), nextBtn("Đã đọc theo 4 từ")]);
    f.focus(); speak(x.words[0], "fr", 0.7);
  }
  function table(s) {
    frame([h("p", { class: "kind" }, "Xem và nghe trước, lát nữa mình hỏi"), h("p", { class: "ask", style: "font-size:clamp(1.7rem,5vw,2.6rem)" }, s.title),
      h("div", { class: "tiles pairs" }, s.rows.map(([a, b, say]) => h("button", { type: "button", onclick: () => speak(say) }, h("span", { class: "soft" }, a), h("b", { lang: "fr" }, b)))), nextBtn("Hỏi mình đi")]).focus();
  }
  function ask(s) {
    const btns = s.options.map((o, i) => h("button", { class: "opt", type: "button", lang: s.lang, onclick: () => pick(i) }, o));
    const pick = (i) => {
      keyPick = null;
      const ok = s.options[i] === s.answer;
      btns.forEach((b, j) => { b.disabled = true; if (s.options[j] === s.answer) b.classList.add("right"); });
      if (!ok) btns[i].classList.add("wrong");
      run.asked++; if (ok) { run.right++; run.combo++; run.best = Math.max(run.best, run.combo); } else run.combo = 0;
      state.days[today()] = (state.days[today()] || 0) + 1; save();
      knock(ok ? "ok" : "no");
      if (!ok && !s.again) run.steps.splice(Math.min(run.i + 3, run.steps.length), 0, { ...s, again: true, options: C.shuffle(s.options, Math.random) });
      stage.querySelector(".step").append(h("div", { class: "verdict " + (ok ? "ok" : "no"), role: "status" }, h("p", { lang: "fr" }, h("b", {}, s.after)), s.say && h("div", { class: "row", style: "margin-top:.5rem" }, sayBtn(s.say), slowBtn(s.say))), nextBtn());
      keyNext.focus(); keyNext.scrollIntoView({ block: "nearest" });
      if (s.sayAfter) speak(s.sayAfter); else if (!ok && s.say) speak(s.say, "fr", 0.6);
    };
    frame([h("p", { class: "kind" }, s.kind), s.say ? sayBtn(s.say, "fr", "big-say") : h("p", { class: "ask", lang: s.bigLang }, s.big), s.say && s.slow && h("div", { class: "row", style: "justify-content:center" }, slowBtn(s.say)), h("div", { class: "opts" }, btns)]).focus();
    keyPick = (i) => btns[i] && !btns[i].disabled && pick(i);
    if (s.say) speak(s.say);
  }

  /* Thu âm rồi nghe lại. Âm thanh ở trong máy, đổi câu là xóa. */
  function voice(s) {
    const out = h("div", { class: "voice-out", "aria-live": "polite" });
    let rec = null, stream = null, url = "", sr = null, gone = false;
    const release = () => { if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; };
    run.stop = () => { gone = true; if (rec && rec.state === "recording") rec.stop(); if (sr) sr.abort(); release(); if (url) URL.revokeObjectURL(url); };
    const canRec = !!(navigator.mediaDevices && window.MediaRecorder);
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recBtn = h("button", { class: "go", type: "button", onclick: async () => {
      if (rec && rec.state === "recording") return rec.stop();
      hush();
      recBtn.disabled = true;
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
      catch { recBtn.disabled = false; return void out.replaceChildren(h("p", {}, "Chưa dùng được micro. Hãy cho phép micro ở biểu tượng cạnh thanh địa chỉ, hoặc đọc to theo mẫu rồi bấm Tiếp tục.")); }
      recBtn.disabled = false;
      if (gone) return release();
      const parts = [];
      rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => parts.push(e.data);
      rec.onstop = () => {
        release(); recBtn.textContent = "Thu lại";
        if (gone) return;
        if (url) URL.revokeObjectURL(url);
        url = URL.createObjectURL(new Blob(parts, { type: rec.mimeType }));
        const audio = h("audio", { src: url, controls: true });
        out.replaceChildren(h("p", {}, "Nghe bạn, rồi nghe mẫu. Khác nhau ở âm nào?"), audio);
        audio.play().catch(() => {});
      };
      rec.start(); recBtn.textContent = "Đang thu, bấm để dừng";
      setTimeout(() => { if (rec && rec.state === "recording") rec.stop(); }, 20000);
    } }, "Thu âm giọng tôi");
    const hearBtn = Rec && h("button", { class: "quiet", type: "button", onclick: () => {
      hush();
      if (sr) sr.abort();
      sr = new Rec(); sr.lang = "fr-FR"; sr.maxAlternatives = 3;
      hearBtn.textContent = "Đang nghe, đọc đi";
      sr.onresult = (e) => {
        const alt = [...e.results[0]].map((a) => a.transcript);
        const ok = alt.some((t) => ["exact", "accent"].includes(C.checkAnswer(t, s.text)));
        out.replaceChildren(h("div", { class: "verdict " + (ok ? "ok" : "no") }, ok ? "Máy hiểu đúng cả câu." : h("span", {}, "Máy nghe thành: ", h("b", { lang: "fr" }, alt[0]))));
      };
      sr.onerror = (e) => { if (!gone && e.error !== "aborted") out.replaceChildren(h("p", {}, e.error === "no-speech" ? "Chưa nghe thấy tiếng. Bấm rồi đọc ngay nhé." : "Trình duyệt này chưa nhận được giọng nói. Hãy dùng nút Thu âm.")); };
      sr.onend = () => { hearBtn.textContent = "Máy nghe có hiểu không?"; };
      try { sr.start(); } catch { hearBtn.textContent = "Máy nghe có hiểu không?"; }
    } }, "Máy nghe có hiểu không?");
    frame([h("p", { class: "kind" }, "Nghe, rồi nói theo"), h("p", { class: "ask fr", lang: "fr", style: s.text.length > 24 ? "font-size:clamp(1.6rem,5vw,2.6rem)" : "" }, s.text), s.vi && h("p", { class: "kind" }, s.vi),
      h("div", { class: "row", style: "justify-content:center" }, sayBtn(s.text), slowBtn(s.text), canRec && recBtn, hearBtn), out,
      hearBtn && h("p", { class: "kind", style: "font-size:.9rem" }, "Bản thu nằm trong máy bạn. Nút Máy nghe có thể gửi giọng nói tới dịch vụ của trình duyệt."), nextBtn()]).focus();
    speak(s.text);
  }

  function settle(s, ok, note) {
    const c = s.card, ms = Math.round(performance.now() - shownAt);
    run.asked++; if (ok) { run.right++; run.combo++; run.best = Math.max(run.best, run.combo); } else run.combo = 0;
    if (!s.again && !s.extra) {
      const before = state.cards[c.id];
      state.log.push([Date.now(), c.id, s.mode, before ? before.box : 0, ok ? 1 : 0, ms]);
      if (state.log.length > C.LOG_MAX) state.log.shift();
      state.cards[c.id] = C.grade(before, ok, today());
    }
    state.days[today()] = (state.days[today()] || 0) + 1;
    save();
    if (!ok) run.steps.splice(Math.min(run.i + 4, run.steps.length), 0, { card: c, mode: "choose", again: true });
    const step = stage.querySelector(".step");
    knock(ok ? "ok" : "no");
    const praise = ["Très bien !", "Parfait !", "Bravo !", "Exactement !"][run.right % 4];
    step.append(h("div", { class: "verdict " + (ok ? "ok" : "no"), role: "status" }, h("p", {}, note || (ok ? praise : "Chưa đúng, lát nữa mình hỏi lại.")), h("p", {}, h("b", { lang: "fr" }, c.fr), ` = ${c.en} = ${c.vi}`), h("p", { lang: "fr" }, c.exFr)), nextBtn());
    keyNext.focus(); keyNext.scrollIntoView({ block: "nearest" });
    speak(s.mode === "build" ? c.exFr : c.fr);
  }
  function choose(s) {
    const c = s.card, rev = s.mode === "reverse", field = rev ? "fr" : "vi";
    const opts = C.options(c, D.cards, field, Math.random);
    const btns = opts.map((o, i) => h("button", { class: "opt", type: "button", lang: rev ? "fr" : "vi", onclick: () => pick(i) }, o[field]));
    const pick = (i) => {
      keyPick = null;
      btns.forEach((b, j) => { b.disabled = true; if (opts[j] === c) b.classList.add("right"); });
      if (opts[i] !== c) btns[i].classList.add("wrong");
      settle(s, opts[i] === c);
    };
    const head = s.mode === "listen" ? [h("p", { class: "kind" }, "Bạn nghe thấy từ nào?"), sayBtn(c.fr, "fr", "big-say")]
      : rev ? [h("p", { class: "kind" }, "Tiếng Pháp nói thế nào?"), h("p", { class: "ask" }, c.en), h("p", { class: "kind" }, c.vi)]
      : [h("p", { class: "kind" }, "Nghĩa là gì?"), h("p", { class: "ask fr", lang: "fr" }, c.fr)];
    frame([head, h("div", { class: "opts" }, btns)]).focus();
    keyPick = (i) => btns[i] && !btns[i].disabled && pick(i);
    if (s.mode === "listen") speak(c.fr);
  }
  function typing(s) {
    const c = s.card;
    const input = h("input", { class: "answer", lang: "fr", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": "Gõ tiếng Pháp" });
    const ok = h("button", { class: "go next", type: "submit" }, "Kiểm tra");
    const keys = h("div", { class: "keys" }, [..."éèêàâçùûîôœ'"].map((k) => h("button", { type: "button", "aria-label": "Chèn " + k, onclick: () => { input.setRangeText(k, input.selectionStart, input.selectionEnd, "end"); input.focus(); } }, k)));
    const form = h("form", { style: "display:grid;gap:1.2rem", onsubmit: (e) => {
      e.preventDefault(); if (input.disabled || !input.value.trim()) return;
      input.disabled = true; ok.remove(); keys.remove();
      const r = C.checkAnswer(input.value, c.fr);
      settle(s, r === "exact" || r === "accent", r === "accent" ? "Đúng rồi, nhớ thêm dấu nhé." : r === "article" ? "Đúng từ, nhưng mạo từ chưa đúng. Học luôn cả le, la." : "");
    } }, input, keys, ok);
    frame([h("p", { class: "kind" }, "Gõ bằng tiếng Pháp" + (/^(le |la |les |l')/.test(c.fr) ? ", kèm le, la, les hoặc l'" : "")), h("p", { class: "ask" }, c.en), h("p", { class: "kind" }, c.vi), form]);
    input.focus();
  }
  function build(s) {
    const c = s.card, words = C.pieces(c.exFr);
    let tiles = C.shuffle(words.map((w, i) => ({ w, i })), Math.random);
    if (tiles.every((t, i) => t.i === i)) tiles = tiles.reverse();
    const picked = [];
    const line = h("div", { class: "tiles built", "aria-label": "Câu của bạn", lang: "fr" });
    const check = h("button", { class: "go next", type: "button", disabled: true, onclick: () => {
      const ok = picked.map((p) => p.t.w).join(" ") === words.join(" ");
      check.remove(); pool.remove(); line.querySelectorAll("button").forEach((b) => { b.disabled = true; b.style.opacity = 1; });
      settle(s, ok);
    } }, "Kiểm tra");
    const paint = () => { line.replaceChildren(...picked.map((p, k) => h("button", { type: "button", onclick: () => { p.b.disabled = false; picked.splice(k, 1); paint(); } }, p.t.w))); check.disabled = picked.length !== words.length; };
    const pool = h("div", { class: "tiles", lang: "fr" }, tiles.map((t) => { const b = h("button", { type: "button", onclick: () => { b.disabled = true; picked.push({ t, b }); paint(); } }, t.w); return b; }));
    frame([h("p", { class: "kind" }, "Ghép thành câu tiếng Pháp"), h("p", { class: "ask", style: "font-size:clamp(1.5rem,5vw,2.4rem)" }, c.exEn), h("p", { class: "kind" }, c.exVi), line, pool, check]).focus();
  }
  function match(cards) {
    const tiles = C.shuffle(cards.flatMap((c) => [{ c, t: c.fr, l: "fr" }, { c, t: c.en, l: "en" }]), Math.random);
    let held = null, left = cards.length;
    const t0 = performance.now();
    const btns = tiles.map((x) => h("button", { class: "opt " + x.l, type: "button", lang: x.l, onclick: (e) => {
      const b = e.currentTarget;
      if (x.l === "fr") speak(x.t);
      if (!held || held.x.l === x.l) { if (held) held.b.classList.remove("held"); held = { x, b }; b.classList.add("held"); return; }
      if (held.x.c === x.c) {
        [b, held.b].forEach((q) => { q.disabled = true; q.classList.add("gone"); }); held = null;
        if (!--left) { step.append(h("p", { class: "verdict ok", role: "status" }, `Nối xong trong ${((performance.now() - t0) / 1000).toFixed(1)} giây.`), nextBtn()); keyNext.focus(); }
      } else { const o = held.b; [b, o].forEach((q) => q.classList.add("wrong")); held = null; o.classList.remove("held"); setTimeout(() => [b, o].forEach((q) => q.classList.remove("wrong")), 450); }
    } }, x.t));
    const step = frame([h("p", { class: "kind" }, "Nối nhanh Pháp với Anh"), h("div", { class: "opts", style: "grid-template-columns:1fr 1fr" }, btns)]);
    step.focus();
  }
  function finish() {
    run.i = run.steps.length;
    const t = today();
    if (!(state.tasks[t] || []).includes(run.task)) state.tasks[t] = [...(state.tasks[t] || []), run.task];
    state.days[t] = Math.max(state.days[t] || 0, 1); save();
    knock("clap");
    const next = nextTask(), pct = run.asked ? Math.round((run.right / run.asked) * 100) : null;
    const river = () => { close(); location.hash = "home"; scrollTo(0, 0); scene.burst(); };
    const b = h("button", { class: "go next", type: "button", onclick: next ? () => launch(next) : river }, next ? `Cảnh tiếp: ${TASK[next].name}, ${taskMinutes(next)} phút` : "Xem thành phố lên đèn");
    keyNext = b;
    frame([h("p", { class: "ask", lang: "fr" }, next ? "Coupez\u00a0!" : "Fin"),
      h("p", {}, [run.fresh ? `${run.fresh} ô cửa mới vừa sáng đèn.` : "", pct == null ? "" : `Đúng ${pct}%, dài nhất ${run.best} câu liên tiếp.`, next ? "Cắt! Cảnh này quay đạt." : "Hết phim hôm nay."].filter(Boolean).join(" ")),
      h("div", { class: "lamps big", role: "img", "aria-label": `Xong ${doneToday().length} trên ${C.TASKS.length} phần hôm nay` }, C.TASKS.map((x) => h("i", { class: doneToday().includes(x) ? "on" : "" }))),
      saveFailed && h("p", { class: "verdict no" }, "Trình duyệt không cho lưu tiến độ. Vào Hành trình để tải file sao lưu."), b,
      h("div", { class: "row", style: "justify-content:center" }, h("button", { class: "quiet", type: "button", onclick: () => run_(run.task, run.make) }, "Lặp lại phần này"), next && h("button", { class: "quiet", type: "button", onclick: river }, "Nghỉ, lát học tiếp"))]).classList.add("finish");
    b.focus();
  }
  document.addEventListener("keydown", (e) => {
    if (!run) return;
    if (e.key === "Escape") return close();
    if (e.key === "Tab") {
      const f = [...stage.querySelectorAll("button:not(:disabled), input:not(:disabled), audio")];
      if (e.shiftKey && (document.activeElement === f[0] || !f.includes(document.activeElement))) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      return;
    }
    if (e.target.tagName === "INPUT") return;
    if (/^[1-4]$/.test(e.key) && keyPick) keyPick(+e.key - 1);
    else if (e.key === "Enter" && keyNext && e.target.tagName !== "BUTTON") { e.preventDefault(); keyNext.click(); }
  });

  /* ---- Điều hướng ---- */
  const VIEWS = { home, sound, lessons, exam, me };
  function render() {
    const [v, id] = location.hash.slice(1).split("/");
    const name = VIEWS[v] ? v : "home";
    document.body.classList.toggle("at-home", name === "home");
    document.querySelectorAll("#nav a").forEach((a) => (a.hash === "#" + name ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
    $("main").replaceChildren(...VIEWS[name](id));
  }
  addEventListener("hashchange", () => { if (run) close(); else render(); scrollTo(0, 0); });
  refreshScene(); render();
})();
