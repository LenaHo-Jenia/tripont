# TriPont

Học tiếng Pháp từ con số 0 bằng cách bắc cầu qua tiếng Anh và tiếng Việt, dành cho dân computer science. Ôn cùng lúc cho DELF, TCF Canada và IELTS.

*A trilingual (French, English, Vietnamese) vocabulary trainer for computer science students, with spaced repetition and a living, generative scene.*

![Màn hình chính](docs/preview.png)

## Phong cách: Nouvelle Vague

Học ngoại ngữ như xem phim có phụ đề. Mỗi ngày là một buổi quay gồm năm cảnh, mỗi từ mới là một khung hình đen trắng với phụ đề Pháp, Anh, Việt.

- Mỗi từ đã học thắp sáng một ô cửa bên kia sông. Bấm vào ô cửa để nghe lại từ đó.
- Cảnh quay xong được khoanh bút sáp đỏ như trên tờ in thử.
- Trong buổi học, mỗi kiểu bài là một thẻ chữ một màu, theo lối phim Pháp thập niên 60.
- Các khung hình được vẽ bằng thuật toán, không dùng ảnh chụp hay cảnh phim có sẵn.

## Có gì trong này

- **Một nút cho mỗi ngày**: phát âm, từ vựng, chia động từ, luyện tai, luyện nói, nối tiếp nhau trong khoảng 14 phút
- **Đếm ngược ngày thi**: app tính số từ mới mỗi ngày và chừa hai tuần cuối để ôn đề
- **Phát âm cho người Việt**: 12 âm khó, cách đặt miệng, cặp từ dễ nhầm, thu âm và so với mẫu
- **Luyện tai**: số, giá, giờ, ngày, sinh ngẫu nhiên nên không học vẹt được
- **184 từ**: 128 từ nền tảng, 32 từ chuyên ngành CS, 24 từ cầu nối Anh, Pháp kèm cụm từ IELTS
- **Ngữ pháp A1**: 8 điểm cốt lõi và 10 động từ
- **Luyện thi** DELF A1, TCF Canada, IELTS với câu hỏi tự soạn
- **Lịch ôn giãn cách** và **nhật ký học xuất CSV**

Không cần cài đặt, không cần tài khoản. Dữ liệu nằm trong trình duyệt của bạn.

## Chạy thử

Mở `index.html` bằng Microsoft Edge hoặc Chrome. Tiếng Pháp đã thu sẵn nên nghe được cả khi không có mạng.

```bash
npm test   # kiểm thử, cần Node 22 trở lên
```

## Đưa lên web bằng GitHub Pages

Vào **Settings → Pages**, chọn **Deploy from a branch**, nhánh `main`, thư mục `/ (root)`.

## Cấu trúc

```
index.html          khung trang
css/style.css       giao diện
js/data.js          từ vựng và câu luyện thi
js/course.js        phát âm, ngữ pháp, động từ
js/audio.js         mốc thời gian của từng câu trong bản thu
audio/              bản thu tiếng Pháp
js/core.js          lịch ôn, chấm bài, tạo buổi học
js/scene.js         cảnh mở đầu vẽ bằng Canvas
img/                khung hình và hạt phim
js/app.js           màn hình và tương tác
test/               kiểm thử lõi và nội dung
```

## Thêm từ mới

Mỗi từ là một dòng trong `js/data.js`:

```
le fichier|m|lə fiʃje|file|tập tin|Ouvrez le fichier.|Open the file.|Hãy mở tập tin.
```

Chạy `npm test` để bắt lỗi thiếu cột, sai giống hoặc trùng từ. Mỗi bài học có đúng 8 từ.

## Giới hạn

Nội dung dừng ở mức A1 và chưa được giáo viên bản ngữ kiểm tra. Các câu luyện thi là bài tự soạn, không phải đề thật. Tiếng Pháp là giọng tổng hợp thu sẵn, tiếng Anh dùng giọng của máy.

## Ghi công

Phông chữ: Anton, Space Mono và Be Vietnam Pro (SIL Open Font License 1.1).

Bản thu tiếng Pháp tạo bằng [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0), giọng `ff_siwis`, huấn luyện trên bộ dữ liệu SIWIS (CC BY 4.0).
