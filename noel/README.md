# Thiệp Noel

Clip hoạt hình khoảng 45 giây, vẽ bằng canvas, nhạc tự tổng hợp. Chạy bằng nginx: `docker compose up -d` (cổng 8012).

## Kịch bản
Nhấn gói quà 5 lần thì bung, ông già Noel chở gói quà to, gói quà hắt xì rồi rớt khỏi xe, bung dù, đáp trước nhà, mở ra là "anh". Cuối clip là Phiếu giao quà.
Ý chính khi sửa: hài, không sến, nhân vật chibi.

## Sửa nội dung
- Tên, lời nhắn và 6 câu của bánh người tuyết (`banh`): `html/config.json`
- Ảnh đôi ở cuối thư (không bắt buộc, có là tự hiện): `html/photos/doi.jpg`. Repo công khai nên không đưa ảnh lên đây, chỉ chép thẳng lên server.
- Mốc thời gian: hằng `M` trong `html/clip.js`. Câu thoại: `CAP`.
- Tên trên bìa, tiêu đề trang và câu cuối clip lấy từ `tenEm`. Riêng tiêu đề khi chia sẻ link (`og:title`) sửa trong `html/index.html`.
- Xem đúng một khung hình: thêm `?t=12` vào địa chỉ.

## Thay nhân vật bằng hình
Bỏ `html/img/<tên>.webp` (nền trong suốt) rồi ghi tên vào `html/img/list.json`. Tên nào không có thì clip dùng nét vẽ sẵn.
Tên: anh_ta, anh_vay, anh_ngai, em_wow, em_mo, em_vui, em_cuoi, noel, noel_so, tuanloc, qua, caythong, nha, thiep, banh, so2026

## Tình trạng (23/12/2026)
- Bản mới đã đưa lên server (card.pntahd.io.vn).
- Cuối clip anh trao thiệp và hộp bánh người tuyết (`thiep`, `banh`). Cảnh đầu có số 2026 lún trong tuyết. Có 16 hình do Gemini vẽ (qua AI Hub), thêm cây thông, nhà bảng DLUSSO, nhiều thùng quà trên xe (chỉ rớt thùng to). Đã xem từng khung hình cỡ điện thoại. Chưa thử điện thoại thật.
- Chữ DLUSSO do `html/clip.js` viết đè lên bảng trống của hình nhà.
- Rà soát 23/12: có nút Bỏ qua; mất tiếng giữa chừng (có cuộc gọi) clip vẫn chạy tiếp, ẩn tab thì clip đứng lại; xem lại clip thì nút Nhận quà hiện lại.
