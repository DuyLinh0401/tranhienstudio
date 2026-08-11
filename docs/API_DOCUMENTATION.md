# CẤU TRÚC VÀ TÀI LIỆU API (API DOCUMENTATION)

Hệ thống REST API được xây dựng trên Express.js (Node.js) với TypeScript.

---

## 1. Quy chuẩn API (API Standards)

- **Base URL:** `/api/v1` (hoặc `/api`)
- **Định dạng dữ liệu:** `application/json`
- **Xác thực Admin:** Gửi Token thông qua Header:
  ```http
  Authorization: Bearer <JWT_TOKEN>
  ```
  Hoặc cookie HttpOnly: `admin_session=<TOKEN>`

---

## 2. Format Response chuẩn

### 2.1. Response Thành công (HTTP 200 / 201)
```json
{
  "success": true,
  "message": "Lấy danh sách dự án thành công",
  "data": [
    {
      "id": "proj-123",
      "title": "Biệt thự Tân cổ điển Vinhomes",
      "slug": "biet-thu-tan-co-dien-vinhomes",
      "status": "PUBLISHED"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 45,
    "total_pages": 5
  }
}
```

### 2.2. Response Lỗi (HTTP 400 / 401 / 403 / 404 / 500)
```json
{
  "success": false,
  "message": "Dữ liệu đầu vào không hợp lệ",
  "errors": [
    {
      "field": "phone",
      "message": "Số điện thoại không đúng định dạng Việt Nam"
    }
  ]
}
```

---

## 3. Danh sách Endpoints theo Module

### 3.1. Auth Module (`/api/v1/auth`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | Admin đăng nhập (email, password) | No |
| `POST` | `/api/v1/auth/logout` | Admin đăng xuất (Clear token/cookie) | Yes |
| `GET` | `/api/v1/auth/me` | Lấy thông tin tài khoản Admin hiện tại | Yes |
| `PUT` | `/api/v1/auth/change-password` | Đổi mật khẩu Admin | Yes |

---

### 3.2. Public Guest APIs (`/api/v1/public`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/projects` | Lấy danh sách dự án PUBLISHED (Query: `category`, `style`, `page`, `limit`) | No |
| `GET` | `/api/v1/projects/:slug` | Lấy chi tiết dự án theo slug | No |
| `GET` | `/api/v1/services` | Lấy danh sách dịch vụ | No |
| `GET` | `/api/v1/services/:slug` | Lấy chi tiết dịch vụ | No |
| `GET` | `/api/v1/posts` | Lấy danh sách bài viết PUBLISHED (Query: `category`, `tag`, `page`, `limit`) | No |
| `GET` | `/api/v1/posts/:slug` | Lấy chi tiết bài viết | No |
| `GET` | `/api/v1/banners` | Lấy danh sách banner kích hoạt | No |
| `GET` | `/api/v1/company-info` | Lấy thông tin công ty & cài đặt chung | No |
| `POST` | `/api/v1/leads` | Guest gửi form yêu cầu tư vấn mới | No |

---

### 3.3. Admin Management APIs (`/api/v1/admin`) – *Bắt buộc Auth*

#### Quản lý Dự án
- `GET /api/v1/admin/projects` – Lấy tất cả dự án (gồm nháp, ẩn)
- `POST /api/v1/admin/projects` – Thêm dự án mới
- `PUT /api/v1/admin/projects/:id` – Cập nhật dự án
- `DELETE /api/v1/admin/projects/:id` – Xóa dự án
- `GET /api/v1/admin/project-categories` – CRUD Danh mục dự án
- `GET /api/v1/admin/design-styles` – CRUD Phong cách thiết kế

#### Quản lý Dịch vụ
- `GET /api/v1/admin/services` – Danh sách dịch vụ đầy đủ
- `POST /api/v1/admin/services` – Tạo dịch vụ mới
- `PUT /api/v1/admin/services/:id` – Cập nhật dịch vụ
- `DELETE /api/v1/admin/services/:id` – Xóa dịch vụ

#### Quản lý Bài viết
- `GET /api/v1/admin/posts` – Danh sách bài viết đầy đủ
- `POST /api/v1/admin/posts` – Tạo bài viết
- `PUT /api/v1/admin/posts/:id` – Cập nhật bài viết
- `DELETE /api/v1/admin/posts/:id` – Xóa bài viết

#### Quản lý Yêu cầu Tư vấn (Leads)
- `GET /api/v1/admin/leads` – Lọc danh sách lead (Query: `status`, `search`, `page`)
- `GET /api/v1/admin/leads/:id` – Xem chi tiết lead và lịch sử ghi chú
- `PATCH /api/v1/admin/leads/:id/status` – Cập nhật trạng thái (`NEW`, `CONTACTED`, `CONSULTING`, `QUOTED`, `COMPLETED`, `REJECTED`)
- `POST /api/v1/admin/leads/:id/notes` – Thêm ghi chú cho Lead

#### Quản lý Media & System
- `POST /api/v1/admin/media/upload` – Up load hình ảnh lên Cloudinary/S3
- `GET /api/v1/admin/banners` – CRUD Banners
- `PUT /api/v1/admin/company-info` – Cập nhật thông tin công ty & SEO
