const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("../js/core.js");
const data = require("../js/data.js");

const seeded = () => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const T = "2026-12-30";

test("chấm câu trả lời: dấu, mạo từ, dấu câu", () => {
  assert.equal(core.checkAnswer("La Sœur", "la sœur"), "exact");
  assert.equal(core.checkAnswer("la soeur", "la sœur"), "exact");
  assert.equal(core.checkAnswer("la mere", "la mère"), "accent");
  assert.equal(core.checkAnswer("le mère", "la mère"), "article");
  assert.equal(core.checkAnswer("mère", "la mère"), "article");
  assert.equal(core.checkAnswer("comment ca va", "comment ça va ?"), "accent");
  assert.equal(core.checkAnswer("l’eau", "l'eau"), "exact");
  assert.equal(core.checkAnswer("", "oui"), "wrong");
  assert.equal(core.checkAnswer("non", "oui"), "wrong");
});

test("lịch ôn giãn dần khi đúng và lùi khi sai", () => {
  let s = core.grade(undefined, true, T);
  assert.deepEqual(s, { box: 1, due: "2026-12-31", seen: T });
  s = core.grade(s, true, "2026-12-31");
  assert.equal(s.due, "2027-01-03");
  assert.equal(core.grade({ box: 5, due: T, seen: T }, false, T).box, 3);
  assert.equal(core.grade({ box: 6, due: T, seen: T }, true, T).box, 6);
});

test("buổi học: từ mới được giới thiệu trước khi hỏi", () => {
  for (const m of [3, 7, 15]) {
    const steps = core.buildSession(data.cards, {}, m, T, { rng: seeded(), canListen: true });
    const met = new Set();
    for (const s of steps) {
      if (s.mode === "meet") met.add(s.card.id);
      else if (s.mode !== "match") assert.ok(met.has(s.card.id));
    }
    assert.equal(met.size, core.PLANS[m].fresh);
  }
});

test("buổi học: đủ từ đến hạn, không vượt giới hạn, không lặp", () => {
  const p = {};
  data.cards.slice(0, 30).forEach((c, i) => { p[c.id] = { box: i % 6, due: i < 25 ? T : "2027-01-09", seen: T }; });
  const steps = core.buildSession(data.cards, p, 15, T, { rng: seeded(), canListen: false });
  const quizzed = steps.filter((s) => s.card && s.mode !== "meet").map((s) => s.card.id);
  assert.equal(new Set(quizzed).size, quizzed.length);
  assert.equal(quizzed.filter((id) => p[id]).length, 25);
  assert.ok(steps.every((s) => s.mode !== "listen"));
  assert.equal(core.buildSession(data.cards, {}, 7, T, { rng: seeded(), fresh: 11 }).filter((x) => x.mode === "meet").length, 11);
  const short = core.buildSession(data.cards, p, 3, T, { rng: seeded() });
  assert.equal(short.filter((s) => s.card && p[s.card.id]).length, 8);
});

test("đáp án trắc nghiệm có 4 lựa chọn khác nhau", () => {
  for (const c of data.cards) for (const f of ["vi", "fr"]) {
    const o = core.options(c, data.cards, f, seeded());
    assert.equal(new Set(o.map((x) => x[f])).size, 4);
    assert.ok(o.includes(c));
  }
});

test("chuỗi ngày, đếm từ, tách câu", () => {
  assert.equal(core.streak({ "2026-12-29": 1, "2026-12-28": 3 }, T), 2);
  assert.equal(core.streak({ [T]: 1 }, T), 1);
  assert.equal(core.streak({}, T), 0);
  assert.equal(core.wordCount("Salut ! Je suis Lena ."), 4);
  assert.deepEqual(core.pieces("C'est combien ?"), ["C'est", "combien\u00a0?"]);
});

test("file nhập hỏng không làm hỏng dữ liệu", () => {
  const id = data.cards[0].id;
  const s = core.cleanState({ cards: { [id]: { box: 2, due: T }, la: { box: 1, due: T }, [data.cards[1].id]: { box: 99, due: T } }, days: { x: 1, [T]: 4 }, minutes: 99 }, data.cards);
  assert.deepEqual(Object.keys(s.cards), [id]);
  assert.deepEqual(s.days, { [T]: 4 });
  assert.equal(s.minutes, 3);
  assert.deepEqual(core.cleanState(null, data.cards).cards, {});
});

test("nhật ký học: lọc dòng hỏng và xuất CSV", () => {
  const id = data.cards[0].id;
  const s = core.cleanState({ log: [[0, id, "type", 2, 1, 900], [0, "la", "type", 2, 1, 900], [0, id, "=x", 2, 1, 900], "hong"] }, data.cards);
  assert.equal(s.log.length, 1);
  const lines = core.toCsv(s.log, data.cards).trim().split("\n");
  assert.equal(lines.length, 2);
  assert.equal(lines[1], "1970-01-01T00:00:00.000Z,bonjour,hello,base,type,2,1,900");
});

test("số tiếng Pháp", () => {
  const want = { 0: "zéro", 17: "dix-sept", 21: "vingt et un", 42: "quarante-deux", 70: "soixante-dix", 71: "soixante et onze", 77: "soixante-dix-sept", 80: "quatre-vingts", 81: "quatre-vingt-un", 91: "quatre-vingt-onze", 99: "quatre-vingt-dix-neuf", 100: "cent" };
  for (const [n, w] of Object.entries(want)) assert.equal(core.frNumber(+n), w);
});

test("câu luyện tai và chia động từ luôn có 4 lựa chọn, một đáp án", () => {
  const course = require("../js/course.js"), rng = seeded();
  for (let i = 0; i < 2000; i++) {
    const it = core.earItem(["number", "price", "time", "date"][i % 4], rng);
    assert.equal(new Set(it.options).size, 4, JSON.stringify(it));
    assert.ok(it.options.includes(it.answer));
    assert.ok(!/undefined|NaN/.test(it.text + it.options), JSON.stringify(it));
    const v = core.verbItem(course.verbs, course.people, rng);
    assert.equal(new Set(v.options).size, 4, JSON.stringify(v));
    assert.ok(v.options.includes(v.answer));
  }
  for (const v of course.verbs) assert.equal(v.forms.length, 6);
});

test("kế hoạch đếm ngược ngày thi", () => {
  assert.equal(core.planFor(T, "", 100).phase, "free");
  assert.deepEqual(core.planFor(T, "2027-02-27", 90), { days: 59, phase: "build", fresh: 3, tight: false });
  assert.equal(core.planFor(T, "2027-01-24", 128).fresh, 12);
  assert.equal(core.planFor(T, "2027-01-15", 128).tight, true);
  assert.equal(core.planFor(T, "2027-01-10", 50).phase, "final");
  assert.equal(core.planFor(T, "2026-12-01", 50).phase, "past");
});

test("độ khó mở dần theo ngày học", () => {
  const all = core.TASKS, day = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [core.addDays(T, -1 - i), all]));
  assert.deepEqual(core.ladder({ [T]: all }, T, 12, 10), { sound: 0, verbs: 1, top: 20, kinds: ["number"] });
  assert.equal(core.ladder(day(2), T, 12, 10).verbs, 2);
  assert.equal(core.ladder(day(30), T, 12, 10).verbs, 10);
  assert.deepEqual(core.ladder(day(9), T, 12, 10).kinds, ["number", "time", "price", "date"]);
  const rng = seeded();
  for (let i = 0; i < 500; i++) {
    const it = core.earItem("number", rng, 20);
    assert.ok(+it.answer <= 20 && it.options.every((o) => +o <= 40) && new Set(it.options).size === 4, JSON.stringify(it));
  }
});
