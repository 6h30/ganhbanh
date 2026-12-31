# Gánh Bánh: ghi chú để làm tiếp

Claude Code tự đọc file này khi mở kho. Cập nhật lại mỗi khi có quyết định mới.

## Cách làm việc với chủ dự án
- Luôn trả lời bằng **tiếng Việt**, ngắn gọn, dễ hiểu, kèm hình chụp khi đổi giao diện.
- Đẩy thẳng lên nhánh `main`, **không tạo pull request**.
- Đổi phong cách hay bố cục lớn thì vẽ hình mẫu cho xem trước, được đồng ý rồi mới làm cả game.
- Nói rõ phần nào đã kiểm tra, phần nào chưa.

## Game là gì
Game nấu ăn canh giờ về bánh Việt, chơi ngang trên điện thoại. Cách chơi tham khảo Cooking Crush; hình ảnh, tên và nhân vật phải tự làm, không chép.
Chơi thử: https://6h30.github.io/ganhbanh/ (GitHub Pages, lấy từ `main`).

- 10 cửa hàng, mỗi cửa hàng một loại bánh và 10 ca. Qua đủ 10 ca mới mở cửa hàng kế. Càng về sau càng khó.
- Thứ tự: bánh rán, tiêu, xèo, khọt, bao, giò, nướng, dẻo, chưng, tét.
- Mỗi ca có một luật: hạn chế bánh cháy, hạn chế bỏ thùng rác, hoặc theo lượt thích của khách.
- Bánh cháy phải cầm lên và bỏ vào thùng rác.
- Nâng cấp bằng xu, riêng từng cửa hàng: bếp 2/4/6, đĩa 2/4/6, ly 1/2/3, đồ ăn kèm thêm tiền.
- Trợ giúp trong ca: khách vui, kẹo mút, chuông thần. Hỗ trợ cả ca: không cháy, khách không mất kiên nhẫn, thêm 3 khách.
- Hằng ngày: quà, niềm vui, nhiệm vụ, thành tựu, heo đất, cầu khỉ, chợ phiên, tiệm ngọc. Có tiếng Việt và tiếng Anh.
- Chưa làm, có chủ ý: bảng xếp hạng, đội nhóm, mua bằng tiền thật, quảng cáo, Royal Pass.
- Giá tham khảo: `docs/gia-tham-khao.md`.

## Phong cách hình (đã chốt)
- Kiểu truyện tranh ấm cúng: viền nâu `#5a2f1a` đứt nét như vẽ tay, màu phẳng hơi trầm, hạt giấy.
- Khách là 6 con vật, mỗi con 3 vẻ mặt: mèo nón lá, trâu khăn rằn, cún khăn đỏ, vịt áo dài, ếch đội lá, bà heo đeo kính. Khách đứng cùng lúc luôn khác nhau. Chủ quán là mèo.
- **Bánh không có mặt**, để nhìn rõ độ chín và ngon mắt.
- Toàn bộ hình vẽ bằng code. `docs/prompt-gpt.md` và `docs/mau-phong-cach.png` thuộc phong cách bóng cũ, không còn dùng.

## Bố cục màn chơi (đã chốt)
Khung 4:3, quầy nhìn theo phối cảnh:
- Bếp ba tầng xéo mỗi bên, càng gần càng to; sáu đĩa trên khăn trải giữa quầy; đồ ăn kèm trên hai khay gỗ xéo.
- Phía trước: ba ly nước ở giữa, khay bột trên hai bàn nhỏ, thùng rác ở góc phải dưới.
- Khung điểm treo giữa mép trên; nút tạm dừng và số xu ở góc trái; trợ giúp ở bên phải.
- Chỗ đầu tiên (`nth-child(1)`) nằm ở hàng gần nhất; chỗ chưa nâng cấp hiện mờ kèm ổ khóa.
- Vị trí đồ vật ở cuối `css/style.css` phải khớp với quầy vẽ trong hàm `counter` của `tools/art/scenes.js`. Sửa một bên thì sửa cả bên kia.
- Thanh báo chín/cháy của hai bếp phía sau không được để bếp trước che.

## Code
HTML/CSS/JS thuần, không cần build, biến chung `window.GB`. Mở thẳng `index.html` là chạy.

| File | Việc |
|---|---|
| `js/data.js` | Cửa hàng, bánh, giá, nâng cấp, độ khó |
| `js/game.js` | Logic một ca, không đụng giao diện; đổi cấu trúc thì đặt `dirty = true` |
| `js/ui.js`, `js/metaui.js` | Màn hình chính, màn chơi, các bảng |
| `js/meta.js`, `js/save.js` | Hệ thống hằng ngày, lưu tiến trình (localStorage) |
| `js/assets.js` | Bảng tên hình; `GB.ART = 'code'` là bộ hình đang dùng, `'gpt'` là bộ cũ |
| `js/i18n.js` | Bản dịch; thêm chữ tiếng Việt mới thì thêm bản tiếng Anh |
| `js/tutorial.js`, `js/audio.js` | Hướng dẫn ca đầu, âm thanh |

`css/style.css`: phần ở cuối file ghi đè phần phía trên.

## Vẽ lại hình
Cần Node + Playwright và Python + Pillow.
1. Sửa trong `tools/art/`: `lib.js` (bút vẽ chung), `food.js`, `icons.js`, `people.js`, `scenes.js`.
2. `node tools/art/render.js '^bg'` (biểu thức lọc tên hình, bỏ trống là vẽ hết).
3. `python3 tools/art/pack.py` để cắt mép và lưu vào `assets/art/`.

## Trước mỗi lần đẩy lên
1. Chạy `python3 tools/build_pwa.py`. **Bắt buộc**, kể cả khi chỉ sửa CSS/JS, nếu không người chơi vẫn thấy bản cũ.
2. Kiểm tra trên trình duyệt ở 800x600 và 740x360, không có lỗi trong console.
   - `index.html?demo=0-2` vào thẳng cửa hàng 0, ca 2 (đếm từ 0); thêm `&freeze` để đứng yên mà chụp hình.
   - `GB.UI.current()` trả về ca đang chơi, có thể sửa trạng thái rồi đặt `dirty = true`.
3. Xem đủ 10 cửa hàng, hướng dẫn ca đầu, nâng cấp, cài đặt và tiếng Anh.

## Còn lại
- Chưa thử trên điện thoại thật: cỡ chữ, độ dễ bấm của hai bếp phía sau, âm thanh, rung.
- Độ khó chưa có người chơi thử để cân chỉnh; đĩa tối đa vừa tăng từ 4 lên 6 nên có thể dễ hơn.
- Đã gợi ý, chưa được yêu cầu: gộp các nút hằng ngày ở màn hình chính vào một bảng.
