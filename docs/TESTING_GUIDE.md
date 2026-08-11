# HƯỚNG DẪN KIỂM THỬ (TESTING GUIDE)

Tài liệu hướng dẫn quy trình kiểm thử (Testing Checklist) cho các tính năng hệ thống trước khi nghiệm thu hoặc triển khai.

---

## 1. Nguyên tắc Kiểm thử bắt buộc

Mỗi khi xây dựng hoặc cập nhật một API / Chức năng UI, AI và Lập trình viên phải kiểm tra đủ 7 trường hợp tiêu chuẩn:

1. **Trường hợp hợp lệ (Valid Input):** Dữ liệu đúng định dạng, đầy đủ thông tin bắt buộc -> Trả về HTTP 200/201.
2. **Thiếu trường bắt buộc (Missing Required Fields):** Không truyền các field như `title`, `phone`, `email`... -> Trả về HTTP 400 Bad Request kèm thông báo rõ ràng.
3. **Dữ liệu sai định dạng (Invalid Format):** Sai kiểu dữ liệu, sai format email, SĐT không hợp lệ, URL ảnh không hợp lệ -> Trả về HTTP 400.
4. **Trùng lặp dữ liệu duy nhất (Duplicate Unique Data):** Nhập `slug` hoặc `email` đã tồn tại -> Trả về HTTP 400 / 409 Conflict.
5. **Chưa đăng nhập (Unauthenticated Access):** Gọi API Admin khi không có Token/Cookie -> Trả về HTTP 401 Unauthorized.
6. **Không tìm thấy tài nguyên (Resource Not Found):** TRUY CẤP ID / Slug không tồn tại -> Trả về HTTP 404 Not Found.
7. **Xử lý lỗi Server (Internal Server Error):** Xử lý ngoại lệ an toàn, không làm rò rỉ stack trace nội bộ hay credentials ra phía Client -> Trả về HTTP 500 Internal Server Error.

---

## 2. Kịch bản Kiểm thử chi tiết theo Module

### 2.1. Module Gửi yêu cầu tư vấn (Lead Submission Form)
- [ ] **TC-LEAD-01:** Guest điền đầy đủ Tên, SĐT hợp lệ, Email, Ngân sách, Nội dung -> Hệ thống lưu CSDL với trạng thái `NEW` và trả về thông báo thành công.
- [ ] **TC-LEAD-02:** Guest bỏ trống Số điện thoại -> Báo lỗi validate "Số điện thoại là bắt buộc".
- [ ] **TC-LEAD-03:** Guest nhập SĐT "abc1234" -> Báo lỗi validate "Số điện thoại không đúng định dạng".
- [ ] **TC-LEAD-04:** Guest gửi form liên tục (Spam) -> Rate limit chặn gửi quá 3 lần/phút từ cùng IP.

### 2.2. Module Quản lý Lead của Admin
- [ ] **TC-ADMIN-LEAD-01:** Admin chưa đăng nhập truy cập `/api/v1/admin/leads` -> Bị từ chối HTTP 401.
- [ ] **TC-ADMIN-LEAD-02:** Admin đổi trạng thái Lead từ `NEW` -> `CONTACTED` -> Trạng thái trong DB cập nhật chính xác.
- [ ] **TC-ADMIN-LEAD-03:** Admin đổi trạng thái sang một chuỗi không hợp lệ như `INVALID_STATUS` -> Trả về HTTP 400.
- [ ] **TC-ADMIN-LEAD-04:** Admin thêm ghi chú xử lý cho Lead -> Ghi chú được lưu kèm thông tin ID của Admin và thời gian tạo.

### 2.3. Module Quản lý Dự án (Projects)
- [ ] **TC-PROJECT-01:** Admin tạo dự án mới với tên "Biệt thự Ecopark", slug "biet-thu-ecopark" -> Lưu thành công.
- [ ] **TC-PROJECT-02:** Admin tạo dự án thứ 2 trùng slug "biet-thu-ecopark" -> Báo lỗi "Slug đã tồn tại".
- [ ] **TC-PROJECT-03:** Dự án ở trạng thái `DRAFT` -> Guest gọi `GET /api/v1/projects` không thấy dự án này trong danh sách.
- [ ] **TC-PROJECT-04:** Chuyển trạng thái dự án sang `PUBLISHED` -> Guest thấy dự án hiển thị công khai lập tức.

---

## 3. Lệnh kiểm thử mã nguồn (Automated Commands)

Khi dự án triển khai code, chạy các lệnh kiểm thử sau:
- **Lint check:** `npm run lint`
- **Type check:** `npm run type-check` (hoặc `npx tsc --noEmit`)
- **Unit & Integration tests:** `npm run test`
