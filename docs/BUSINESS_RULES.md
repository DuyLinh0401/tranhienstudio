# QUY TẮC NGHIỆP VỤ (BUSINESS RULES)

Tài liệu này quy định chi tiết các quy tắc nghiệp vụ (Business Rules) áp dụng cho toàn bộ ứng dụng. Tất cả các Module cả Frontend và Backend phải tuân thủ nghiêm ngặt các quy tắc này.

---

## 1. Quy tắc chung (General Rules)

1. **Phân quyền người dùng:**
   - **Guest:** Chỉ có quyền đọc (Read-only) các dữ liệu công khai có trạng thái `PUBLISHED` hoặc `ACTIVE`. Đẩy biểu mẫu gửi yêu cầu tư vấn (Lead creation).
   - **Admin:** Có quyền xem tất cả dữ liệu (kể cả `DRAFT`, `HIDDEN`, `ARCHIVED`) và thực hiện thao tác CRUD trên tất cả tài nguyên hệ thống.
2. **Quản lý Slug (Friendly URL):**
   - Các thực thể: Dự án (Project), Dịch vụ (Service), Bài viết (Post), Danh mục (Category), Phong cách (Style) phải có `slug`.
   - `slug` là duy nhất (unique) trong cùng một bảng.
   - `slug` được tự động tạo từ tiêu đề/tên (chuyển sang chữ thường, bỏ dấu tiếng Việt, thay khoảng trắng bằng gạch ngang `-`) hoặc nhập thủ công và phải validate trùng lặp.
3. **Quản lý Media (Hình ảnh & Video):**
   - Tuyệt đối không lưu file nhị phân (binary/base64) trực tiếp trong Database.
   - Hình ảnh tải lên Cloudinary / AWS S3, sau đó lưu URLPublic thu được vào DB.
   - Khi xóa một thực thể (Dự án, Bài viết...), phải xử lý dọn dẹp các liên kết hình ảnh tương ứng.
4. **Soft Delete / Trạng thái hiển thị:**
   - Ưu tiên sử dụng trường `status` (`DRAFT`, `PUBLISHED`, `HIDDEN`, `ARCHIVED`) hoặc `is_active` (`true`/`false`) để điều khiển việc ẩn/hiện nội dung thay vì xóa cứng dữ liệu.

---

## 2. Quy tắc từng Module

### Module 01 – Authentication & Admin Session
- **Đăng nhập:** Admin sử dụng email và mật khẩu để đăng nhập.
- **Mật khẩu:** Phải được băm (hash) bằng `bcrypt` (với salt rounds >= 10).
- **Session management:** Trả về JWT Token hoặc thiết lập HttpOnly Cookie. Token có thời hạn hết hạn xác định.
- **Bảo mật API:** Middleware `verifyAdmin` kiểm tra tính hợp lệ của Token trước khi cho phép gọi các API quản trị (`POST`, `PUT`, `DELETE`).
- **Đổi mật khẩu:** Yêu cầu mật khẩu hiện tại chính xác trước khi cho phép cập nhật mật khẩu mới.

---

### Module 02 – Quản lý Dự án (Project Management)
- **Thông tin Dự án bắt buộc:**
  - Tên dự án (Project Name)
  - `slug` (Unique)
  - Danh mục dự án (Project Category)
  - Ảnh đại diện (Cover / Thumbnail Image URL)
  - Trạng thái (`DRAFT` / `PUBLISHED` / `ARCHIVED`)
- **Thông tin chi tiết mở rộng:**
  - Phong cách thiết kế (Design Style), Địa điểm (Location), Diện tích (Area m²), Số phòng (Rooms), Năm hoàn thành (Completion Year).
  - Mô tả ngắn (Short Description) & Nội dung chi tiết (Rich text / HTML content).
  - Album ảnh chi tiết (Project Images - danh sách URL ảnh + thứ tự hiển thị).
  - Thư viện Video (Project Videos - Youtube/Vimeo URL hoặc video file URL).
  - Cờ nổi bật (`is_featured`: boolean) – dùng để hiển thị tại trang chủ.
  - Cấu hình SEO (SEO Title, SEO Description, SEO Keywords, OG Image).
- **Quy tắc hiển thị:**
  - Guest chỉ thấy các dự án có trạng thái `PUBLISHED`.
  - Dự án nổi bật (`is_featured = true`) ưu tiên hiển thị ở các vị trí Hero / Featured Showcase trên Frontend.

---

### Module 03 – Quản lý Dịch vụ (Service Management)
- **Thông tin Dịch vụ:**
  - Tên dịch vụ, `slug` (Unique), Mô tả ngắn, Nội dung chi tiết, Ảnh đại diện, Banner.
  - Điểm nổi bật (Highlights / Features list).
  - Gói giá tham khảo (Pricing Packages): Tên gói, Giá hiển thị (hoặc "Liên hệ"), Mô tả gói, Danh sách quyền lợi/hạng mục đi kèm.
  - Thứ tự hiển thị (`sort_order`), Trạng thái (`DRAFT` / `PUBLISHED`).
  - Cấu hình SEO.
- **Quy tắc:**
  - Khi xem chi tiết một Dịch vụ trên trang Guest, hệ thống hiển thị kèm các gói giá và các dự án thuộc dịch vụ/phong cách liên quan.

---

### Module 04 – Quản lý Bài viết & Tin tức (Content & Blog Management)
- **Thông tin Bài viết:**
  - Tiêu đề (Title), `slug` (Unique), Mô tả ngắn (Excerpt), Nội dung chi tiết (Body HTML/Markdown).
  - Ảnh đại diện (Featured Image URL).
  - Danh mục bài viết (Post Category), Danh sách Thẻ (Tags).
  - Tác giả (Author), Ngày xuất bản (`published_at`).
  - Trạng thái (`DRAFT` / `PUBLISHED`).
  - Cấu hình SEO.
- **Quy tắc:**
  - Đẩy bài viết sang trạng thái `PUBLISHED` mới cho phép Guest xem.
  - Hỗ trợ tìm kiếm bài viết theo từ khóa (Tiêu đề, mô tả) và lọc theo Danh mục / Tag với phân trang (Pagination: `page`, `limit`).

---

### Module 05 – Quản lý Yêu cầu Tư vấn (Lead Management - CRM)
- **Form đăng ký của Guest bao gồm:**
  - Họ và tên (Full Name - Bắt buộc)
  - Số điện thoại (Phone Number - Bắt buộc, validate chuẩn định dạng SĐT Việt Nam)
  - Email (Tùy chọn/Bắt buộc, validate email format)
  - Loại công trình (Chung cư, Biệt thự, Nhà phố, Văn phòng, Cafe, Khác...)
  - Diện tích dự kiến (m²)
  - Ngân sách dự kiến (Budget range)
  - Dịch vụ quan tâm (Dịch vụ thiết kế / Thi công trọn gói / Nội thất lẻ...)
  - Nội dung yêu cầu chi tiết.
- **Quy trình Trạng thái Yêu cầu (Lead Status Workflow):**
  Trạng thái của một Lead chỉ được thuộc một trong các giá trị chuẩn sau:
  1. `NEW` (Yêu cầu mới gửi - Chưa xử lý)
  2. `CONTACTED` (Đã liên hệ lần đầu với khách hàng)
  3. `CONSULTING` (Đang trong quá trình tư vấn & khảo sát)
  4. `QUOTED` (Đã gửi báo giá chi tiết)
  5. `COMPLETED` (Đã chốt hợp đồng / Hoàn thành tư vấn thành công)
  6. `REJECTED` (Khách hàng từ chối / Lead rác / Không liên lạc được)

  > [!IMPORTANT]
  > Tuyệt đối không tự ý thêm, sửa hoặc đổi tên chuỗi Enum trạng thái Lead ngoài 6 giá trị quy định trên mà chưa được xác nhận.

- **Thao tác Admin trên Lead:**
  - Xem danh sách Lead, Lọc theo Trạng thái, Lọc theo Loại công trình/Ngày tạo.
  - Tìm kiếm Lead theo Tên hoặc Số điện thoại.
  - Cập nhật trạng thái xử lý Lead.
  - Thêm ghi chú nội bộ (Lead Notes) cho từng lần tương tác với khách hàng.
  - Xem nhật ký lịch sử thay đổi trạng thái và xử lý Lead.

---

### Module 06 – Banner, SEO & Cấu hình Website
- **Quản lý Banner:**
  - Tiêu đề banner, Hình ảnh (Desktop & Mobile), Đường dẫn liên kết (Link target), Vị trí hiển thị (Trang chủ, Trang dịch vụ...), Thứ tự hiển thị, Trạng thái kích hoạt (`is_active`).
- **Thông tin Doanh nghiệp & Cấu hình:**
  - Tên công ty, Hotline, Email, Địa chỉ showroom/văn phòng, Mã số thuế, Giờ làm việc, Link Mạng xã hội (Facebook, Zalo, Youtube, Instagram, TikTok).
- **Cấu hình SEO mặc định:**
  - Meta Title mặc định, Meta Description, Keywords, Favicon, Social OpenGraph Image, Script Google Analytics / Facebook Pixel.
