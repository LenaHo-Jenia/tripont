/* Phần lõi không đụng tới giao diện, nên kiểm thử được bằng Node. */
(function (root) {
  const INTERVALS = [1, 1, 3, 7, 16, 35, 70]; // số ngày chờ ứng với từng hộp
  const PLANS = { 3: { fresh: 3, review: 8 }, 7: { fresh: 5, review: 18 }, 15: { fresh: 9, review: 40 } };

  const MODES = ["choose", "listen", "reverse", "build", "type"];
  const LOG_MAX = 20000;

  const pad = (n) => String(n).padStart(2, "0");
  const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  function addDays(key, n) {
    const [y, m, d] = key.split("-").map(Number);
    return dayKey(new Date(y, m - 1, d + n));
  }

  const clean = (s) => s.toLowerCase().replace(/[’‘`]/g, "'").replace(/œ/g, "oe").replace(/[?!.,;:]/g, " ").replace(/\s+/g, " ").trim();
  const bare = (s) => clean(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const noArticle = (s) => s.replace(/^(le |la |les |l'|un |une |des )/, "");

  /* exact: đúng hết. accent: thiếu dấu, vẫn tính đúng. article: sai hoặc thiếu mạo từ. wrong: sai. */
  function checkAnswer(input, answer) {
    if (!clean(input)) return "wrong";
    if (clean(input) === clean(answer)) return "exact";
    if (bare(input) === bare(answer)) return "accent";
    if (/^(le |la |les |l')/.test(clean(answer)) && noArticle(bare(input)) === noArticle(bare(answer))) return "article";
    return "wrong";
  }

  function grade(state, ok, today) {
    const box = state ? state.box : 0;
    const next = ok ? Math.min(box + 1, INTERVALS.length - 1) : Math.max(box - 2, 0);
    return { box: next, due: addDays(today, INTERVALS[next]), seen: state ? state.seen : today };
  }

  function shuffle(list, rng) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function options(card, all, field, rng) {
    const seen = new Set([card[field]]);
    const near = shuffle(all.filter((c) => c.line === card.line && c.id !== card.id), rng);
    const far = shuffle(all.filter((c) => c.line !== card.line), rng);
    const picked = [];
    for (const c of near.concat(far)) {
      if (picked.length === 3) break;
      if (!seen.has(c[field])) { seen.add(c[field]); picked.push(c); }
    }
    return shuffle([card, ...picked], rng);
  }

  /* Tách câu thành các mảnh, giữ dấu câu dính với từ đứng trước. */
  const pieces = (sentence) => sentence.replace(/ ([?!;:])/g, "\u00a0$1").split(" ");

  /* Chọn kiểu bài theo độ thuộc, đổi liên tục để không lặp một kiểu quá hai lần. */
  function modeFor(card, box, index, canListen) {
    const n = pieces(card.exFr).length;
    const pool = box === 0 ? ["choose", "listen"] : box === 1 ? ["listen", "build", "reverse"] : ["type", "build", "listen"];
    const usable = pool.filter((m) => (m !== "listen" || canListen) && (m !== "build" || (n >= 3 && n <= 9)));
    return usable.length ? usable[index % usable.length] : box > 1 ? "type" : "choose";
  }

  function buildSession(cards, progress, minutes, today, opts) {
    const o = opts || {};
    const rng = o.rng || Math.random;
    const plan = PLANS[minutes] || PLANS[7];
    const pool = o.unit ? cards.filter((c) => c.unit === o.unit) : cards;
    const due = pool.filter((c) => progress[c.id] && progress[c.id].due <= today)
      .sort((a, b) => (progress[a.id].due < progress[b.id].due ? -1 : 1)).slice(0, plan.review);
    // Còn nhiều từ cần ôn thì tạm bớt từ mới.
    const want = Number.isInteger(o.fresh) ? o.fresh : plan.fresh;
    const room = due.length >= plan.review ? Math.ceil(want / 3) : want;
    const fresh = pool.filter((c) => !progress[c.id]).slice(0, room);
    const steps = [];
    let k = 0;
    const quiz = (card, box) => steps.push({ card, mode: modeFor(card, box, k++, !!o.canListen) });
    const reviews = shuffle(due, rng);
    const groups = [];
    for (let i = 0; i < fresh.length; i += 3) groups.push(fresh.slice(i, i + 3));
    const chunk = Math.ceil(reviews.length / (groups.length + 1)) || 0;
    reviews.splice(0, chunk).forEach((c) => quiz(c, progress[c.id].box));
    groups.forEach((g) => {
      g.forEach((card) => steps.push({ card, mode: "meet" }));
      shuffle(g, rng).forEach((c) => quiz(c, 0));
      reviews.splice(0, chunk).forEach((c) => quiz(c, progress[c.id].box));
    });
    const used = [...new Map(steps.map((s) => [s.card.id, s.card])).values()];
    if (used.length >= 4) steps.push({ mode: "match", cards: shuffle(used, rng).slice(0, 4) });
    return steps;
  }

  function streak(days, today) {
    let key = days[today] ? today : addDays(today, -1);
    let n = 0;
    while (days[key]) { n++; key = addDays(key, -1); }
    return n;
  }

  const wordCount = (s) => (s.trim().match(/[^\s]+/g) || []).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

  /* Dữ liệu nhập từ file không đáng tin, nên chỉ giữ những gì hợp lệ. */
  function cleanState(raw, cards) {
    const out = { v: 1, cards: {}, days: {}, notes: {}, drills: {}, log: [], tasks: {}, exam: "", minutes: 3, sfx: true };
    if (!raw || typeof raw !== "object") return out;
    const isDay = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
    const ids = new Set(cards.map((c) => c.id));
    for (const [id, s] of Object.entries(raw.cards || {})) {
      if (ids.has(id) && s && Number.isInteger(s.box) && s.box >= 0 && s.box < INTERVALS.length && isDay(s.due))
        out.cards[id] = { box: s.box, due: s.due, seen: isDay(s.seen) ? s.seen : s.due };
    }
    for (const [d, n] of Object.entries(raw.days || {})) if (isDay(d) && Number.isFinite(n) && n > 0) out.days[d] = n;
    for (const [k, t] of Object.entries(raw.notes || {})) if (typeof t === "string") out.notes[k] = t.slice(0, 20000);
    for (const [k, t] of Object.entries(raw.drills || {})) if (typeof t === "boolean") out.drills[k] = t;
    for (const [d, t] of Object.entries(raw.tasks || {})) if (isDay(d) && Array.isArray(t)) out.tasks[d] = TASKS.filter((x) => t.includes(x));
    if (raw.sfx === false) out.sfx = false;
    if (isDay(raw.exam)) out.exam = raw.exam;
    if (Array.isArray(raw.log)) out.log = raw.log.filter((e) => Array.isArray(e) && e.length === 6 && Number.isFinite(e[0]) && ids.has(e[1]) && MODES.includes(e[2]) && Number.isInteger(e[3])
      && (e[4] === 0 || e[4] === 1) && Number.isFinite(e[5])).slice(-LOG_MAX);
    if (PLANS[raw.minutes]) out.minutes = raw.minutes;
    return out;
  }

  /* Nhật ký học để phân tích: mỗi dòng là một lần trả lời đầu tiên trong buổi. */
  function toCsv(log, cards) {
    const byId = new Map(cards.map((c) => [c.id, c]));
    const cell = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
    const rows = log.map(([ts, id, mode, box, ok, ms]) => {
      const c = byId.get(id);
      return [new Date(ts).toISOString(), c.fr, c.en, c.line, mode, box, ok, ms].map(cell).join(",");
    });
    return ["time,french,english,group,exercise,box_before,correct,response_ms", ...rows].join("\n") + "\n";
  }

  const ONES = "zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf".split(" ");
  const TENS = { 20: "vingt", 30: "trente", 40: "quarante", 50: "cinquante", 60: "soixante" };
  function frNumber(n) {
    if (n < 20) return ONES[n];
    if (n === 100) return "cent";
    if (n === 80) return "quatre-vingts";
    if (n > 80) return "quatre-vingt-" + ONES[n - 80];
    if (n === 71) return "soixante et onze";
    if (n > 69) return "soixante-" + ONES[n - 60];
    const t = Math.floor(n / 10) * 10, u = n % 10;
    return u === 0 ? TENS[t] : u === 1 ? TENS[t] + " et un" : `${TENS[t]}-${ONES[u]}`;
  }
  const MONTHS = "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split(" ");
  const pickFrom = (list, rng) => list[Math.floor(rng() * list.length)];
  function finishOptions(right, wrong, rng) {
    const all = [right];
    for (const w of shuffle(wrong, rng)) if (all.length < 4 && !all.includes(w)) all.push(w);
    return shuffle(all, rng);
  }

  /* Câu nghe số, giá, giờ, ngày: phần dễ mất điểm nhất ở bài nghe A1. */
  /* Mỗi loại có 60 câu cố định để thu âm sẵn. Phương án vẫn xáo mỗi lần. */
  const pools = {};
  function earPool(kind) {
    if (!pools[kind]) {
      let x = { price: 11, time: 23, date: 37 }[kind];
      const rng = () => (x = (x * 16807) % 2147483647) / 2147483647;
      const seen = new Map();
      while (seen.size < 60) { const it = makeEar(kind, rng); seen.set(it.text, it); }
      pools[kind] = [...seen.values()];
    }
    return pools[kind];
  }
  function earItem(kind, rng, top) {
    if (kind === "number") return makeEar(kind, rng, top);
    const it = pickFrom(earPool(kind), rng);
    return { ...it, options: shuffle(it.options, rng) };
  }
  function makeEar(kind, rng, top) {
    if (kind === "number") {
      const max = top || 99, n = Math.floor(rng() * (max + 1));
      const near = [n + 10, n - 10, n + 1, n - 1, n + 20, n - 20, (n % 10) * 10 + Math.floor(n / 10)].filter((x) => x >= 0 && x <= Math.max(max, 20) && x !== n);
      for (let x = 2; near.length < 6; x++) near.push(n >= x ? n - x : n + x);
      return { say: frNumber(n), text: frNumber(n), answer: String(n), options: finishOptions(String(n), near.map(String), rng) };
    }
    if (kind === "price") {
      const e = 2 + Math.floor(rng() * 60), c = pickFrom([10, 20, 25, 40, 50, 60, 75, 80, 95], rng);
      const f = (a, b) => `${a},${b} €`;
      const text = `${frNumber(e)} euros ${frNumber(c)}`;
      return { say: text, text, answer: f(e, c), options: finishOptions(f(e, c), [f(e + 10, c), f(e, c === 50 ? 15 : 50), f(e + 1, c), f(e, c === 40 ? 14 : 40), f(e + 20, c)], rng) };
    }
    if (kind === "time") {
      const hr = 1 + Math.floor(rng() * 22), m = pickFrom([0, 5, 10, 15, 20, 30, 40, 45, 50], rng);
      const f = (a, b) => `${a} h ${pad(b)}`;
      const word = hr === 1 || hr === 21 ? (hr === 1 ? "une" : "vingt et une") : frNumber(hr);
      const text = `${word} heure${hr > 1 ? "s" : ""}${m ? " " + frNumber(m) : ""}`;
      return { say: text, text, answer: f(hr, m), options: finishOptions(f(hr, m), [f(hr + 1, m), f(hr, m === 15 ? 50 : 15), f(hr > 10 ? hr - 10 : hr + 10, m), f(hr, m === 40 ? 14 : 40), f(hr > 1 ? hr - 1 : hr + 2, m)], rng) };
    }
    const d = 1 + Math.floor(rng() * 28), m = Math.floor(rng() * 12);
    const f = (a, b) => `${a}/${b + 1}`;
    const text = `le ${d === 1 ? "premier" : frNumber(d)} ${MONTHS[m]}`;
    return { say: text, text, answer: f(d, m), options: finishOptions(f(d, m), [f(d, (m + 1) % 12), f(d > 10 ? d - 10 : d + 10, m), f(d, (m + 6) % 12), f(d === 28 ? 27 : d + 1, m)], rng) };
  }

  function verbItem(verbs, people, rng, pool) {
    const bank = pool || verbs;
    const v = pickFrom(verbs, rng), i = Math.floor(rng() * 6), form = v.forms[i];
    const who = people[i] === "je" && /^[aeéêihou]/.test(form) ? "j'" : people[i] + " ";
    const others = [...v.forms, ...bank[(bank.indexOf(v) + 1) % bank.length].forms].filter((f) => f !== form);
    // Ưu tiên các dạng của cùng động từ làm phương án nhiễu.
    const all = [form];
    for (const f of [...shuffle([...new Set(others.slice(0, 5))], rng), ...others]) if (all.length < 4 && !all.includes(f)) all.push(f);
    return { inf: v.inf, vi: v.vi, who, answer: form, text: who + form, options: shuffle(all, rng) };
  }

  const daysBetween = (a, b) => { const p = (k) => { const [y, m, d] = k.split("-").map(Number); return Date.UTC(y, m - 1, d); }; return Math.round((p(b) - p(a)) / 864e5); };

  /* Kế hoạch đếm ngược tới ngày thi: học hết từ nền tảng, chừa 14 ngày cuối để ôn đề. */
  function planFor(today, exam, wordsLeft) {
    if (!exam) return { days: null, phase: "free", fresh: 6 };
    const days = daysBetween(today, exam);
    if (days < 0) return { days, phase: "past", fresh: 6 };
    if (days <= 14) return { days, phase: "final", fresh: Math.min(wordsLeft, 3) };
    const need = Math.ceil(wordsLeft / (days - 14));
    return { days, phase: "build", fresh: Math.max(Math.min(need, 15), wordsLeft ? 3 : 0), tight: need > 15 };
  }

  /* Mở dần độ khó theo số ngày đã học, không tính hôm nay. */
  function ladder(tasks, today, nSounds, nVerbs) {
    const past = Object.keys(tasks).filter((d) => d < today && tasks[d].length);
    const did = (t) => past.filter((d) => tasks[d].includes(t)).length;
    const ear = did("ear"), verbs = did("verbs");
    return {
      sound: did("sound") % nSounds,
      verbs: Math.min(1 + Math.floor(verbs / 2), nVerbs),
      top: ear < 2 ? 20 : ear < 4 ? 60 : 99,
      kinds: ["number", "time", "price", "date"].slice(0, ear < 5 ? 1 : ear < 7 ? 2 : ear < 9 ? 3 : 4)
    };
  }

  const TASKS = ["sound", "words", "verbs", "ear", "mouth"];

  const core = { frNumber, earItem, earPool, verbItem, daysBetween, planFor, ladder, TASKS, INTERVALS, PLANS, dayKey, addDays, checkAnswer, grade, shuffle, options, pieces, modeFor, buildSession, streak, wordCount, cleanState, toCsv, LOG_MAX };
  if (typeof module !== "undefined") module.exports = core;
  else root.TP_CORE = core;
})(typeof window !== "undefined" ? window : globalThis);
