const test = require("node:test");
const assert = require("node:assert/strict");
const { units, cards, words, bridge, drills, exams } = require("../js/data.js");
const { wordCount } = require("../js/core.js");

test("mỗi thẻ đủ cột và không trùng", () => {
  assert.equal(new Set(cards.map((c) => c.id)).size, cards.length);
  assert.equal(cards.length, words.length + bridge.length);
  for (const c of cards) {
    for (const k of ["fr", "g", "ipa", "en", "vi", "exFr", "exEn", "exVi"]) assert.ok(c[k], `${c.id} thiếu ${k}`);
    assert.match(c.g, /^(m|f|-)$/);
    if (/^le /.test(c.fr)) assert.equal(c.g, "m", c.fr);
    if (/^la /.test(c.fr)) assert.equal(c.g, "f", c.fr);
  }
  for (const c of bridge) assert.ok(c.colloc, c.id);
});

test("mỗi bài học có 8 từ, mẹo và phần nói", () => {
  for (const u of units) {
    assert.equal(words.filter((w) => w.unit === u.id).length, 8, u.id);
    assert.ok(u.tip && u.speak.en && u.speak.enA && u.speak.fr && u.speak.frA);
  }
});

test("bài luyện thi hợp lệ, bài mẫu đủ số từ", () => {
  for (const d of drills) {
    assert.equal(new Set(d.options).size, 4);
    assert.ok(d.options[d.answer] && d.why);
  }
  for (const e of exams) if (e.write.lang === "fr") assert.ok(wordCount(e.write.model) >= e.write.min, `${e.id}: ${wordCount(e.write.model)} từ`);
});

test("mọi câu tiếng Pháp trong app đều có bản thu", () => {
  const fs = require("node:fs"), path = require("node:path");
  const audio = require("../js/audio.js"), K = require("../js/course.js"), C = require("../js/core.js"), D = require("../js/data.js");
  const need = [
    ...cards.flatMap((c) => [c.fr, c.exFr]), ...D.falseFriends.map((f) => f[0]),
    ...units.flatMap((u) => [u.speak.frA, `${u.speak.fr} ${u.speak.frA}`]), ...drills.filter((d) => d.kind === "listen").map((d) => d.text),
    ...exams.filter((e) => e.speak.lang === "fr").map((e) => e.speak.model),
    ...K.sounds.flatMap((x) => [...x.words, ...x.pairs.flat()]), ...K.freeSounds.map((x) => x[2]), ...K.rules.map((r) => r.say), ...K.grammar.flatMap((g) => g.examples.map((e) => e[0])),
    ...K.verbs.flatMap((v) => v.forms.map((f, i) => (i === 0 && /^[aeéêihou]/.test(f) ? "j'" : K.people[i] + " ") + f)),
    ...Array.from({ length: 101 }, (_, n) => C.frNumber(n)), ...["price", "time", "date"].flatMap((k) => C.earPool(k).map((x) => x.text))
  ];
  assert.deepEqual(need.filter((t) => !audio.clips[t]), []);
  for (const [f, a, b] of Object.values(audio.clips)) assert.ok(audio.files[f] && b > a);
  for (const f of audio.files) assert.ok(fs.statSync(path.join(__dirname, "../audio", f)).size > 1000);
});
