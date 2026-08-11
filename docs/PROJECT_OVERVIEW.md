# TỔNG QUAN DỰ ÁN (PROJECT OVERVIEW)

Website Quản lý và Giới thiệu Dịch vụ Nội thất (Interior Design Portfolio & Management Platform).

---

## 1. Mục tiêu hệ thống

Xây dựng hệ thống website nội thất chuyên nghiệp, tối ưu giao diện và trải nghiệm cho khách hàng (Guest) đồng thời cung cấp công cụ quản trị mạnh mẽ, linh hoạt cho doanh nghiệp (Admin).

Website tập trung vào các mục tiêu chính:
1. **Quảng bá thương hiệu & Doanh nghiệp:** Giới thiệu tầm nhìn, giá trị cốt lõi, đội ngũ và quy trình làm việc.
2. **Giới thiệu dịch vụ:** Chi tiết các gói dịch vụ thiết kế, thi công nội thất cùng bảng giá tham khảo.
3. **Trưng bày Portfolio/Dự án:** Showroom trực tuyến trình diễn các dự án đã hoàn thành, phân loại theo phong cách, diện tích, hạng mục.
4. **Cung cấp nội dung & Kiến thức:** Chuyên mục tin tức, tư vấn phong cách, bài viết chuẩn SEO, thư viện ảnh & video.
5. **Thu thập Lead & Yêu cầu tư vấn:** Biểu mẫu gửi yêu cầu tư vấn thông minh từ khách hàng.
6. **Hệ thống Quản trị (CMS & CRM):** Trang Admin quản lý toàn bộ dự án, bài viết, dịch vụ, danh mục, banner, SEO và quy trình xử lý yêu cầu tư vấn.

---

## 2. Nhóm người dùng (User Roles)

### 2.1. Guest (Khách truy cập)
- Không cần tài khoản / đăng nhập.
- Thao tác:
  - Xem Trang chủ, Trang Giới thiệu, Trang Dịch vụ & Chi tiết Dịch vụ.
  - Xem Danh sách Dự án, Chi tiết Dự án (kèm album ảnh, thông số, video).
  - Xem Phong cách thiết kế, Bảng giá tham khảo, Quy trình làm việc.
  - Xem Chuyên mục Bài viết, Tin tức, Thư viện Video, FAQ, Thông tin liên hệ.
  - Gửi biểu mẫu yêu cầu tư vấn (Lead Form).

### 2.2. Admin (Quản trị viên)
- Bắt buộc đăng nhập hệ thống (`/admin/login`).
- Chỉ có 1 role duy nhất là `ADMIN` (Không triển khai phân quyền phức tạp `roles`, `permissions` ngoại trừ khi có yêu cầu mở rộng trong tương lai).
- Quyền hạn:
  - Quản lý Dự án, Danh mục dự án, Album ảnh dự án, Phong cách thiết kế, Tags.
  - Quản lý Dịch vụ, Điểm nổi bật, Phạm vi dịch vụ, Gói giá.
  - Quản lý Bài viết, Danh mục bài viết, Tags, Xuất bản/Nháp.
  - Quản lý Thư viện hình ảnh/video, Banner giao diện.
  - Quản lý Yêu cầu tư vấn (Lead Management: xem, lọc, cập nhật trạng thái, ghi chú).
  - Quản lý Thông tin doanh nghiệp, Cấu hình SEO và Cấu hình chung của Website.

---

## 3. Kiến trúc Công nghệ (Tech Stack)

- **Frontend Framework:** React / Next.js (TypeScript)
- **Styling & UI:** Tailwind CSS, Vanilla CSS design tokens (Modern, vibrant dark/light, responsive, smooth transitions)
- **Backend Framework:** Node.js + Express.js (TypeScript)
- **Database:** PostgreSQL
- **ORM:** Prisma ORM
- **Media Storage:** Cloudinary hoặc AWS S3 (Không lưu file nhị phân trực tiếp trong PostgreSQL, chỉ lưu URL).
- **Authentication:** JWT (JSON Web Token) / HttpOnly Cookie cho Admin session.

---

## 4. Cấu trúc Thư mục chuẩn của Dự án

```text
interior-design-website-starter/
│
├── frontend/                     # Ứng dụng Frontend (Next.js / React)
│   ├── src/
│   │   ├── components/           # UI components dùng chung (Button, Card, Modal...)
│   │   ├── layouts/              # Header, Footer, AdminLayout, MainLayout
│   │   ├── features/             # Business features (projects, services, posts, leads...)
│   │   ├── pages/ (hoặc app/)    # Routes / Trang giao diện Guest và Admin
│   │   ├── services/             # API clients, axios instances
│   │   ├── hooks/                # Custom React hooks
│   │   ├── types/                # TypeScript interfaces / type definitions
│   │   └── utils/                # Helper functions, formatters
│   ├── public/                   # Static assets
│   └── package.json
│
├── backend/                      # Ứng dụng Backend (Node.js + Express)
│   ├── src/
│   │   ├── modules/              # Các module nghiệp vụ (auth, projects, services, posts, leads...)
│   │   ├── controllers/          # HTTP request handlers
│   │   ├── services/             # Core business logic
│   │   ├── repositories/         # Prisma queries / data access layer
│   │   ├── routes/               # Express route definitions
│   │   ├── middlewares/          # Auth, validation, error handler, rate limit
│   │   ├── validators/           # Input data schemas (Zod / Joi)
│   │   ├── utils/                # Password hash, JWT helpers, logger
│   │   ├── config/               # App configuration & env setup
│   │   └── app.ts                # App entry point
│   ├── prisma/
│   │   └── schema.prisma         # Prisma Schema definition
│   └── package.json
│
├── docs/                         # Tài liệu kỹ thuật & nghiệp vụ
│   ├── PROJECT_OVERVIEW.md       # Tổng quan hệ thống & kiến trúc
│   ├── BUSINESS_RULES.md         # Quy tắc nghiệp vụ chi tiết theo từng module
│   ├── DATABASE.md               # Mô hình dữ liệu & Prisma Schema
│   ├── API_DOCUMENTATION.md      # Quy ước REST API specs & Endpoints
│   ├── TESTING_GUIDE.md          # Hướng dẫn kiểm thử & trường hợp biên
│   ├── ROADMAP_AND_TASKS.md      # Tiến độ module & công việc tiếp theo
│   └── CHANGELOG.md              # Nhật ký thay đổi hệ thống
│
├── AI_HANDOFF.md                 # Quy tắc bàn giao & hướng dẫn cho AI Agent
├── README.md
└── .gitignore
```

---

## 5. Nguyên tắc làm việc & Bảo mật

1. **Strict TypeScript:** Sử dụng type/interface rõ ràng, tuyệt đối không dùng `any` để bỏ qua kiểm tra kiểu dữ liệu.
2. **Xác thực Admin:** Mọi API tạo (`POST`), sửa (`PUT`/`PATCH`), xóa (`DELETE`) dữ liệu quản trị phải đi qua middleware xác thực JWT/Cookie của Admin.
3. **Quản lý mật khẩu:** Password bắt buộc được băm (hash) bằng bcrypt/argon2. Không trả field `password_hash` trong API response.
4. **Quản lý dữ liệu nhạy cảm:** Không commit file `.env` chứa secret key, DB password, API key. Tất cả nằm trong `.env` cá nhân và sử dụng `.env.example` làm mẫu.
5. **Media Management:** Tất cả ảnh/video đăng tải lên Cloudinary/S3. Database chỉ lưu trữ URL và thông tin metadata (width, height, alt text).
