/* Phát âm cho người Việt, ngữ pháp A1 và bảng chia động từ. */
(function (root) {
  const sounds = [
    { id: "y", ipa: "y", spell: "u", title: "u trong tu", how: "Nói “i”, giữ nguyên lưỡi, rồi chu môi tròn như huýt sáo.", trap: "Đừng đọc thành “u” hay “uy”. Lưỡi phải nằm phía trước như khi nói “i”.", words: ["tu", "rue", "une", "salut"], pairs: [["rue", "roue"], ["vu", "vous"], ["pur", "pour"]] },
    { id: "u", ipa: "u", spell: "ou", title: "ou trong vous", how: "Giống “u” tiếng Việt, môi tròn và chụm hơn.", trap: "Thấy chữ ou thì đọc “u”, thấy chữ u thì đọc âm [y].", words: ["vous", "jour", "où", "nous"], pairs: [["roue", "rue"], ["tout", "tu"], ["sous", "su"]] },
    { id: "eu", ipa: "ø", spell: "eu, œu", title: "eu trong deux", how: "Nói “ê” rồi chu môi tròn, lưỡi không đổi.", trap: "Không phải “ơ”. Môi phải tròn rõ.", words: ["deux", "bleu", "un peu", "je veux"], pairs: [["deux", "doux"], ["peu", "pou"], ["feu", "fou"]] },
    { id: "oe", ipa: "œ", spell: "eu, œu trước phụ âm", title: "eu trong sœur", how: "Nói “e” rồi tròn môi nhẹ, miệng mở hơn âm trong deux.", trap: "Bật phụ âm cuối ra: sœur có [ʁ] ở cuối.", words: ["sœur", "heure", "neuf", "ordinateur"], pairs: [["sœur", "sourd"], ["peur", "pour"], ["heure", "or"]] },
    { id: "an", ipa: "ɑ̃", spell: "an, am, en, em", title: "an trong enfant", how: "Mở miệng nói “a” hơi tròn môi, cho hơi thoát qua mũi, rồi dừng.", trap: "Không khép thành “ang” hay “an”. Lưỡi không chạm đâu cả.", words: ["enfant", "temps", "français", "entreprise"], pairs: [["vent", "vin"], ["banc", "bon"], ["sans", "son"]] },
    { id: "on", ipa: "ɔ̃", spell: "on, om", title: "on trong bon", how: "Chu môi tròn như “ô”, cho hơi thoát qua mũi.", trap: "Không ngậm miệng thành “ông”. Môi giữ tròn tới cuối.", words: ["bon", "nom", "réunion", "bonjour"], pairs: [["bon", "banc"], ["ton", "temps"], ["blond", "blanc"]] },
    { id: "in", ipa: "ɛ̃", spell: "in, im, ain, ein, un", title: "in trong vin", how: "Kéo môi sang hai bên nói “e”, cho hơi thoát qua mũi.", trap: "Không đọc thành “in” hay “anh”.", words: ["vin", "pain", "matin", "informatique"], pairs: [["vin", "vent"], ["bain", "banc"], ["pain", "pont"]] },
    { id: "r", ipa: "ʁ", spell: "r", title: "r trong rue", how: "Gần với “g” trong “gà”, nhưng cọ sâu hơn ở cuối họng. Đầu lưỡi nằm yên sau răng dưới.", trap: "Không rung lưỡi và không đọc như r tiếng Anh. Ở cuối từ, nó nhẹ như tiếng thở.", words: ["rue", "merci", "Paris", "travail"], pairs: [["rang", "gant"], ["roue", "goût"], ["rue", "lu"]] },
    { id: "j", ipa: "ʒ", spell: "j, ge, gi", title: "j trong je", how: "Nói “s” cong lưỡi như trong “sông” giọng Nam, rồi rung cổ họng.", trap: "Không đọc thành “d” hay “gi” miền Bắc.", words: ["je", "jour", "manger", "logiciel"], pairs: [["joue", "chou"], ["bouge", "bouche"], ["jeune", "zone"]] },
    { id: "z", ipa: "z / s", spell: "s, ss, z", title: "poison và poisson", how: "Một chữ s giữa hai nguyên âm đọc [z] có rung. Hai chữ ss đọc [s] không rung.", trap: "Nhầm cặp này đổi hẳn nghĩa: poison là thuốc độc, poisson là cá.", words: ["poisson", "maison", "dessert", "musique"], pairs: [["poisson", "poison"], ["dessert", "désert"], ["coussin", "cousin"]] },
    { id: "p", ipa: "p / b", spell: "p", title: "p trong pain", how: "Mím hai môi rồi bật ra, không rung cổ và không thổi hơi mạnh.", trap: "Người Việt hay đọc p đầu từ thành b. Để tay lên cổ họng: đọc p thì không rung.", words: ["pain", "Paris", "projet", "père"], pairs: [["pain", "bain"], ["poire", "boire"], ["port", "bord"]] },
    { id: "end", ipa: "-t, -l, -ʁ", spell: "phụ âm + e", title: "bật âm cuối", how: "Từ kết thúc bằng phụ âm + e thì bật rõ phụ âm đó: petite có [t], petit thì không.", trap: "Âm cuối tiếng Việt không bật hơi, nên người nghe Pháp dễ tưởng bạn nuốt mất chữ. Âm này còn phân biệt nam và nữ.", words: ["petite", "étudiante", "facile", "grande"], pairs: [["petit", "petite"], ["étudiant", "étudiante"], ["grand", "grande"]] }
  ];

  const freeSounds = [["é", "ê", "café"], ["è, ê, ai", "e", "mère"], ["eau, au, ô", "ô", "eau"], ["o + phụ âm", "o", "porte"], ["gn", "nh", "montagne"], ["oi", "oa", "trois"], ["ch", "s cong lưỡi", "chat"], ["qu", "c, k", "question"], ["e không dấu", "ơ ngắn", "le"], ["ç", "x", "français"]];

  const rules = [
    { title: "Phụ âm cuối thường câm", text: "Vous, petit, grand: bỏ âm cuối. Thường chỉ đọc c, r, f, l ở cuối, dễ nhớ qua chữ CaReFuL.", say: "vous êtes petit" },
    { title: "Đuôi -er của động từ đọc “ê”", text: "Parler, manger, habiter. Đuôi -ez cũng đọc như vậy: vous parlez.", say: "parler, vous parlez" },
    { title: "Đuôi -ent của động từ câm", text: "Ils parlent nghe giống hệt il parle. Muốn biết số nhiều, hãy nghe cả câu.", say: "il parle, ils parlent" },
    { title: "Nối âm (liaison)", text: "Phụ âm câm sống lại khi từ sau bắt đầu bằng nguyên âm: les amis đọc như “lê za mi”.", say: "les amis, vous avez, un ami" },
    { title: "Nhấn cuối cụm", text: "Các âm tiết đều nhau, chỉ kéo dài nhẹ âm cuối của cụm. Không có thanh điệu, không nhấn từng từ như tiếng Anh.", say: "je suis étudiante en informatique" },
    { title: "Lược nguyên âm", text: "Je, le, la, ne, de mất nguyên âm trước nguyên âm hoặc h câm: j'aime, l'heure, je n'ai pas.", say: "j'aime, l'heure, je n'ai pas" }
  ];

  const grammar = [
    { title: "Mạo từ và giống", points: ["Đực: un livre, le livre. Cái: une table, la table. Số nhiều: des, les.", "Trước nguyên âm: l'ami, l'école."], examples: [["un ordinateur", "một máy tính"], ["les données", "dữ liệu"]] },
    { title: "Phủ định", points: ["Kẹp động từ giữa ne và pas.", "Un, une, des đổi thành de: j'ai un frère → je n'ai pas de frère."], examples: [["Je ne parle pas français.", "Tôi không nói tiếng Pháp."], ["Je n'ai pas de voiture.", "Tôi không có ô tô."]] },
    { title: "Đặt câu hỏi", points: ["Dễ nhất: lên giọng cuối câu.", "An toàn khi thi: thêm est-ce que ở đầu câu.", "Từ hỏi: qui (ai), où (đâu), quand (khi nào), comment (thế nào), combien (bao nhiêu), pourquoi (vì sao)."], examples: [["Est-ce que vous parlez anglais ?", "Bạn có nói tiếng Anh không?"], ["Où est-ce que tu habites ?", "Bạn sống ở đâu?"]] },
    { title: "Tính từ", points: ["Thường đứng sau danh từ và đổi theo giống, số: un livre intéressant, une idée intéressante.", "Vài từ ngắn đứng trước: petit, grand, bon, beau."], examples: [["une grande maison", "một ngôi nhà lớn"], ["des étudiants vietnamiens", "các sinh viên Việt Nam"]] },
    { title: "Của tôi, của bạn", points: ["Đi theo giống của vật: mon père, ma mère, mes parents.", "Trước nguyên âm luôn dùng mon, ton, son: mon amie."], examples: [["mon université", "trường đại học của tôi"], ["votre nom", "tên của bạn"]] },
    { title: "Nói về tương lai", points: ["Chia aller rồi thêm động từ nguyên mẫu.", "Chỉ cần mẫu này là đủ cho bài thi A1."], examples: [["Je vais étudier demain.", "Ngày mai tôi sẽ học."], ["Nous allons manger.", "Chúng tôi sắp ăn."]] },
    { title: "Giới từ nơi chốn", points: ["Thành phố: à Paris. Nước giống cái: en France. Nước giống đực: au Vietnam, au Canada.", "Đến từ: de Paris, de France, du Vietnam."], examples: [["J'habite au Vietnam.", "Tôi sống ở Việt Nam."], ["Je travaille à Hanoï.", "Tôi làm việc ở Hà Nội."]] },
    { title: "Nói về quá khứ", points: ["Avoir + phân từ: -er thành -é. J'ai mangé, j'ai étudié.", "Aller dùng être: je suis allée (nữ), je suis allé (nam)."], examples: [["J'ai travaillé hier.", "Hôm qua tôi đã làm việc."], ["Je suis allée à Paris.", "Tôi đã đi Paris (nữ nói)."]] }
  ];

  const people = ["je", "tu", "il", "nous", "vous", "ils"];
  const verbs = [
    ["être", "là, ở", "suis es est sommes êtes sont"], ["avoir", "có", "ai as a avons avez ont"], ["aller", "đi", "vais vas va allons allez vont"],
    ["faire", "làm", "fais fais fait faisons faites font"], ["parler", "nói", "parle parles parle parlons parlez parlent"], ["habiter", "sống", "habite habites habite habitons habitez habitent"],
    ["vouloir", "muốn", "veux veux veut voulons voulez veulent"], ["pouvoir", "có thể", "peux peux peut pouvons pouvez peuvent"], ["prendre", "lấy, đi (xe)", "prends prends prend prenons prenez prennent"],
    ["finir", "kết thúc", "finis finis finit finissons finissez finissent"]
  ].map(([inf, vi, f]) => ({ inf, vi, forms: f.split(" ") }));

  const course = { sounds, freeSounds, rules, grammar, people, verbs };
  if (typeof module !== "undefined") module.exports = course;
  else root.TP_COURSE = course;
})(typeof window !== "undefined" ? window : globalThis);
