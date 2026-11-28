# Thiệp cưới Văn Định & Phương Huệ

Thiệp cưới online, chạy trên Cloudflare Pages.

- `/nha-gai/`: thiệp nhà gái (Lễ vu quy, 20/12/2026)
- `/nha-trai/`: thiệp nhà trai (Tiệc cưới 26/12/2026, Lễ thành hôn 27/12/2026)
- `/admin/`: trang quản lý khách mời (cần mật khẩu)

## Cấu trúc

```
public/            # toàn bộ trang tĩnh (Cloudflare phục vụ thư mục này)
  nha-gai/         # thiệp nhà gái
  nha-trai/        # thiệp nhà trai
  admin/           # trang xem danh sách khách, lời chúc, tải Excel
  assets/          # ảnh (đã nén), mã QR, nhạc, ảnh xem trước khi chia sẻ link
functions/         # API chạy trên Cloudflare (Pages Functions)
  api/rsvp.js      # lưu xác nhận tham dự
  api/wishes.js    # lưu và đọc lời chúc
  api/admin/*      # dữ liệu cho trang admin (có mật khẩu)
lib/               # code dùng chung cho functions
```

Dữ liệu lưu trong Cloudflare D1. Bảng được tạo tự động ở lần gọi API đầu tiên.

## Cài đặt trên Cloudflare (làm một lần)

1. **Tạo cơ sở dữ liệu:** Cloudflare dashboard → Storage & Databases → D1 → Create → đặt tên `thiep-cuoi-db`.
2. **Tạo trang:** Workers & Pages → Create → Pages → Connect to Git → chọn repo `thiep-cuoi`.
   - Framework preset: `None`
   - Build command: để trống
   - Build output directory: `public`
   - Bấm **Save and Deploy**.
3. **Nối cơ sở dữ liệu:** vào project vừa tạo → Settings → Bindings → Add → D1 database.
   - Variable name: `DB`
   - D1 database: `thiep-cuoi-db`
4. **Đặt mật khẩu admin:** Settings → Variables and Secrets → Add.
   - Type: Secret, Name: `ADMIN_PASSWORD`, Value: mật khẩu bạn chọn.
5. **Deploy lại** để nhận cấu hình: Deployments → bản mới nhất → ⋯ → Retry deployment.

Sau đó mỗi lần có commit mới trên nhánh `main`, Cloudflare tự cập nhật thiệp.

## Lưu ý

- Ảnh xem trước khi gửi link (`og:image`) đang trỏ tới `https://thiep-cuoi-2v6.pages.dev`. Nếu Cloudflare đặt tên miền khác (ví dụ `thiep-cuoi-abc.pages.dev`) hoặc dùng tên miền riêng, cần sửa lại địa chỉ này trong `public/index.html`, `public/nha-gai/index.html`, `public/nha-trai/index.html`.
- Trang admin dùng hộp đăng nhập của trình duyệt: tên đăng nhập gõ gì cũng được, chỉ cần đúng mật khẩu.

## Chạy thử trên máy

```
npx wrangler pages dev public --d1 DB=local-db --binding ADMIN_PASSWORD=test
```
