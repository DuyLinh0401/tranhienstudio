'use client';

import AdminLayout from '@/components/admin/AdminLayout';
import { GitMerge, Plus } from 'lucide-react';

export default function AdminMenusPage() {
  return (
    <AdminLayout title="Quản Lý Menu Website" subtitle="Cấu hình danh mục menu Header, Footer & Mobile">
      <div className="space-y-6">
        <div className="flex justify-between items-center bg-white p-6 border border-luxury-border shadow-xs">
          <div>
            <h2 className="font-serif text-xl font-semibold">Danh Sách Menu Hệ Thống</h2>
            <p className="text-xs text-luxury-muted mt-0.5">Quản lý và kéo thả sắp xếp các liên kết Menu</p>
          </div>
          <button className="px-4 py-2.5 bg-luxury-dark text-white text-xs uppercase tracking-wider font-semibold hover:bg-luxury-wood">
            + Thêm Menu Mới
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 border border-luxury-border shadow-xs">
            <h3 className="font-serif text-lg font-semibold mb-2">Header Main Menu</h3>
            <p className="text-xs text-luxury-muted mb-4">Menu chính điều hướng thanh đầu trang</p>
            <ul className="space-y-2 text-xs font-medium">
              <li className="p-2.5 bg-cream-50 border border-luxury-border">1. Trang Chủ (/)</li>
              <li className="p-2.5 bg-cream-50 border border-luxury-border">2. Giới Thiệu (/gioi-thieu)</li>
              <li className="p-2.5 bg-cream-50 border border-luxury-border">3. Dự Án Portfolio (/du-an)</li>
              <li className="p-2.5 bg-cream-50 border border-luxury-border">4. Dịch Vụ (/dich-vu)</li>
              <li className="p-2.5 bg-cream-50 border border-luxury-border">5. Liên Hệ (/lien-he)</li>
            </ul>
          </div>

          <div className="bg-white p-6 border border-luxury-border shadow-xs">
            <h3 className="font-serif text-lg font-semibold mb-2">Footer Quick Links</h3>
            <p className="text-xs text-luxury-muted mb-4">Menu liên kết nhanh ở chân trang</p>
            <ul className="space-y-2 text-xs font-medium">
              <li className="p-2.5 bg-cream-50 border border-luxury-border">1. Tạp Chí kiến Trúc</li>
              <li className="p-2.5 bg-cream-50 border border-luxury-border">2. Bảng Giá Thi Công</li>
              <li className="p-2.5 bg-cream-50 border border-luxury-border">3. Quy Trình 5 Bước</li>
            </ul>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
