# THIẾT KẾ CƠ SỞ DỮ LIỆU (DATABASE DOCUMENTATION)

Tài liệu thiết kế chi tiết Cơ sở dữ liệu **PostgreSQL** của dự án dựa trên file khởi tạo chuẩn [`schema.sql`](file:///d:/Onsite/interior-design-website-ai-starter/interior-design-website-starter/schema.sql).

---

## 1. Tổng quan & Quy định Database

- **Hệ quản trị CSDl:** PostgreSQL
- **Extension:** `pgcrypto` (hỗ trợ hàm sinh UUID `gen_random_uuid()`)
- **Tổng số bảng:** **38 bảng** (được phân thành 8 nhóm chức năng)
- **Kiểu dữ liệu Enum chuẩn:**
  - `content_status`: `'DRAFT'`, `'PUBLISHED'`, `'ARCHIVED'`
  - `lead_status`: `'NEW'`, `'CONTACTED'`, `'CONSULTING'`, `'QUOTED'`, `'COMPLETED'`, `'REJECTED'`
- **Nguyên tắc lưu trữ hình ảnh:**
  - Không lưu binary trong DB. Dữ liệu hình ảnh được quản lý tập trung thông qua bảng `media`, các bảng khác tham chiếu qua khóa ngoại `image_id` / `thumbnail_id` / `media_id` hoặc lưu `file_url`.
- **Khóa chính & Thời gian:**
  - Khóa chính chuẩn: `UUID`
  - Thời gian mặc định: `created_at TIMESTAMPTZ DEFAULT NOW()`, `updated_at TIMESTAMPTZ DEFAULT NOW()`

---

## 2. Chi tiết 38 Bảng Dữ liệu theo 8 Nhóm Chức năng

### 2.1. Nhóm Quản trị, Người dùng & Phân quyền (4 bảng)
1. **`roles`**: Danh mục vai trò trong hệ thống (`id`, `name`, `code`, `description`, `status`, `created_at`, `updated_at`).
2. **`permissions`**: Danh mục quyền hạn (`id`, `name`, `code`, `module`, `description`, `created_at`, `updated_at`).
3. **`role_permissions`**: Bảng trung gian Vai trò - Quyền hạn (`role_id`, `permission_id`).
4. **`users`**: Tài khoản quản trị & người dùng (`id`, `role_id`, `full_name`, `email`, `phone`, `password_hash`, `avatar_url`, `status`, `last_login_at`, `created_at`, `updated_at`).

### 2.2. Nhóm Cấu hình Website & Doanh nghiệp (5 bảng)
5. **`company_profiles`**: Hồ sơ doanh nghiệp (`id`, `company_name`, `legal_name`, `tax_code`, `slogan`, `description`, `logo_url`, `favicon_url`, `address`, `working_hours`, `created_at`, `updated_at`).
6. **`contact_settings`**: Cấu hình thông tin liên hệ (`id`, `label`, `phone`, `hotline`, `email`, `address`, `google_map_embed`, `created_at`, `updated_at`).
7. **`social_links`**: Liên kết mạng xã hội (`id`, `platform`, `url`, `icon`, `sort_order`, `status`, `created_at`, `updated_at`).
8. **`site_settings`**: Cài đặt chung hệ thống theo key-value JSON (`id`, `setting_key`, `setting_value`, `setting_group`, `description`, `created_at`, `updated_at`).
9. **`seo_settings`**: Cấu hình SEO theo từng trang (`id`, `page_key`, `title`, `meta_description`, `keywords`, `canonical_url`, `og_title`, `og_description`, `og_image_url`, `robots`, `created_at`, `updated_at`).

### 2.3. Nhóm Media & Giao diện (4 bảng)
10. **`media`**: Quản lý tập trung thư viện hình ảnh & tệp tin (`id`, `file_name`, `original_name`, `file_url`, `provider`, `public_id`, `mime_type`, `file_size`, `width`, `height`, `alt_text`, `caption`, `created_by`, `created_at`, `updated_at`).
11. **`banners`**: Banner slide quảng cáo giao diện (`id`, `title`, `subtitle`, `image_id`, `mobile_image_id`, `button_text`, `button_url`, `position`, `sort_order`, `status`, `created_at`, `updated_at`).
12. **`menus`**: Danh sách menu navigation (`id`, `name`, `code`, `status`, `created_at`, `updated_at`).
13. **`menu_items`**: Chi tiết item menu điều hướng (`id`, `menu_id`, `parent_id`, `label`, `url`, `target`, `sort_order`, `status`, `created_at`, `updated_at`).

### 2.4. Nhóm Quản lý Dịch vụ & Gói giá (3 bảng)
14. **`services`**: Danh mục dịch vụ thiết kế / thi công (`id`, `name`, `slug`, `short_description`, `content`, `thumbnail_id`, `banner_id`, `status`, `featured`, `sort_order`, `created_at`, `updated_at`).
15. **`service_features`**: Các điểm nổi bật của dịch vụ (`id`, `service_id`, `title`, `description`, `icon`, `sort_order`, `created_at`, `updated_at`).
16. **`pricing_packages`**: Gói giá dịch vụ tham khảo (`id`, `service_id`, `name`, `description`, `price`, `price_unit`, `features`, `sort_order`, `status`, `created_at`, `updated_at`).

### 2.5. Nhóm Quản lý Dự án - Portfolio (10 bảng)
17. **`project_categories`**: Danh mục dự án (`id`, `name`, `slug`, `description`, `image_id`, `sort_order`, `status`, `created_at`, `updated_at`).
18. **`design_styles`**: Phong cách thiết kế (`id`, `name`, `slug`, `description`, `content`, `image_id`, `status`, `sort_order`, `created_at`, `updated_at`).
19. **`style_features`**: Điểm nổi bật của phong cách (`id`, `style_id`, `title`, `description`, `icon`, `sort_order`, `created_at`, `updated_at`).
20. **`projects`**: Thông tin chi tiết dự án (`id`, `category_id`, `name`, `slug`, `location`, `area`, `area_unit`, `bedrooms`, `completion_year`, `short_description`, `content`, `thumbnail_id`, `status`, `featured`, `sort_order`, `created_by`, `published_at`, `created_at`, `updated_at`).
21. **`project_images`**: Album hình ảnh dự án (`id`, `project_id`, `media_id`, `room_name`, `caption`, `sort_order`, `is_cover`, `created_at`, `updated_at`).
22. **`project_styles`**: Bảng trung gian Dự án - Phong cách (`project_id`, `style_id`).
23. **`project_tags`**: Thẻ tag dự án (`id`, `name`, `slug`, `created_at`, `updated_at`).
24. **`project_tag_maps`**: Bảng trung gian Dự án - Tag (`project_id`, `tag_id`).
25. **`videos`**: Thư viện video dự án (`id`, `project_id`, `title`, `video_url`, `provider`, `thumbnail_id`, `description`, `sort_order`, `status`, `created_at`, `updated_at`).

### 2.6. Nhóm Bài viết, FAQ & Đánh giá (8 bảng)
26. **`post_categories`**: Danh mục bài viết (`id`, `name`, `slug`, `description`, `sort_order`, `status`, `created_at`, `updated_at`).
27. **`posts`**: Bài viết tin tức & tư vấn (`id`, `category_id`, `author_id`, `title`, `slug`, `summary`, `content`, `thumbnail_id`, `status`, `featured`, `published_at`, `created_at`, `updated_at`).
28. **`tags`**: Thẻ tag bài viết (`id`, `name`, `slug`, `created_at`, `updated_at`).
29. **`post_tag_maps`**: Bảng trung gian Bài viết - Tag (`post_id`, `tag_id`).
30. **`faq_categories`**: Danh mục câu hỏi thường gặp (`id`, `name`, `slug`, `description`, `sort_order`, `status`, `created_at`, `updated_at`).
31. **`faqs`**: Câu hỏi & Câu trả lời FAQ (`id`, `category_id`, `question`, `answer`, `sort_order`, `status`, `created_at`, `updated_at`).
32. **`testimonials`**: Đánh giá phản hồi của khách hàng (`id`, `customer_name`, `customer_position`, `content`, `rating`, `avatar_id`, `project_id`, `status`, `sort_order`, `created_at`, `updated_at`).
33. **`work_processes`**: Các bước quy trình làm việc (`id`, `step_number`, `title`, `description`, `icon`, `image_id`, `sort_order`, `status`, `created_at`, `updated_at`).

### 2.7. Nhóm CRM & Thu thập Yêu cầu Tư vấn (4 bảng)
34. **`customers`**: Hồ sơ thông tin khách hàng (`id`, `full_name`, `phone`, `email`, `address`, `notes`, `created_at`, `updated_at`).
35. **`leads`**: Yêu cầu tư vấn gửi từ Guest (`id`, `customer_id`, `full_name`, `phone`, `email`, `property_type`, `area`, `budget_min`, `budget_max`, `message`, `source`, `status`, `assigned_to`, `created_at`, `updated_at`).
36. **`lead_services`**: Bảng trung gian Lead - Dịch vụ quan tâm (`lead_id`, `service_id`).
37. **`lead_notes`**: Ghi chú tư vấn của Admin cho Lead (`id`, `lead_id`, `user_id`, `content`, `created_at`, `updated_at`).

### 2.8. Nhóm Nhật ký Hệ thống (1 bảng)
38. **`activity_logs`**: Nhật ký lịch sử thao tác hệ thống (`id`, `user_id`, `action`, `entity_type`, `entity_id`, `description`, `ip_address`, `user_agent`, `metadata`, `created_at`).

---

## 3. Các Chỉ mục (Indexes) Tối ưu Truy vấn

- `idx_projects_category` trên `projects(category_id)`
- `idx_projects_status` trên `projects(status)`
- `idx_posts_category` trên `posts(category_id)`
- `idx_posts_status` trên `posts(status)`
- `idx_leads_status` trên `leads(status)`
- `idx_leads_created_at` trên `leads(created_at)`
- `idx_activity_logs_user` trên `activity_logs(user_id)`
