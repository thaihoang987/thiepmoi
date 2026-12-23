# Thiệp Noel

Clip hoạt hình khoảng 40 giây, vẽ bằng canvas, nhạc tự tổng hợp. Chạy bằng nginx: `docker compose up -d` (cổng 8012).

## Kịch bản
Nhấn gói quà 5 lần thì bung, ông già Noel chở gói quà to, gói quà hắt xì rồi rớt khỏi xe, bung dù, đáp trước nhà, mở ra là "anh". Cuối clip là Phiếu giao quà.
Ý chính khi sửa: hài, không sến, nhân vật chibi.

## Sửa nội dung
- Tên và lời nhắn: `html/config.json`
- Ảnh đôi ở cuối thư (không bắt buộc, có là tự hiện): `html/photos/doi.jpg`. Repo công khai nên không đưa ảnh lên đây, chỉ chép thẳng lên server.
- Mốc thời gian: hằng `M` trong `html/clip.js`. Câu thoại: `CAP`.
- Xem đúng một khung hình: thêm `?t=12` vào địa chỉ.

## Thay nhân vật bằng hình
Bỏ `html/img/<tên>.webp` (nền trong suốt) rồi ghi tên vào `html/img/list.json`. Tên nào không có thì clip dùng nét vẽ sẵn.
Tên: anh_ta, anh_vay, anh_ngai, em_wow, em_mo, em_vui, em_cuoi, noel, noel_so, tuanloc, qua

## Tình trạng (23/12/2026)
- Đã chạy trên server, đã thử từ đầu tới cuối bằng trình duyệt cỡ điện thoại. Chưa thử điện thoại thật.
- Chưa xong: hình chibi do Gemini vẽ. AI Hub báo vẽ xong nhưng không trả tệp ảnh (cả Gemini lẫn Grok), chưa rõ nguyên nhân.
