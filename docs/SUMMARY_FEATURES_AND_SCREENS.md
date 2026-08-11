# TỔNG QUAN TÍNH NĂNG VÀ CÁC MÀN HÌNH WEBSITE ATELIER ARCH INTERIOR DESIGN

Tài liệu tóm tắt cấu trúc màn hình, phân quyền người dùng và toàn bộ các chức năng hệ thống trên giao diện **Client (Public)** và **Trang Quản trị (Admin Dashboard)**.

---

## 👥 1. Phân Quyền Người Dùng

1. **Khách truy cập (Guest / Client):**
   - Không cần đăng nhập.
   - Xem thông tin doanh nghiệp, bộ sưu tập dự án, chi tiết dịch vụ, bảng giá, bài viết tin tức.
   - Sử dụng các công cụ tương tác 2D vs 3D Render và trình xoay mô hình 3D Canvas WebGL 360°.
   - Gửi Form yêu cầu tư vấn & báo giá công trình.
   - Sử dụng Widget liên hệ nhanh (Hotline, Chat Zalo, Fanpage Facebook).

2. **Quản trị viên (Admin):**
   - Đăng nhập bảo mật bằng tài khoản Admin (JWT Authentication / HttpOnly Cookie).
   - Quản lý toàn bộ dữ liệu dự án, bài viết, dịch vụ, bảng giá, bộ lọc phong cách.
   - Quản lý danh sách Yêu cầu tư vấn (Leads) từ khách hàng, cập nhật trạng thái xử lý.
   - Upload hình ảnh trực tiếp lên Cloudinary.
   - Cấu hình thông tin doanh nghiệp, liên kết mạng xã hội và cài đặt SEO.

---

## 🌐 2. Danh Sách Màn Hình Giao Diện Public (Dành cho Khách hàng)

### 2.1. Trang Chủ (`/`)
*   **Hero Banner Section:** Slideshow / Video không gian nội thất đẳng cấp, sologan thương hiệu và nút bấm Đặt lịch hẹn tư vấn.
*   **Khối Thống kê Năng lực:** Số năm kinh nghiệm, quy mô xưởng sản xuất 2.500m², số lượng dự án biệt thự/penthouse đã hoàn thành.
*   **Showcase Dự Án Đã Thực Hiện (Portfolio Swiper):** Filter dự án theo loại hình (Biệt thự, Penthouse, Chung cư, Nhà phố), xem slider hình ảnh sắc nét và link chuyển sang bài viết chi tiết.
*   **Bộ 3 Dịch Vụ Chủ Đạo:** Thi công trọn gói Turnkey, Chế tác gỗ óc chó tự nhiên Bắc Mỹ, Thiết kế penthouse sang trọng.
*   **Quy Trình 5 Bước Thực Hiện Độc Bản:** Từ khảo sát mặt bằng 2D, dựng 3D, sản xuất tại xưởng đến bàn giao chìa khóa trao tay.
*   **Form Đăng Ký Tư Vấn (Leads Form):** Nhập họ tên, số điện thoại, loại công trình, diện tích để gửi thẳng yêu cầu về hệ thống Admin.
*   **Quick Contact Widget:** Nút gọi điện Nổi (Hotline), nút Chat Zalo, nút Fanpage Facebook cố định góc màn hình và thanh Bottom Dock trên thiết bị di động.

### 2.2. Trang Giới Thiệu Doanh Nghiệp (`/gioi-thieu`)
*   **Câu chuyện thương hiệu:** Tầm nhìn, sứ mệnh và định hướng dòng sản phẩm Minimal Luxury.
*   **Năng lực sản xuất:** Giới thiệu xưởng chế tác gỗ óc chó 2.500m² tại Hà Nội trang bị máy CNC 5 trục và sơn Inchem 7 lớp.
*   **Đội ngũ nhân sự:** Đội ngũ Kiến trúc sư & Nghệ nhân gỗ óc chó trên 12 năm kinh nghiệm.

### 2.3. Trang Danh Sách Dịch Vụ (`/dich-vu`)
*   **Editorial Masthead Banner:** Giới thiệu giải pháp thiết kế & thi công độc bản.
*   **Hero Spotlight Service:** Dịch vụ thi công trọn gói chủ đạo với hình ảnh khổ lớn và thông số chi tiết.
*   **Danh Mục Dịch Vụ Z-Shape:** Trình bày xen kẽ giữa hình ảnh và tính năng nổi bật của từng gói dịch vụ.
*   **Ma Trận Bảng Giá (Pricing Matrix):** So sánh 3 gói giá (Gói Thiết kế 3D, Gói Thi công Trọn gói, Gói Chế tác Gỗ óc chó).
*   **Trực Quan Hóa Tương Tác 2D/3D:** Khối tương tác so sánh giữa mặt bằng 2D và phối cảnh 3D Render HD.

### 2.4. Trang Chi Tiết Dịch Vụ (`/dich-vu/[slug]`)
*   **Header & Metadata:** Tiêu đề dịch vụ, nhãn phân loại, mô tả ngắn nổi bật và nút bấm Đăng ký tư vấn.
*   **Bài viết thuyết minh chuẩn Editorial:** Nội dung chi tiết về quy trình, vật liệu và cam kết của Atelier Arch.
*   **Interactive Simulation Suite (Accordion 2D/3D):** Nút mở rộng/thu gọn thông minh giúp tiết kiệm diện tích cuộn trang:
    *   *Tab 1:* Slider kéo thả so sánh Mặt bằng 2D vs 3D Render.
    *   *Tab 2:* Trình xem 3D Canvas WebGL tương tác xoay 360°.
*   **Các Gói Giá Dịch Vụ Áp Dụng:** Bảng giá chi tiết kèm danh sách tính năng và nút đăng ký.
*   **Khám Phá Các Dịch Vụ Khác:** Grid 3 cột hiển thị các dịch vụ liên quan khác kèm link chuyển trang nhanh.

### 2.5. Trang Bộ Sưu Tập Dự Án (`/du-an`)
*   **Header & Bộ Lọc Động:** Thanh tìm kiếm thời gian thực (Live Search) theo tên/vị trí + các tab lọc theo loại hình công trình từ CSDL.
*   **Dự Án Mới Nhất (Top Spotlight):** Hiển thị công trình mới bàn giao với hình ảnh toàn cảnh và các thông số vị trí, diện tích, số phòng ngủ.
*   **Trình Xem 3D WebGL Canvas 360° (Bật/Tắt):** Cho phép xem mô hình vật liệu xoay 3D trực quan.
*   **Bento Grid Portfolio Showcase:** Lưới bento hiển thị danh sách dự án bám sát CSDL.

### 2.6. Trang Chi Tiết Dự Án / Case Study (`/du-an/[slug]`)
*   **Thanh Thông Số Công Trình (Metadata Bar):** Vị trí, diện tích quy hoạch, năm hoàn thành, phong cách chủ đạo.
*   **Thuyết minh ý tưởng & Case Study:** Bài viết giới thiệu giải pháp kiến trúc và bố trí công năng.
*   **Khối Tương Tác 2D vs 3D:** Slider so sánh bản vẽ 2D và ảnh thực tế hoàn thiện.
*   **Bộ Sưu Tập Ảnh Studio HD:** Thư viện ảnh chụp góc rộng của công trình.
*   **Bảng Danh Mục Vật Liệu & Thiết Bị Chế Tác:** Danh sách loại gỗ, đá Marble, phụ kiện cao cấp sử dụng.

### 2.7. Trang Tin Tức & Cẩm Nang (`/bai-viet`)
*   **Bài viết nổi bật (Featured Post):** Bài viết mới và quan trọng nhất được ghim lên đầu.
*   **Phân loại & Tìm kiếm:** Lọc bài viết theo danh mục (Xu hướng thiết kế, Phong thủy, Cẩm nang thi công...).
*   **Lưới bài viết (Article Grid):** Danh sách bài viết có phân trang.

### 2.8. Trang Chi Tiết Bài Viết (`/bai-viet/[slug]`)
*   **Nội dung bài viết chuẩn SEO:** Tiêu đề, tác giả, ngày đăng, thời gian đọc ước tính, nội dung đính kèm hình ảnh sắc nét.
*   **Khối bài viết liên quan:** Đề xuất 3 bài viết cùng chủ đề ở cuối trang.

### 2.9. Trang Liên Hệ (`/lien-he`)
*   **Form gửi yêu cầu tư vấn:** Điền thông tin cá nhân và nội dung cần tư vấn.
*   **Bản đồ Showroom:** Nhúng bản đồ Google Maps chỉ đường đến văn phòng/showroom.
*   **Thông tin trực:** Số điện thoại hotline, email công ty, địa chỉ trụ sở và thời gian làm việc.

---

## 🛠️ 3. Danh Sách Màn Hình Giao Diện Quản Trị (Admin Dashboard)

### 3.1. Trang Đăng Nhập Admin (`/admin/login`)
*   Form đăng nhập bằng Email/Username và Mật khẩu.
*   Lưu JWT Token an toàn vào `localStorage` hoặc HttpOnly Cookie.

### 3.2. Trang Dashboard Tổng Quan (`/admin`)
*   **Thẻ Thống kê Số lượng (Metrics Cards):** Tổng số Dự án, Dịch vụ, Bài viết và Yêu cầu tư vấn mới.
*   **Bảng Yêu cầu tư vấn mới nhất:** Danh sách khách hàng vừa đăng ký tư vấn trên website.
*   **Phím tắt thao tác nhanh (Quick Actions):** Thêm dự án mới, Đăng bài viết mới, Cấu hình thông tin.

### 3.3. Trang Quản Lý Dự Án (`/admin/projects`)
*   **Bảng danh sách dự án:** Hiển thị tên, ảnh đại diện, loại hình, phong cách, trạng thái (Xuất bản / Nháp).
*   **Form Thêm / Sửa Dự án:** 
    *   Tên dự án, đường dẫn Slug, vị trí, diện tích, số phòng ngủ, năm hoàn thành.
    *   Chọn Loại công trình & Phong cách thiết kế.
    *   Upload ảnh đại diện và album ảnh qua **Cloudinary Image Uploader**.
    *   Trình soạn thảo nội dung thuyết minh dự án.
*   **Thao tác:** Thêm mới, Chỉnh sửa, Đổi trạng thái, Xóa dự án.

### 3.4. Trang Quản Lý Loại Công Trình & Phong Cách (`/admin/projects/categories`, `/admin/projects/styles`)
*   Quản lý danh mục loại hình (Biệt thự, Penthouse, Nhà phố...) và phong cách (Modern Classic, Minimal Luxury, Wabi Sabi...).
*   Thêm mới, sửa tên, đổi slug, bật/tắt trạng thái hiển thị.

### 3.5. Trang Quản Lý Dịch Vụ & Gói Bảng Giá (`/admin/services`)
*   Quản lý danh sách các dịch vụ thiết kế & thi công.
*   Cấu hình mô tả ngắn, giá ước tính, tính năng nổi bật và các gói giá dịch vụ chi tiết (Package pricing).

### 3.6. Trang Quản Lý Bài Viết & Cẩm Nang (`/admin/posts`)
*   Bảng quản lý tin tức, danh mục bài viết.
*   Trình soạn thảo Rich Text Editor đăng bài chuẩn SEO.

### 3.7. Trang Quản Lý Yêu Cầu Tư Vấn - Leads (`/admin/leads`)
*   Quản lý danh sách khách hàng gửi Form từ trang chủ, trang dịch vụ, trang liên hệ.
*   Hiển thị Họ tên, Số điện thoại, Loại công trình, Diện tích, Ghi chú.
*   **Cập nhật Trạng thái Xử lý:** `NEW` (Mới), `CONTACTED` (Đã liên hệ), `CONSULTING` (Đang tư vấn), `QUOTED` (Đã báo giá), `COMPLETED` (Hoàn thành), `REJECTED` (Hủy).

### 3.8. Trang Cấu Hình Doanh Nghiệp (`/admin/settings/company`)
*   Cấu hình Tên doanh nghiệp, Tên pháp lý, Mã số thuế, Slogan, Địa chỉ trụ sở.

### 3.9. Trang Cấu Hình Mạng Xã Hội (`/admin/settings/social`)
*   Cấu hình số Hotline chính, Link Zalo tư vấn, Link Fanpage Facebook, Youtube, Tiktok.

### 3.10. Trang Cấu Hình SEO Meta (`/admin/settings/seo`)
*   Cấu hình SEO Title mặc định, Meta Description, Từ khóa tìm kiếm, Mã Google Analytics ID, Facebook Pixel ID.

---

## 🏗️ 4. Công Nghệ & Kiến Trúc Hệ Thống

*   **Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS, Lucide React Icons, Swiper.js, Framer Motion.
*   **Backend:** Node.js, Express.js, TypeScript, Prisma ORM, PostgreSQL (Neon Cloud Database / Supabase).
*   **Lưu trữ Media:** Cloudinary API (Tự động nén WebP/AVIF).
*   **Bảo mật:** JWT Authentication, Input Sanitization (XSS Defense), CORS Protection.
