# AI HANDOFF – INTERIOR DESIGN WEBSITE

## 1. Thông tin dự án

### Tên dự án
Website Quản lý và Giới thiệu Dịch vụ Nội thất

### Mục tiêu
Xây dựng website nội thất gồm hai nhóm truy cập:
* **Guest:** Khách truy cập website, xem thông tin và gửi yêu cầu tư vấn.
* **Admin:** Quản lý toàn bộ nội dung và dữ liệu của website.

Website tập trung vào:
* Giới thiệu doanh nghiệp
* Giới thiệu dịch vụ nội thất
* Trưng bày dự án đã thực hiện
* Hiển thị phong cách thiết kế
* Quản lý bài viết và tin tức
* Hiển thị bảng giá tham khảo
* Thu thập yêu cầu tư vấn từ khách hàng
* Quản lý nội dung thông qua trang Admin

---

## 2. Quy tắc bắt buộc khi AI làm việc

Trước khi tạo, sửa hoặc xóa code, AI phải:
1. Đọc file `AI_HANDOFF.md` và tài liệu trong thư mục `docs/`.
2. Kiểm tra cấu trúc thư mục hiện tại.
3. Xác định đúng module liên quan.
4. Kiểm tra các file đang sử dụng chức năng đó.
5. Chỉ sửa các file thực sự cần thiết.
6. Không tự ý thay đổi kiến trúc dự án.
7. Không tự ý đổi tên file, folder, API hoặc database.
8. Không xóa code đang hoạt động nếu chưa có yêu cầu.
9. Không viết lại toàn bộ file khi chỉ cần sửa một phần.
10. Sau khi hoàn thành phải kiểm tra lỗi và báo cáo các thay đổi.

AI không được tự giả định rằng một chức năng chưa tồn tại. Phải kiểm tra code trước.

---

## 3. Kiến trúc hệ thống

### 3.1. Nhóm người dùng

#### Guest (Khách hàng)
- Guest không cần đăng nhập.
- Xem trang chủ, giới thiệu công ty, dịch vụ, chi tiết dịch vụ, danh sách dự án, chi tiết dự án, phong cách thiết kế, bảng giá, quy trình làm việc, bài viết, video, FAQ, thông tin liên hệ.
- Gửi yêu cầu tư vấn.

#### Admin (Quản trị viên)
- Admin phải đăng nhập.
- Quyền quản lý: Dự án, ảnh dự án, danh mục dự án, phong cách thiết kế, dịch vụ, gói giá, bài viết, danh mục bài viết, banner, thư viện hình ảnh, yêu cầu tư vấn, thông tin công ty, SEO, cấu hình website.
- Hiện tại chỉ có 1 loại tài khoản `ADMIN`. Không xây dựng phân quyền rắc rối (`roles`, `permissions`, `role_permissions`) trừ khi có yêu cầu.

---

## 4. Công nghệ dự kiến

- **Frontend:** React / Next.js, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express.js, TypeScript
- **Database:** PostgreSQL + Prisma ORM
- **Lưu trữ hình ảnh:** Cloudinary hoặc AWS S3
- **Authentication:** JWT hoặc HttpOnly Cookie

---

## 5. Cấu trúc thư mục

```text
project-root/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/ (hoặc app/)
│   │   ├── layouts/
│   │   ├── features/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── types/
│   │   └── utils/
│   └── public/
│
├── backend/
│   ├── src/
│   │   ├── modules/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── middlewares/
│   │   ├── validators/
│   │   ├── utils/
│   │   ├── config/
│   │   └── app.ts
│   │
│   └── prisma/
│       └── schema.prisma
│
├── docs/
│   ├── PROJECT_OVERVIEW.md
│   ├── BUSINESS_RULES.md
│   ├── DATABASE.md
│   ├── API_DOCUMENTATION.md
│   ├── TESTING_GUIDE.md
│   ├── ROADMAP_AND_TASKS.md
│   └── CHANGELOG.md
│
├── AI_HANDOFF.md
├── README.md
└── .gitignore
```

---

## 6. Các module chính

1. **Module 01 – Authentication:** Admin Login, Logout, Session check (`/me`), Change Password.
2. **Module 02 – Quản lý dự án:** CRUD dự án, nổi bật, danh mục, phong cách, tag, album ảnh, video, SEO.
3. **Module 03 – Quản lý dịch vụ:** CRUD dịch vụ, điểm nổi bật, phạm vi, gói giá, SEO.
4. **Module 04 – Quản lý bài viết:** CRUD bài viết, nháp/xuất bản, danh mục, tag, tìm kiếm, phân trang, SEO.
5. **Module 05 – Quản lý yêu cầu tư vấn (Leads):** Guest gửi form tư vấn. Admin xem, tìm kiếm, lọc, đổi trạng thái (`NEW`, `CONTACTED`, `CONSULTING`, `QUOTED`, `COMPLETED`, `REJECTED`), thêm ghi chú, theo dõi lịch sử.

---

## 7. Quy tắc Database, API, Bảo mật & Code

- **Database:** PostgreSQL + Prisma. Không sửa DB trực tiếp mà qua Migration. Không lưu plain-text password. Không lưu file trực tiếp trong DB (chỉ lưu URL Cloudinary/S3).
- **API:** Base path `/api`. Dùng HTTP response chuẩn:
  - Thành công: `{ "success": true, "message": "...", "data": {} }`
  - Lỗi: `{ "success": false, "message": "...", "errors": [] }`
- **Bảo mật:** Auth middleware cho Admin API, hash password, validate input, không để lộ secret/credentials.
- **Code standard:** Dùng TypeScript strict mode (không dùng `any`), tách business logic khỏi controller, reuse components, validate dữ liệu kỹ lưỡng.

---

## 8. Trạng thái dự án & Công việc hiện tại (28/07/2026)

- **Mục tiêu hiện tại:** Complete documentation, update business rules, set up core schema and architecture.
- Xem chi tiết tại [docs/ROADMAP_AND_TASKS.md](file:///d:/Onsite/interior-design-website-ai-starter/interior-design-website-starter/docs/ROADMAP_AND_TASKS.md).
