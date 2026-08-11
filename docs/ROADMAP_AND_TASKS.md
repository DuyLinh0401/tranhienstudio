# BẢNG TIẾN ĐỘ VÀ LỘ TRÌNH DỰ ÁN (ROADMAP & TASKS)

Tài liệu theo dõi trạng thái triển khai các Module nghiệp vụ và danh mục công việc cần hoàn thành.

---

## 1. Trạng thái các Module (Module Completion Matrix)

| STT | Module Nghiệp vụ | Trạng thái Backend | Trạng thái Frontend | Ghi chú |
| :-: | :--- | :-: | :-: | :--- |
| 1 | **Tài liệu & Kiến trúc (Documentation)** | `COMPLETED` | `COMPLETED` | Đã cập nhật docs/ & AI_HANDOFF.md |
| 2 | **Khởi tạo Backend Base & Express App** | `PENDING` | - | Cấu hình Express + TypeScript |
| 3 | **Cơ sở dữ liệu & Prisma Schema** | `PENDING` | - | PostgreSQL Schema & Migrations |
| 4 | **Module 01: Authentication (Admin)** | `PENDING` | `PENDING` | Login, JWT Cookie, Change password |
| 5 | **Module 02: Quản lý Dự án (Projects)** | `PENDING` | `PENDING` | CRUD dự án, album, category, style |
| 6 | **Module 03: Quản lý Dịch vụ (Services)** | `PENDING` | `PENDING` | CRUD dịch vụ & gói giá |
| 7 | **Module 04: Quản lý Bài viết (Blog/Posts)**| `PENDING` | `PENDING` | CRUD bài viết, danh mục, tag |
| 8 | **Module 05: Quản lý Yêu cầu Tư vấn (Leads)**| `PENDING` | `PENDING` | Guest Lead Form + Admin CRM Status |
| 9 | **Module 06: Banner, SEO & Cấu hình** | `PENDING` | `PENDING` | Company profile, Banners, SEO meta |
| 10| **Trang Guest (Public Frontend Pages)** | - | `PENDING` | UI Trang chủ, Dự án, Dịch vụ, Contact |
| 11| **Trang Admin (Dashboard & CMS UI)** | - | `PENDING` | UI Admin Dashboard, Tables, Forms |

---

## 2. Công việc Hiện tại (Current Sprint)

**Ngày cập nhật:** 28/07/2026

### Mục tiêu Sprint hiện tại:
- [x] Hoàn thiện bộ tài liệu chuẩn trong `docs/` (`PROJECT_OVERVIEW.md`, `BUSINESS_RULES.md`, `DATABASE.md`, `API_DOCUMENTATION.md`, `TESTING_GUIDE.md`, `ROADMAP_AND_TASKS.md`, `CHANGELOG.md`).
- [x] Cập nhật file root `AI_HANDOFF.md` chuẩn hóa toàn bộ quy trình công tác cho AI Agent & Lập trình viên.
- [ ] Xác nhận các thông số cấu hình môi trường Backend & Frontend.
- [ ] Thiết kế file `backend/prisma/schema.prisma` chính thức và chạy Migration khởi tạo Database.

### Các công việc tiếp theo (Next Steps):
1. **Khởi tạo Prisma Schema:** Định nghĩa chi tiết các Model `User`, `Project`, `ProjectCategory`, `DesignStyle`, `Service`, `PricingPackage`, `Post`, `PostCategory`, `Lead`, `LeadNote`, `Banner`, `CompanyProfile`.
2. **Setup Backend Server Core:** Xây dựng cấu trúc thư mục Express (`modules`, `controllers`, `services`, `repositories`, `routes`, `middlewares`, `validators`).
3. **Triển khai Auth Module:** API Đăng nhập Admin, Middleware `verifyAdmin`, API `/me`.
4. **Triển khai Module Dự án:** CRUD Dự án & Danh mục.
5. **Triển khai Module Yêu cầu Tư vấn:** API gửi Lead cho Guest & API quản lý trạng thái Lead cho Admin.
