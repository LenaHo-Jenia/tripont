/* Nội dung học. Thêm từ mới: thêm một dòng theo đúng thứ tự cột, rồi chạy `npm test`.
   Cột: pháp | giống (m, f, -) | IPA | anh | việt | câu Pháp | câu Anh | câu Việt */
(function (root) {
  const units = [
    {
      id: "u01", line: "base", fr: "Bonjour", vi: "Chào hỏi",
      tip: "Tiếng Pháp có hai chữ “bạn”: tu (thân mật) và vous (lịch sự hoặc số nhiều). Tiếng Anh chỉ có you. Khi đi thi hoặc đi làm, hãy dùng vous với giám khảo và người mới gặp.",
      speak: { en: "Do you prefer meeting people online or in person?", enA: "I'd rather meet people face to face, because you can pick up on body language and build trust more quickly.", fr: "Comment allez-vous ?", frA: "Je vais bien, merci. Et vous ?" },
      rows: `bonjour|-|bɔ̃ʒuʁ|hello|xin chào|Bonjour, je suis Lena.|Hello, I am Lena.|Xin chào, tôi là Lena.
merci|-|mɛʁsi|thank you|cảm ơn|Merci pour votre aide.|Thank you for your help.|Cảm ơn sự giúp đỡ của bạn.
s'il vous plaît|-|sil vu plɛ|please|làm ơn|Un café, s'il vous plaît.|A coffee, please.|Làm ơn cho tôi một cà phê.
au revoir|-|o ʁəvwaʁ|goodbye|tạm biệt|Au revoir et bonne journée !|Goodbye and have a nice day!|Tạm biệt, chúc một ngày tốt lành!
pardon|-|paʁdɔ̃|sorry, excuse me|xin lỗi|Pardon, où est la gare ?|Excuse me, where is the station?|Xin lỗi, nhà ga ở đâu?
oui|-|wi|yes|vâng, có|Oui, je comprends.|Yes, I understand.|Vâng, tôi hiểu.
je ne comprends pas|-|ʒə nə kɔ̃pʁɑ̃ pa|I don't understand|tôi không hiểu|Je ne comprends pas la question.|I don't understand the question.|Tôi không hiểu câu hỏi.
comment ça va ?|-|kɔmɑ̃ sa va|how are you?|bạn khỏe không?|Salut, comment ça va ?|Hi, how are you?|Chào, bạn khỏe không?`
    },
    {
      id: "u02", line: "base", fr: "Je suis", vi: "Giới thiệu bản thân",
      tip: "Être là to be: je suis, tu es, il/elle est, nous sommes, vous êtes, ils/elles sont. Khác tiếng Anh, nghề nghiệp không có mạo từ: I am a student → Je suis étudiante.",
      speak: { en: "Do you work or are you a student?", enA: "I'm a computer science student, and I'm particularly drawn to artificial intelligence and robotics.", fr: "Qu'est-ce que vous faites dans la vie ?", frA: "Je suis étudiante en informatique." },
      rows: `je m'appelle|-|ʒə mapɛl|my name is|tôi tên là|Je m'appelle Lena.|My name is Lena.|Tôi tên là Lena.
je suis|-|ʒə sɥi|I am|tôi là|Je suis étudiante.|I am a student.|Tôi là sinh viên.
l'étudiant|m|letydjɑ̃|student (male)|sinh viên nam|L'étudiant est en retard.|The student is late.|Bạn sinh viên đến muộn.
l'étudiante|f|letydjɑ̃t|student (female)|sinh viên nữ|L'étudiante parle français.|The student speaks French.|Bạn nữ sinh viên nói tiếng Pháp.
le nom|m|lə nɔ̃|name, surname|tên, họ|Écrivez votre nom ici.|Write your name here.|Hãy viết tên của bạn ở đây.
le pays|m|lə pei|country|đất nước|Mon pays est le Vietnam.|My country is Vietnam.|Đất nước tôi là Việt Nam.
j'habite|-|ʒabit|I live|tôi sống|J'habite au Vietnam.|I live in Vietnam.|Tôi sống ở Việt Nam.
vietnamien|-|vjɛtnamjɛ̃|Vietnamese|thuộc Việt Nam|Mon ami est vietnamien.|My friend is Vietnamese.|Bạn tôi là người Việt.`
    },
    {
      id: "u03", line: "base", fr: "J'ai", vi: "Gia đình và tuổi",
      tip: "Avoir là to have: j'ai, tu as, il/elle a, nous avons, vous avez, ils/elles ont. Tiếng Pháp “có” tuổi chứ không “là” tuổi: I am 20 → J'ai vingt ans.",
      speak: { en: "Do you spend much time with your family?", enA: "Not as much as I'd like, since my course keeps me busy, but we always have dinner together at weekends.", fr: "Vous avez des frères et sœurs ?", frA: "Oui, j'ai un frère. Il a dix-huit ans." },
      rows: `j'ai|-|ʒe|I have|tôi có|J'ai vingt ans.|I am twenty years old.|Tôi hai mươi tuổi.
la famille|f|la famij|family|gia đình|Ma famille est petite.|My family is small.|Gia đình tôi nhỏ.
la mère|f|la mɛʁ|mother|mẹ|Ma mère travaille à Paris.|My mother works in Paris.|Mẹ tôi làm việc ở Paris.
le père|m|lə pɛʁ|father|bố|Mon père aime le café.|My father likes coffee.|Bố tôi thích cà phê.
le frère|m|lə fʁɛʁ|brother|anh, em trai|J'ai un frère.|I have a brother.|Tôi có một anh trai.
la sœur|f|la sœʁ|sister|chị, em gái|Ma sœur a dix ans.|My sister is ten.|Em gái tôi mười tuổi.
l'ami|m|lami|friend|bạn|C'est mon ami Paul.|This is my friend Paul.|Đây là bạn tôi, Paul.
l'âge|m|laʒ|age|tuổi|Quel âge avez-vous ?|How old are you?|Bạn bao nhiêu tuổi?`
    },
    {
      id: "u04", line: "base", fr: "Quelle heure ?", vi: "Thời gian",
      tip: "Giờ Pháp thường viết theo 24 giờ: 14 h 30. Trong đề nghe DELF và TCF, giờ và ngày xuất hiện rất nhiều, nên luyện nghe số mỗi ngày.",
      speak: { en: "Are you a morning person or a night owl?", enA: "Definitely a night owl. I tend to get my best coding done after ten in the evening.", fr: "Vous commencez à quelle heure ?", frA: "Je commence à huit heures." },
      rows: `aujourd'hui|-|oʒuʁdɥi|today|hôm nay|Aujourd'hui, je travaille.|Today, I am working.|Hôm nay tôi làm việc.
demain|-|dəmɛ̃|tomorrow|ngày mai|À demain !|See you tomorrow!|Hẹn mai gặp!
hier|-|jɛʁ|yesterday|hôm qua|Hier, c'était lundi.|Yesterday was Monday.|Hôm qua là thứ Hai.
l'heure|f|lœʁ|hour, time|giờ|Quelle heure est-il ?|What time is it?|Mấy giờ rồi?
le matin|m|lə matɛ̃|morning|buổi sáng|Le matin, je bois un café.|In the morning, I drink a coffee.|Buổi sáng tôi uống cà phê.
le soir|m|lə swaʁ|evening|buổi tối|Le soir, j'étudie.|In the evening, I study.|Buổi tối tôi học bài.
la semaine|f|la səmɛn|week|tuần|La semaine a sept jours.|The week has seven days.|Một tuần có bảy ngày.
maintenant|-|mɛ̃tnɑ̃|now|bây giờ|Je commence maintenant.|I am starting now.|Tôi bắt đầu bây giờ.`
    },
    {
      id: "u05", line: "base", fr: "Au café", vi: "Ăn uống",
      tip: "Khi nói một lượng không đếm, dùng du (đực), de la (cái), de l' (trước nguyên âm): du pain, de la soupe, de l'eau. Tiếng Anh dùng some hoặc bỏ trống.",
      speak: { en: "Do you prefer eating out or cooking at home?", enA: "I usually cook at home, since it's cheaper and I can control what goes into my food.", fr: "Vous désirez ?", frA: "Je voudrais un café et un croissant, s'il vous plaît." },
      rows: `je voudrais|-|ʒə vudʁɛ|I would like|tôi muốn (lịch sự)|Je voudrais un thé.|I would like a tea.|Tôi muốn một tách trà.
l'eau|f|lo|water|nước|Je bois de l'eau.|I drink water.|Tôi uống nước.
le pain|m|lə pɛ̃|bread|bánh mì|Le pain est chaud.|The bread is warm.|Bánh mì còn nóng.
le café|m|lə kafe|coffee, café|cà phê, quán cà phê|Le café est ouvert.|The café is open.|Quán cà phê đang mở.
manger|-|mɑ̃ʒe|to eat|ăn|Je mange à midi.|I eat at noon.|Tôi ăn lúc trưa.
boire|-|bwaʁ|to drink|uống|Qu'est-ce que tu veux boire ?|What do you want to drink?|Bạn muốn uống gì?
l'addition|f|ladisjɔ̃|bill (restaurant)|hóa đơn quán ăn|L'addition, s'il vous plaît.|The bill, please.|Cho tôi tính tiền.
combien|-|kɔ̃bjɛ̃|how much, how many|bao nhiêu|C'est combien ?|How much is it?|Cái này bao nhiêu tiền?`
    },
    {
      id: "u06", line: "base", fr: "En ville", vi: "Đi lại trong thành phố",
      tip: "Aller là to go: je vais, tu vas, il/elle va, nous allons, vous allez, ils/elles vont. Aller + động từ nguyên mẫu nghĩa là sắp làm, giống going to: Je vais étudier.",
      speak: { en: "How do you usually get around your city?", enA: "Mostly by motorbike. It's the quickest way to beat the traffic, although I'd love better public transport.", fr: "Où est la gare ?", frA: "Allez tout droit, puis tournez à gauche." },
      rows: `où|-|u|where|ở đâu|Où est la bibliothèque ?|Where is the library?|Thư viện ở đâu?
la gare|f|la ɡaʁ|train station|nhà ga|La gare est à droite.|The station is on the right.|Nhà ga ở bên phải.
la rue|f|la ʁy|street|đường phố|La rue est calme.|The street is quiet.|Con phố yên tĩnh.
à gauche|-|a ɡoʃ|on the left|bên trái|Tournez à gauche.|Turn left.|Rẽ trái.
à droite|-|a dʁwat|on the right|bên phải|C'est à droite.|It is on the right.|Nó ở bên phải.
tout droit|-|tu dʁwa|straight ahead|đi thẳng|Allez tout droit.|Go straight ahead.|Đi thẳng.
aller|-|ale|to go|đi|Je vais à l'école.|I am going to school.|Tôi đi học.
le billet|m|lə bijɛ|ticket|vé|Un billet pour Lyon, s'il vous plaît.|A ticket to Lyon, please.|Cho tôi một vé đi Lyon.`
    },
    {
      id: "u07", line: "base", fr: "J'aime", vi: "Sở thích và ý kiến",
      tip: "Động từ đuôi -er chia theo mẫu: j'aime, tu aimes, il aime, nous aimons, vous aimez, ils aiment. Phủ định kẹp hai bên động từ: je n'aime pas. Nêu ý kiến kèm lý do bằng parce que, rất hữu ích cho phần nói.",
      speak: { en: "What do you do in your free time?", enA: "I'm into building small apps, and I also paint, which helps me switch off from the screen.", fr: "Qu'est-ce que vous aimez faire ?", frA: "J'aime le dessin parce que c'est calme." },
      rows: `aimer|-|ɛme|to like, to love|thích, yêu|J'aime la musique.|I like music.|Tôi thích âm nhạc.
parce que|-|paʁsə kə|because|bởi vì|J'étudie parce que j'ai un examen.|I study because I have an exam.|Tôi học vì tôi có bài thi.
je pense que|-|ʒə pɑ̃s kə|I think that|tôi nghĩ rằng|Je pense que c'est utile.|I think that it is useful.|Tôi nghĩ điều đó hữu ích.
facile|-|fasil|easy|dễ|L'exercice est facile.|The exercise is easy.|Bài tập dễ.
difficile|-|difisil|difficult|khó|Le français n'est pas difficile.|French is not difficult.|Tiếng Pháp không khó.
le livre|m|lə livʁ|book|quyển sách|Ce livre est intéressant.|This book is interesting.|Quyển sách này thú vị.
la musique|f|la myzik|music|âm nhạc|La musique est belle.|The music is beautiful.|Bản nhạc thật hay.
mais|-|mɛ|but|nhưng|C'est cher, mais c'est bon.|It is expensive, but it is good.|Nó đắt nhưng ngon.`
    },
    {
      id: "u08", line: "base", fr: "Étudier", vi: "Trường học và bài thi",
      tip: "Đề thi hay dùng mệnh lệnh: écoutez (hãy nghe), lisez (hãy đọc), écrivez (hãy viết), cochez (hãy đánh dấu), répondez (hãy trả lời). Nhận ra ngay các từ này giúp bạn tiết kiệm thời gian.",
      speak: { en: "What do you find most challenging about your studies?", enA: "Managing deadlines, I'd say. Projects tend to pile up, so I break them into smaller tasks.", fr: "Pourquoi est-ce que vous apprenez le français ?", frA: "J'apprends le français pour mes études et mon travail." },
      rows: `apprendre|-|apʁɑ̃dʁ|to learn|học|J'apprends le français.|I am learning French.|Tôi đang học tiếng Pháp.
écouter|-|ekute|to listen|nghe|Écoutez le dialogue.|Listen to the dialogue.|Hãy nghe đoạn hội thoại.
lire|-|liʁ|to read|đọc|Lisez le texte.|Read the text.|Hãy đọc bài.
écrire|-|ekʁiʁ|to write|viết|Je dois écrire un message.|I have to write a message.|Tôi phải viết một tin nhắn.
l'examen|m|lɛɡzamɛ̃|exam|kỳ thi|L'examen est en juin.|The exam is in June.|Kỳ thi vào tháng Sáu.
la réponse|f|la ʁepɔ̃s|answer|câu trả lời|Choisissez la bonne réponse.|Choose the right answer.|Chọn câu trả lời đúng.
la question|f|la kɛstjɔ̃|question|câu hỏi|J'ai une question.|I have a question.|Tôi có một câu hỏi.
réussir|-|ʁeysiʁ|to succeed, to pass|thành công, đỗ|Je veux réussir l'examen.|I want to pass the exam.|Tôi muốn thi đỗ.`
    },
    {
      id: "u13", line: "base", fr: "Des chiffres", vi: "Số, ngày và tháng",
      tip: "Từ 70, tiếng Pháp cộng dồn: 70 là soixante-dix (60 + 10), 80 là quatre-vingts (4 × 20), 90 là quatre-vingt-dix. Luyện thêm ở mục Luyện tai mỗi ngày.",
      speak: { en: "Is there a date that is special to you?", enA: "My sister's birthday, because the whole family makes an effort to be in the same place.", fr: "Quelle est votre date de naissance ?", frA: "Je suis née le douze mars." },
      rows: `lundi|m|lœ̃di|Monday|thứ Hai|Le cours commence lundi.|The class starts on Monday.|Lớp học bắt đầu thứ Hai.
samedi|m|samdi|Saturday|thứ Bảy|Je suis libre samedi.|I am free on Saturday.|Tôi rảnh thứ Bảy.
dimanche|m|dimɑ̃ʃ|Sunday|Chủ nhật|Le magasin est fermé dimanche.|The shop is closed on Sunday.|Cửa hàng đóng cửa Chủ nhật.
le mois|m|lə mwa|month|tháng|Ce mois est très chargé.|This month is very busy.|Tháng này rất bận.
l'an|m|lɑ̃|year (age)|năm, tuổi|J'ai vingt ans.|I am twenty years old.|Tôi hai mươi tuổi.
premier|-|pʁəmje|first|đầu tiên, mùng một|C'est mon premier cours.|This is my first class.|Đây là buổi học đầu tiên của tôi.
l'anniversaire|m|lanivɛʁsɛʁ|birthday|sinh nhật|Mon anniversaire est en mai.|My birthday is in May.|Sinh nhật tôi vào tháng Năm.
le numéro de téléphone|m|lə nymeʁo də telefɔn|phone number|số điện thoại|Quel est votre numéro de téléphone ?|What is your phone number?|Số điện thoại của bạn là gì?`
    },
    {
      id: "u14", line: "base", fr: "Faire les courses", vi: "Mua sắm",
      tip: "Hỏi giá bằng C'est combien ? hoặc Ça coûte combien ? Phần đóng vai của DELF A1 thường là mua hàng, nên hãy thuộc cả lời chào mở đầu và lời cảm ơn.",
      speak: { en: "Do you prefer shopping online or in shops?", enA: "Online for most things, since I can compare prices, but I still try clothes on in person.", fr: "Vous cherchez quelque chose ?", frA: "Oui, je cherche un sac noir. C'est combien ?" },
      rows: `acheter|-|aʃte|to buy|mua|Je veux acheter un livre.|I want to buy a book.|Tôi muốn mua một quyển sách.
le magasin|m|lə maɡazɛ̃|shop|cửa hàng|Le magasin ferme à dix-neuf heures.|The shop closes at seven p.m.|Cửa hàng đóng lúc mười chín giờ.
le prix|m|lə pʁi|price|giá|Quel est le prix ?|What is the price?|Giá bao nhiêu?
cher|-|ʃɛʁ|expensive|đắt|C'est trop cher.|It is too expensive.|Đắt quá.
gratuit|-|ɡʁatɥi|free of charge|miễn phí|L'entrée est gratuite.|Entry is free.|Vào cửa miễn phí.
payer|-|peje|to pay|trả tiền|Je peux payer par carte ?|Can I pay by card?|Tôi trả bằng thẻ được không?
le sac|m|lə sak|bag|túi|Je cherche un sac noir.|I am looking for a black bag.|Tôi tìm một chiếc túi đen.
la taille|f|la taj|size|cỡ|Quelle est votre taille ?|What is your size?|Bạn mặc cỡ nào?`
    },
    {
      id: "u15", line: "base", fr: "Chez moi", vi: "Nhà cửa",
      tip: "Chez + người nghĩa là ở nhà ai đó: chez moi (nhà tôi), chez Paul (nhà Paul). Tiếng Anh không có từ tương đương.",
      speak: { en: "Can you describe your room?", enA: "It's small but bright, with a desk by the window where I do most of my work.", fr: "Comment est votre appartement ?", frA: "Il est petit, mais il est très calme." },
      rows: `la maison|f|la mɛzɔ̃|house|ngôi nhà|La maison est grande.|The house is big.|Ngôi nhà lớn.
l'appartement|m|lapaʁtəmɑ̃|flat, apartment|căn hộ|Mon appartement est petit.|My flat is small.|Căn hộ của tôi nhỏ.
la chambre|f|la ʃɑ̃bʁ|bedroom|phòng ngủ|La chambre est calme.|The bedroom is quiet.|Phòng ngủ yên tĩnh.
la cuisine|f|la kɥizin|kitchen, cooking|nhà bếp|Je mange dans la cuisine.|I eat in the kitchen.|Tôi ăn trong bếp.
la porte|f|la pɔʁt|door|cửa ra vào|Fermez la porte.|Close the door.|Hãy đóng cửa.
la clé|f|la kle|key|chìa khóa|Où est ma clé ?|Where is my key?|Chìa khóa của tôi đâu?
le voisin|m|lə vwazɛ̃|neighbour|hàng xóm|Mon voisin est gentil.|My neighbour is kind.|Hàng xóm của tôi tốt bụng.
l'adresse|f|ladʁɛs|address|địa chỉ|Quelle est votre adresse ?|What is your address?|Địa chỉ của bạn là gì?`
    },
    {
      id: "u16", line: "base", fr: "Ma journée", vi: "Một ngày của tôi",
      tip: "Động từ phản thân có thêm me, te, se: se lever → je me lève. Giống việc nói tôi tự làm cho chính mình.",
      speak: { en: "What does a typical day look like for you?", enA: "I get up around seven, have lectures until noon, and then split the afternoon between coding and revision.", fr: "Que faites-vous le matin ?", frA: "Je me lève à sept heures et je prends un café." },
      rows: `je me lève|-|ʒə mə lɛv|I get up|tôi thức dậy|Je me lève à sept heures.|I get up at seven o'clock.|Tôi dậy lúc bảy giờ.
travailler|-|tʁavaje|to work|làm việc|Je travaille le soir.|I work in the evening.|Tôi làm việc buổi tối.
rentrer|-|ʁɑ̃tʁe|to go home|về nhà|Je rentre à dix-huit heures.|I go home at six p.m.|Tôi về nhà lúc mười tám giờ.
dormir|-|dɔʁmiʁ|to sleep|ngủ|Je dors huit heures.|I sleep eight hours.|Tôi ngủ tám tiếng.
le petit déjeuner|m|lə pəti deʒœne|breakfast|bữa sáng|Je prends le petit déjeuner à huit heures.|I have breakfast at eight.|Tôi ăn sáng lúc tám giờ.
toujours|-|tuʒuʁ|always|luôn luôn|Elle est toujours en retard.|She is always late.|Cô ấy luôn đến muộn.
souvent|-|suvɑ̃|often|thường xuyên|Je lis souvent le soir.|I often read in the evening.|Tôi thường đọc sách buổi tối.
jamais|-|ʒamɛ|never|không bao giờ|Je ne fume jamais.|I never smoke.|Tôi không bao giờ hút thuốc.`
    },
    {
      id: "u17", line: "base", fr: "Le voyage", vi: "Du lịch",
      tip: "Prendre dùng cho phương tiện: prendre le train, prendre l'avion. Thông báo ở ga hay có voie (đường ray), départ (khởi hành), en retard (trễ).",
      speak: { en: "Do you like travelling?", enA: "Very much. I prefer slower trips where I can stay in one city and get to know it properly.", fr: "Comment allez-vous à Lyon ?", frA: "Je prends le train à neuf heures." },
      rows: `le train|m|lə tʁɛ̃|train|tàu hỏa|Le train est en retard.|The train is late.|Tàu bị trễ.
l'avion|m|lavjɔ̃|plane|máy bay|Je prends l'avion demain.|I am taking the plane tomorrow.|Ngày mai tôi đi máy bay.
l'hôtel|m|lotɛl|hotel|khách sạn|L'hôtel est près de la gare.|The hotel is near the station.|Khách sạn gần nhà ga.
la valise|f|la valiz|suitcase|vali|Ma valise est lourde.|My suitcase is heavy.|Vali của tôi nặng.
les vacances|f|le vakɑ̃s|holidays|kỳ nghỉ|Je suis en vacances.|I am on holiday.|Tôi đang đi nghỉ.
la plage|f|la plaʒ|beach|bãi biển|La plage est belle.|The beach is beautiful.|Bãi biển đẹp.
près de|-|pʁɛ də|near|gần|J'habite près de l'école.|I live near the school.|Tôi sống gần trường.
loin|-|lwɛ̃|far|xa|C'est loin d'ici ?|Is it far from here?|Có xa đây không?`
    },
    {
      id: "u18", line: "base", fr: "Le temps qu'il fait", vi: "Thời tiết",
      tip: "Thời tiết dùng il fait: il fait chaud, il fait froid. Riêng mưa và tuyết có động từ riêng: il pleut, il neige.",
      speak: { en: "What kind of weather do you like?", enA: "Cool, dry days suit me best. Heat and humidity make it hard to concentrate.", fr: "Quel temps fait-il ?", frA: "Il fait beau et chaud." },
      rows: `il fait beau|-|il fɛ bo|the weather is nice|trời đẹp|Aujourd'hui, il fait beau.|The weather is nice today.|Hôm nay trời đẹp.
il pleut|-|il plø|it is raining|trời mưa|Il pleut à Paris.|It is raining in Paris.|Trời đang mưa ở Paris.
froid|-|fʁwa|cold|lạnh|Il fait froid en hiver.|It is cold in winter.|Mùa đông trời lạnh.
chaud|-|ʃo|hot|nóng|Il fait très chaud ici.|It is very hot here.|Ở đây rất nóng.
le soleil|m|lə sɔlɛj|sun|mặt trời, nắng|J'aime le soleil.|I like the sun.|Tôi thích nắng.
l'été|m|lete|summer|mùa hè|En été, je vais à la plage.|In summer, I go to the beach.|Mùa hè tôi đi biển.
l'hiver|m|livɛʁ|winter|mùa đông|L'hiver est long.|Winter is long.|Mùa đông dài.
la ville|f|la vil|city, town|thành phố|Ma ville est très belle.|My city is very beautiful.|Thành phố của tôi rất đẹp.`
    },
    {
      id: "u19", line: "base", fr: "Ça ne va pas", vi: "Sức khỏe",
      tip: "Đau ở đâu: j'ai mal à + bộ phận. J'ai mal à la tête (đau đầu), j'ai mal au ventre (đau bụng). Tiếng Pháp dùng avoir cho đói, khát, đau.",
      speak: { en: "How do you stay healthy?", enA: "I walk a lot and try to keep regular sleeping hours, though exam season usually ruins that.", fr: "Qu'est-ce que vous avez ?", frA: "J'ai mal à la tête et je suis fatiguée." },
      rows: `malade|-|malad|ill|bị ốm|Je suis malade aujourd'hui.|I am ill today.|Hôm nay tôi bị ốm.
fatigué|-|fatiɡe|tired|mệt|Paul est très fatigué.|Paul is very tired.|Paul rất mệt.
la tête|f|la tɛt|head|đầu|J'ai mal à la tête.|I have a headache.|Tôi bị đau đầu.
le médecin|m|lə mɛdsɛ̃|doctor|bác sĩ|Je vais chez le médecin.|I am going to the doctor.|Tôi đi khám bác sĩ.
la pharmacie|f|la faʁmasi|pharmacy|hiệu thuốc|La pharmacie est ouverte.|The pharmacy is open.|Hiệu thuốc đang mở.
j'ai faim|-|ʒe fɛ̃|I am hungry|tôi đói|J'ai faim, on mange ?|I am hungry, shall we eat?|Tôi đói, mình ăn nhé?
j'ai soif|-|ʒe swaf|I am thirsty|tôi khát|J'ai soif, je voudrais de l'eau.|I am thirsty, I would like some water.|Tôi khát, cho tôi xin nước.
aider|-|ede|to help|giúp|Vous pouvez m'aider ?|Can you help me?|Bạn giúp tôi được không?`
    },
    {
      id: "u20", line: "base", fr: "On se voit ?", vi: "Hẹn hò, mời và từ chối",
      tip: "Bài viết DELF A1 hay yêu cầu mời, nhận lời hoặc từ chối. Khung an toàn: chào, lý do viết, ngày giờ và địa điểm, câu hỏi, lời kết.",
      speak: { en: "Do you prefer going out or staying in with friends?", enA: "Staying in, usually. A quiet dinner lets us actually talk to each other.", fr: "Tu es libre samedi soir ?", frA: "Oui, avec plaisir ! À quelle heure ?" },
      rows: `inviter|-|ɛ̃vite|to invite|mời|Je t'invite au restaurant.|I am inviting you to the restaurant.|Tôi mời bạn đi nhà hàng.
libre|-|libʁ|free, available|rảnh|Tu es libre ce soir ?|Are you free tonight?|Tối nay bạn rảnh không?
avec plaisir|-|avɛk pleziʁ|with pleasure|rất sẵn lòng|Oui, avec plaisir !|Yes, with pleasure!|Vâng, rất sẵn lòng!
désolé|-|dezɔle|sorry (apology)|rất tiếc|Je suis désolé, je travaille.|I am sorry, I am working.|Tôi rất tiếc, tôi bận làm việc.
la fête|f|la fɛt|party|bữa tiệc|La fête commence à vingt heures.|The party starts at eight p.m.|Bữa tiệc bắt đầu lúc hai mươi giờ.
le rendez-vous|m|lə ʁɑ̃devu|appointment, date|cuộc hẹn|J'ai rendez-vous à midi.|I have an appointment at noon.|Tôi có hẹn lúc trưa.
ensemble|-|ɑ̃sɑ̃bl|together|cùng nhau|On travaille ensemble.|We work together.|Chúng tôi làm việc cùng nhau.
venir|-|vəniʁ|to come|đến|Tu peux venir chez moi ?|Can you come to my place?|Bạn đến nhà tôi được không?`
    },
    {
      id: "u09", line: "cs", fr: "Le code", vi: "Lập trình",
      tip: "Nhiều từ CS gần giống tiếng Anh nhưng có giống đực, cái: le code, la variable, la fonction. Mẹo: danh từ đuôi -tion hầu hết là giống cái (la fonction, la solution).",
      speak: { en: "Why did you choose to study computer science?", enA: "I enjoy solving problems logically, and I like the fact that code can turn an idea into something people use.", fr: "Quel langage utilisez-vous ?", frA: "J'utilise Python et un peu de C++." },
      rows: `l'ordinateur|m|lɔʁdinatœʁ|computer|máy tính|Mon ordinateur est lent.|My computer is slow.|Máy tính của tôi chậm.
l'informatique|f|lɛ̃fɔʁmatik|computer science, IT|tin học|J'étudie l'informatique.|I study computer science.|Tôi học khoa học máy tính.
le logiciel|m|lə lɔʒisjɛl|software|phần mềm|Ce logiciel est gratuit.|This software is free.|Phần mềm này miễn phí.
le fichier|m|lə fiʃje|file|tập tin|Ouvrez le fichier.|Open the file.|Hãy mở tập tin.
la fonction|f|la fɔ̃ksjɔ̃|function|hàm|La fonction renvoie un nombre.|The function returns a number.|Hàm trả về một số.
la boucle|f|la bukl|loop|vòng lặp|La boucle est infinie.|The loop is infinite.|Vòng lặp này vô hạn.
le bogue|m|lə bɔɡ|bug|lỗi phần mềm|Je corrige un bogue.|I am fixing a bug.|Tôi đang sửa một lỗi.
le développeur|m|lə devlɔpœʁ|developer (male)|lập trình viên (nam)|Le développeur écrit du code.|The developer writes code.|Lập trình viên viết code.`
    },
    {
      id: "u10", line: "cs", fr: "Les données", vi: "Dữ liệu và thuật toán",
      tip: "Les données (dữ liệu) hầu như luôn ở số nhiều. Tính từ thường đứng sau danh từ, ngược tiếng Anh: a fast algorithm → un algorithme rapide.",
      speak: { en: "How do people use data in everyday life?", enA: "Constantly, often without noticing. Maps, for instance, rely on live data to suggest the fastest route.", fr: "Où sont les données ?", frA: "Les données sont dans le fichier." },
      rows: `les données|f|le dɔne|data|dữ liệu|Les données sont propres.|The data is clean.|Dữ liệu đã sạch.
la base de données|f|la baz də dɔne|database|cơ sở dữ liệu|La base de données est en ligne.|The database is online.|Cơ sở dữ liệu đang trực tuyến.
l'algorithme|m|lalɡɔʁitm|algorithm|thuật toán|Cet algorithme est rapide.|This algorithm is fast.|Thuật toán này nhanh.
le réseau|m|lə ʁezo|network|mạng|Le réseau est lent aujourd'hui.|The network is slow today.|Hôm nay mạng chậm.
le tableau|m|lə tablo|array, table|mảng, bảng|Le tableau contient dix nombres.|The array contains ten numbers.|Mảng chứa mười số.
trier|-|tʁije|to sort|sắp xếp|Il faut trier la liste.|We need to sort the list.|Cần sắp xếp danh sách.
le mot de passe|m|lə mo də pas|password|mật khẩu|Changez votre mot de passe.|Change your password.|Hãy đổi mật khẩu.
sauvegarder|-|sovɡaʁde|to save, to back up|lưu, sao lưu|Je sauvegarde mon projet.|I am backing up my project.|Tôi sao lưu dự án.`
    },
    {
      id: "u11", line: "cs", fr: "IA et robots", vi: "AI và robotics",
      tip: "AI trong tiếng Pháp là IA, vì tính từ đứng sau: intelligence artificielle. Machine learning là apprentissage automatique.",
      speak: { en: "Will robots change the way we work?", enA: "I believe so. Repetitive tasks will be automated first, which should free people for more creative work.", fr: "Que fait ce robot ?", frA: "Ce robot aide les personnes âgées." },
      rows: `l'intelligence artificielle|f|lɛ̃teliʒɑ̃s aʁtifisjɛl|artificial intelligence|trí tuệ nhân tạo|L'intelligence artificielle change le monde.|Artificial intelligence is changing the world.|Trí tuệ nhân tạo đang thay đổi thế giới.
l'apprentissage automatique|m|lapʁɑ̃tisaʒ otɔmatik|machine learning|học máy|J'aime l'apprentissage automatique.|I like machine learning.|Tôi thích học máy.
le modèle|m|lə mɔdɛl|model|mô hình|Le modèle fait une erreur.|The model makes a mistake.|Mô hình mắc một lỗi.
entraîner|-|ɑ̃tʁene|to train|huấn luyện|Je vais entraîner un modèle.|I am going to train a model.|Tôi sẽ huấn luyện một mô hình.
le réseau de neurones|m|lə ʁezo də nøʁɔn|neural network|mạng nơ-ron|Ce réseau de neurones est petit.|This neural network is small.|Mạng nơ-ron này nhỏ.
le capteur|m|lə kaptœʁ|sensor|cảm biến|Le capteur mesure la distance.|The sensor measures the distance.|Cảm biến đo khoảng cách.
le bras|m|lə bʁa|arm|cánh tay|Le robot bouge le bras.|The robot moves its arm.|Robot cử động cánh tay.
la vitesse|f|la vitɛs|speed|tốc độ|La vitesse est trop haute.|The speed is too high.|Tốc độ quá cao.`
    },
    {
      id: "u12", line: "cs", fr: "Au travail", vi: "Đi làm, phỏng vấn",
      tip: "Khi xin thực tập, câu an toàn nhất là Je recherche un stage en… Mở đầu email bằng Bonjour Madame hoặc Bonjour Monsieur, kết bằng Cordialement.",
      speak: { en: "What kind of job would you like in the future?", enA: "Ideally, I'd join a robotics team where I could work on software that has a real impact on people's lives.", fr: "Parlez-moi de vous.", frA: "Je suis étudiante en informatique et je recherche un stage." },
      rows: `le travail|m|lə tʁavaj|work, job|công việc|J'aime mon travail.|I like my job.|Tôi thích công việc của mình.
le stage|m|lə staʒ|internship|kỳ thực tập|Je recherche un stage.|I am looking for an internship.|Tôi đang tìm chỗ thực tập.
l'entreprise|f|lɑ̃tʁəpʁiz|company|công ty|L'entreprise est à Montréal.|The company is in Montreal.|Công ty ở Montréal.
l'équipe|f|lekip|team|đội, nhóm|Mon équipe est internationale.|My team is international.|Nhóm của tôi đến từ nhiều nước.
la réunion|f|la ʁeynjɔ̃|meeting|cuộc họp|La réunion commence à neuf heures.|The meeting starts at nine.|Cuộc họp bắt đầu lúc chín giờ.
le projet|m|lə pʁɔʒɛ|project|dự án|Notre projet est sur GitHub.|Our project is on GitHub.|Dự án của chúng tôi ở trên GitHub.
l'entretien d'embauche|m|lɑ̃tʁətjɛ̃ dɑ̃boʃ|job interview|phỏng vấn xin việc|J'ai un entretien d'embauche demain.|I have a job interview tomorrow.|Ngày mai tôi có buổi phỏng vấn.
je sais programmer|-|ʒə sɛ pʁɔɡʁame|I can program|tôi biết lập trình|Je sais programmer en Python.|I can program in Python.|Tôi biết lập trình Python.`
    }
  ];

  /* Từ gần giống nhau giữa Anh và Pháp. Cột tiếng Anh là cụm từ hay dùng trong IELTS. */
  const bridgeRows = `l'environnement|m|lɑ̃viʁɔnmɑ̃|environment|môi trường|Il faut protéger l'environnement.|We must protect the environment.|Chúng ta phải bảo vệ môi trường.|protect the environment
le gouvernement|m|lə ɡuvɛʁnəmɑ̃|government|chính phủ|Le gouvernement aide les étudiants.|The government helps students.|Chính phủ hỗ trợ sinh viên.|government funding
la société|f|la sɔsjete|society, company|xã hội, công ty|La société change vite.|Society is changing fast.|Xã hội thay đổi nhanh.|society as a whole
la solution|f|la sɔlysjɔ̃|solution|giải pháp|Nous cherchons une solution.|We are looking for a solution.|Chúng tôi đang tìm giải pháp.|a viable solution
le problème|m|lə pʁɔblɛm|problem|vấn đề|Le problème est simple.|The problem is simple.|Vấn đề rất đơn giản.|tackle a problem
la technologie|f|la tɛknɔlɔʒi|technology|công nghệ|La technologie aide les gens.|Technology helps people.|Công nghệ giúp con người.|cutting-edge technology
l'éducation|f|ledykasjɔ̃|education|giáo dục|L'éducation est importante.|Education is important.|Giáo dục rất quan trọng.|access to education
la recherche|f|la ʁəʃɛʁʃ|research|nghiên cứu|La recherche prend du temps.|Research takes time.|Nghiên cứu cần thời gian.|conduct research
l'avantage|m|lavɑ̃taʒ|advantage|lợi thế|C'est un grand avantage.|It is a big advantage.|Đó là một lợi thế lớn.|a distinct advantage
le développement|m|lə devlɔpmɑ̃|development|sự phát triển|Le développement est rapide.|The development is fast.|Sự phát triển rất nhanh.|sustainable development
la communication|f|la kɔmynikasjɔ̃|communication|giao tiếp|La communication est essentielle.|Communication is essential.|Giao tiếp là điều thiết yếu.|effective communication
l'information|f|lɛ̃fɔʁmasjɔ̃|information|thông tin|L'information est correcte.|The information is correct.|Thông tin này chính xác.|reliable information
la sécurité|f|la sekyʁite|security, safety|an ninh, an toàn|La sécurité est une priorité.|Safety is a priority.|An toàn là ưu tiên.|raise security concerns
la population|f|la pɔpylasjɔ̃|population|dân số|La population augmente.|The population is increasing.|Dân số đang tăng.|an ageing population
la responsabilité|f|la ʁɛspɔ̃sabilite|responsibility|trách nhiệm|C'est ma responsabilité.|It is my responsibility.|Đó là trách nhiệm của tôi.|take responsibility for
l'opinion|f|lɔpinjɔ̃|opinion|ý kiến|Quelle est votre opinion ?|What is your opinion?|Ý kiến của bạn là gì?|express an opinion
important|-|ɛ̃pɔʁtɑ̃|important|quan trọng|C'est très important.|It is very important.|Điều đó rất quan trọng.|play an important role
nécessaire|-|nesesɛʁ|necessary|cần thiết|Un ordinateur est nécessaire.|A computer is necessary.|Cần có một máy tính.|take the necessary steps
efficace|-|efikas|efficient, effective|hiệu quả|Cette méthode est efficace.|This method is effective.|Phương pháp này hiệu quả.|an efficient way to
améliorer|-|ameljɔʁe|to improve (ameliorate)|cải thiện|Je veux améliorer mon français.|I want to improve my French.|Tôi muốn cải thiện tiếng Pháp.|ameliorate the situation
augmenter|-|oɡmɑ̃te|to increase (augment)|tăng|Les prix vont augmenter.|Prices are going to increase.|Giá sắp tăng.|augment human ability
créer|-|kʁee|to create|tạo ra|Je veux créer une application.|I want to create an app.|Tôi muốn tạo một ứng dụng.|create job opportunities
analyser|-|analize|to analyse|phân tích|Il faut analyser les résultats.|We need to analyse the results.|Cần phân tích kết quả.|analyse the impact of
le résultat|m|lə ʁezylta|result|kết quả|Le résultat est surprenant.|The result is surprising.|Kết quả thật bất ngờ.|yield results`;

  const falseFriends = [
    ["la librairie", "library", "hiệu sách", "Thư viện là la bibliothèque."],
    ["actuellement", "actually", "hiện nay", "Actually là en fait."],
    ["assister à", "to assist", "tham dự", "Giúp đỡ là aider."],
    ["la journée", "journey", "ngày", "Chuyến đi là le voyage."],
    ["rester", "to rest", "ở lại", "Nghỉ ngơi là se reposer."],
    ["le collège", "college", "trường cấp hai", "Đại học là l'université."],
    ["sensible", "sensible", "nhạy cảm", "Hợp lý là raisonnable."],
    ["attendre", "to attend", "chờ đợi", "Tham dự là assister à."]
  ];

  const drills = [
    { id: "d1", kind: "listen", level: "A1", text: "Bonjour. Le train pour Lyon part à quatorze heures trente, voie trois.", q: "Tàu đi Lyon khởi hành lúc mấy giờ?", options: ["14 h 30", "4 h 30", "14 h 13", "13 h 30"], answer: 0, why: "Quatorze heures trente là 14 h 30. Trois là số đường ray." },
    { id: "d2", kind: "listen", level: "A1", text: "Salut Marie, c'est Paul. On se retrouve demain à midi devant la bibliothèque ?", q: "Paul hẹn Marie ở đâu?", options: ["Trước thư viện", "Trong hiệu sách", "Trước nhà ga", "Ở quán cà phê"], answer: 0, why: "Devant la bibliothèque là trước thư viện. Đừng nhầm với la librairie (hiệu sách)." },
    { id: "d3", kind: "read", level: "A1", text: "Cher client, le magasin est fermé le lundi. Il est ouvert du mardi au samedi, de 9 h à 19 h.", q: "Cửa hàng đóng cửa ngày nào trong các ngày sau?", options: ["Thứ Hai", "Thứ Ba", "Thứ Sáu", "Thứ Bảy"], answer: 0, why: "Fermé le lundi là đóng cửa thứ Hai." },
    { id: "d4", kind: "read", level: "A1", text: "Bonjour Lena, je ne peux pas venir ce soir, je suis malade. On peut manger ensemble samedi ? Bises, Chloé", q: "Vì sao Chloé không đến?", options: ["Cô ấy bị ốm", "Cô ấy bận làm việc", "Cô ấy đang đi du lịch", "Cô ấy có bài thi"], answer: 0, why: "Je suis malade là tôi bị ốm." },
    { id: "d9", kind: "listen", level: "A1", text: "Bonjour Madame. Votre rendez-vous chez le médecin est jeudi à dix heures quinze.", q: "Lịch hẹn khám vào lúc nào?", options: ["Thứ Năm, 10 h 15", "Thứ Ba, 10 h 15", "Thứ Năm, 10 h 50", "Thứ Ba, 10 h 05"], answer: 0, why: "Jeudi là thứ Năm, mardi mới là thứ Ba. Dix heures quinze là 10 h 15." },
    { id: "d10", kind: "listen", level: "A1", text: "Alors, un café et deux croissants... Ça fait six euros quarante, s'il vous plaît.", q: "Khách phải trả bao nhiêu?", options: ["6,40 €", "16,40 €", "6,14 €", "10,40 €"], answer: 0, why: "Six euros quarante là 6,40 €. Quarante là 40, quatorze là 14." },
    { id: "d11", kind: "listen", level: "A1", text: "Allez tout droit, puis prenez la deuxième rue à gauche. La pharmacie est à côté de la banque.", q: "Hiệu thuốc nằm ở đâu?", options: ["Cạnh ngân hàng", "Trước nhà ga", "Trong bệnh viện", "Đường thứ hai bên phải"], answer: 0, why: "À côté de là bên cạnh. Đường rẽ là à gauche, bên trái." },
    { id: "d12", kind: "read", level: "A1", text: "Cours de français pour débutants. Le mardi et le jeudi, de 18 h à 20 h. Prix : 90 euros par mois. Inscription à l'accueil avant le 15 septembre.", q: "Muốn đăng ký phải làm gì?", options: ["Đến quầy lễ tân trước 15/9", "Gọi điện vào tối thứ Ba", "Gửi email sau ngày 15/9", "Trả trước 90 euro mỗi tuần"], answer: 0, why: "À l'accueil là tại quầy lễ tân. Avant là trước. Giá tính theo tháng." },
    { id: "d13", kind: "read", level: "A1", text: "À louer : petit appartement calme, une chambre, près du métro. 650 euros par mois. Animaux interdits.", q: "Điều nào đúng về căn hộ?", options: ["Không được nuôi thú", "Ở xa tàu điện ngầm", "Có hai phòng ngủ", "Giá 650 euro mỗi tuần"], answer: 0, why: "Interdit là bị cấm. Près du métro là gần tàu điện ngầm." },
    { id: "d14", kind: "read", level: "A1", text: "Chère Lena, je suis à Nice avec ma famille. Il fait très beau et la mer est chaude. Nous rentrons dimanche. Bises, Marie", q: "Marie làm gì vào Chủ nhật?", options: ["Trở về nhà", "Đi tắm biển", "Đến Nice", "Gặp Lena"], answer: 0, why: "Nous rentrons dimanche: chúng tôi về nhà vào Chủ nhật." },
    { id: "d5", kind: "listen", level: "A2", text: "Votre ordinateur est réparé. Vous pouvez venir le chercher au magasin avant dix-huit heures. N'oubliez pas votre facture.", q: "Người nghe cần mang theo gì?", options: ["Hóa đơn", "Máy tính", "Mật khẩu", "Vé tàu"], answer: 0, why: "N'oubliez pas votre facture là đừng quên hóa đơn." },
    { id: "d6", kind: "read", level: "A2", text: "Notre entreprise recherche un stagiaire en informatique pour six mois. Vous connaissez Python et vous aimez travailler en équipe. Le stage commence en mars.", q: "Công ty yêu cầu điều gì?", options: ["Biết Python", "Có sáu năm kinh nghiệm", "Biết làm việc ban đêm", "Nói ba ngôn ngữ"], answer: 0, why: "Vous connaissez Python. Six mois là thời gian thực tập, không phải kinh nghiệm." },
    { id: "d7", kind: "read", level: "B1", text: "Le télétravail permet de gagner du temps, car on évite les transports. Cependant, certains employés se sentent isolés et préfèrent revenir au bureau deux ou trois jours par semaine.", q: "Đoạn văn nói gì về làm việc từ xa?", options: ["Có lợi, nhưng vài người thấy cô lập", "Mọi nhân viên đều muốn ở nhà", "Nó làm mất nhiều thời gian hơn", "Các công ty đã cấm nó"], answer: 0, why: "Cependant báo hiệu ý trái ngược: lợi về thời gian, nhưng một số người thấy cô lập." },
    { id: "d8", kind: "listen", level: "B1", text: "Avant, je prenais la voiture tous les jours. Depuis janvier, je viens au travail à vélo. C'est plus long, mais j'arrive de bonne humeur.", q: "Người nói thay đổi điều gì?", options: ["Đi làm bằng xe đạp thay ô tô", "Đổi sang công ty gần hơn", "Mua một chiếc ô tô mới", "Bắt đầu làm việc ở nhà"], answer: 0, why: "Avant… (trước đây) và depuis janvier… (từ tháng Một) cho thấy sự thay đổi." }
  ];

  const exams = [
    {
      id: "delf", name: "DELF A1", goal: "Bằng đầu tiên, hợp cho người mới",
      facts: [["Nghe", "4 bài, khoảng 20 phút"], ["Đọc", "4 bài, 30 phút"], ["Viết", "2 bài, 30 phút"], ["Nói", "3 phần, 5 đến 7 phút, chuẩn bị 10 phút"]],
      pass: "Đỗ từ 50/100, và mỗi phần phải từ 5/25 trở lên.",
      url: "https://www.france-education-international.fr/diplome/delf-tout-public/niveau-a1", levels: ["A1"],
      write: { prompt: "Viết tin nhắn cho một người bạn Pháp: mời bạn ấy đi cà phê cuối tuần này. Nói rõ ngày, giờ, địa điểm. Tối thiểu 40 từ.", min: 40, lang: "fr", model: "Salut Chloé, comment ça va ? Moi, je vais très bien. Est-ce que tu es libre samedi ? Je voudrais aller au café avec toi à quinze heures. Le café est petit, mais il est très joli. Il est à côté de la gare. Après, on peut visiter la ville ensemble. Réponds-moi vite ! Bises, Lena" },
      speak: { lang: "fr", seconds: 60, prompt: "Présentez-vous : nom, âge, pays, études, goûts.", model: "Bonjour, je m'appelle Lena. J'ai vingt ans. Je suis vietnamienne et j'habite au Vietnam. Je suis étudiante en informatique. J'aime la musique et le dessin." }
    },
    {
      id: "tcf", name: "TCF Canada", goal: "Dùng cho hồ sơ nhập cư Canada",
      facts: [["Nghe", "39 câu trắc nghiệm, 35 phút"], ["Đọc", "39 câu trắc nghiệm, 60 phút"], ["Viết", "3 bài, 60 phút"], ["Nói", "3 phần, 12 phút gồm 2 phút chuẩn bị"]],
      pass: "Không có đỗ hay trượt: kết quả xếp theo 6 trình độ và có giá trị 2 năm. Câu hỏi khó dần.",
      url: "https://www.france-education-international.fr/test/tcf-canada", levels: ["A1", "A2", "B1"],
      write: { prompt: "Viết email cho một người bạn: kể về ngành bạn đang học và giải thích vì sao bạn thích nó. Khoảng 60 đến 100 từ.", min: 60, lang: "fr", model: "Bonjour Marc, j'espère que tu vas bien. Tu veux savoir ce que je fais maintenant ? Je suis étudiante en informatique et j'adore ça ! Le matin, j'ai des cours de mathématiques et de programmation. Le soir, je travaille sur un petit projet avec mon équipe : nous créons un robot. C'est parfois difficile, mais c'est passionnant parce que j'apprends quelque chose chaque jour. Et toi, comment se passent tes études ? Écris-moi vite. À bientôt, Lena" },
      speak: { lang: "fr", seconds: 120, prompt: "Parlez de vos études et de votre projet professionnel.", model: "Je suis étudiante en informatique. Je m'intéresse surtout à l'intelligence artificielle et aux robots. Plus tard, je voudrais travailler dans une équipe internationale, parce que j'aime apprendre avec les autres." }
    },
    {
      id: "ielts", name: "IELTS", goal: "Ôn song song, tận dụng từ gốc Pháp",
      facts: [["Nghe", "40 câu, khoảng 30 phút"], ["Đọc", "40 câu, 60 phút"], ["Viết", "2 bài, 60 phút (150 và 250 từ)"], ["Nói", "3 phần, 11 đến 14 phút"]],
      pass: "Chấm từ band 0 đến 9. Task 2 có trọng số gấp đôi Task 1.",
      url: "https://ielts.org", levels: [],
      write: { prompt: "Some people believe artificial intelligence will create more jobs than it destroys. To what extent do you agree or disagree? Viết ít nhất 250 từ, hoặc chỉ viết mở bài nếu bạn bận.", min: 250, lang: "en", model: "Mở bài mẫu: It is often argued that artificial intelligence will generate more employment than it eliminates. While I accept that certain routine roles will disappear, I largely agree with this view, provided that governments invest in retraining. Dàn ý: (1) công nghệ mới tạo nghề mới; (2) rủi ro với việc lặp lại và cách đào tạo lại; (3) kết luận nhất quán với mở bài." },
      speak: { lang: "en", seconds: 120, prompt: "Describe a piece of technology you find useful. Say what it is, how often you use it, and why it matters to you.", model: "I'd like to talk about version control, which I rely on almost every day. It keeps a full history of my code, so I can experiment without worrying about breaking anything. What I value most is how it lets a team work in parallel." }
    }
  ];

  const parse = (text, unit, line) => text.trim().split("\n").map((row) => {
    const [fr, g, ipa, en, vi, exFr, exEn, exVi, colloc] = row.split("|").map((s) => s.trim());
    return { id: unit + ":" + fr, unit, line, fr, g, ipa, en, vi, exFr, exEn, exVi, colloc: colloc || "" };
  });
  const words = units.flatMap((u) => parse(u.rows, u.id, u.line));
  const bridge = parse(bridgeRows, "bridge", "bridge");
  // Cứ hai từ bài học lại xen một từ cầu nối IELTS.
  const cards = [];
  const b = bridge.slice();
  words.forEach((w, i) => { cards.push(w); if (i % 2 === 1 && b.length) cards.push(b.shift()); });
  cards.push(...b);

  const data = { units, words, bridge, cards, falseFriends, drills, exams };
  if (typeof module !== "undefined") module.exports = data;
  else root.TP_DATA = data;
})(typeof window !== "undefined" ? window : globalThis);
