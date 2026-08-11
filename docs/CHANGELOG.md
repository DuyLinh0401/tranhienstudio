# NHẬT KÝ THAY ĐỔI (CHANGELOG)

Tài liệu ghi lại toàn bộ các thay đổi quan trọng về kiến trúc, tính năng, database và API trong dự án.

---

## [Unreleased] - 28/07/2026

### Đã hoàn thành (Added & Updated):
- **Cập nhật docs/DATABASE.md từ schema.sql:**
  - Đồng bộ chuẩn hóa toàn bộ **38 bảng dữ liệu** được phân làm 8 nhóm chức năng chính dựa trên file DDL [`schema.sql`](file:///d:/Onsite/interior-design-website-ai-starter/interior-design-website-starter/schema.sql).
  - Cập nhật đầy đủ các kiểu enum (`content_status`, `lead_status`), khóa ngoại tham chiếu `media(id)`, chỉ mục indexes và cấu trúc trường chi tiết cho từng bảng.

- **Cập nhật AI_HANDOFF.md (Root):**
  - Đồng bộ đầy đủ thông tin dự án, quy tắc bắt buộc 10 điều khi AI làm việc, phân định vai trò Guest vs Admin.
  - Quy định luồng AI 6 bước trước khi chỉnh sửa code.

- **Cập nhật bộ tài liệu trong thư mục `docs/`:**
  - `docs/PROJECT_OVERVIEW.md`: Viết lại tổng quan hệ thống, mục tiêu, vai trò người dùng, kiến trúc công nghệ.
  - `docs/BUSINESS_RULES.md`: Quy định chi tiết business rules cho các module.
  - `docs/API_DOCUMENTATION.md`: Chuẩn hóa JSON Response format và danh sách Endpoints.
  - `docs/TESTING_GUIDE.md`: Cung cấp 7 trường hợp kiểm thử tiêu chuẩn và kịch bản test chi tiết.
  - `docs/ROADMAP_AND_TASKS.md`: Ma trận theo dõi tiến độ các module.
