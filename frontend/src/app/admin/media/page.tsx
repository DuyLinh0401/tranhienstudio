'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import CloudinaryImageUploader from '@/components/admin/CloudinaryImageUploader';
import { Search, Trash2, ExternalLink } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

interface MediaItem {
  id: string;
  name: string;
  url: string;
  size: string;
  storage: string;
  createdAt: string;
}

export default function AdminMediaPage() {
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUploader, setShowUploader] = useState(false);

  useEffect(() => {
    fetchMediaFiles();
  }, []);

  const fetchMediaFiles = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('admin_token') || '';
      const res = await fetch(`${API_BASE_URL}/admin/media`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setMediaList(data.data);
      }
    } catch (_err) {
      setMediaList([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadSuccess = () => {
    fetchMediaFiles();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc muốn xóa ảnh này khỏi Cloudinary CDN?')) return;
    const token = localStorage.getItem('token') || localStorage.getItem('admin_token') || '';
    try {
      await fetch(`${API_BASE_URL}/admin/media/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchMediaFiles();
    } catch (_err) {
      fetchMediaFiles();
    }
  };

  const filteredMedia = mediaList.filter((m) =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AdminLayout title="Thư Viện Media Cloudinary CDN" subtitle="Quản lý tập tin hình ảnh đăng tải trực tiếp lên Cloudinary (Hỗ trợ tối đa 5 ảnh/lần)">
      <div className="space-y-6">
        {/* Action Header & Upload Toggle */}
        <div className="bg-white p-6 border border-luxury-border shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-xl font-semibold text-luxury-dark">Tài Nguyên Hình Ảnh Cloudinary</h2>
              <p className="text-xs text-luxury-muted mt-0.5">Tải ảnh lên hệ thống lưu trữ Cloudinary CDN (Tối đa 5 ảnh cùng lúc)</p>
            </div>

            <button
              onClick={() => setShowUploader(!showUploader)}
              className="px-5 py-2.5 bg-luxury-dark text-white text-xs uppercase tracking-wider font-semibold hover:bg-luxury-wood transition-colors"
            >
              {showUploader ? 'Đóng Khu Vực Upload' : '+ Upload Ảnh Mới (Tối Đa 5 Ảnh)'}
            </button>
          </div>

          {/* Cloudinary Uploader Component */}
          {showUploader && (
            <div className="pt-4 border-t border-luxury-border">
              <CloudinaryImageUploader
                onUploadSuccess={handleUploadSuccess}
                maxFiles={5}
                label="Tải Ảnh Lên Cloudinary CDN (Tối Đa 5 File)"
              />
            </div>
          )}
        </div>

        {/* Search Bar */}
        <div className="bg-white p-4 border border-luxury-border shadow-xs flex justify-between items-center">
          <div className="relative w-full sm:w-96">
            <input
              type="text"
              placeholder="Tìm kiếm tên file ảnh..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-cream-100 border border-luxury-border text-xs focus:outline-none focus:border-luxury-wood"
            />
            <Search className="w-4 h-4 text-luxury-muted absolute left-3 top-2.5" />
          </div>

          <span className="text-xs text-luxury-muted font-mono font-medium">Tổng số: {filteredMedia.length} file</span>
        </div>

        {/* Media Grid */}
        <div className="bg-white p-6 border border-luxury-border shadow-xs">
          {loading ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Đang nạp danh sách file media từ Cloudinary CDN...</div>
          ) : filteredMedia.length === 0 ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Chưa có hình ảnh nào trong thư viện Cloudinary CDN.</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {filteredMedia.map((m) => (
                <div key={m.id} className="bg-white border border-luxury-border p-3 group shadow-xs hover:border-luxury-wood transition-colors flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="aspect-[4/3] overflow-hidden border border-luxury-border bg-cream-100 relative">
                      <img src={m.url} alt={m.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      <a
                        href={m.url}
                        target="_blank"
                        rel="noreferrer"
                        className="absolute top-2 right-2 p-1 bg-black/60 text-white rounded hover:bg-luxury-wood opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Xem ảnh gốc Cloudinary"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                    <div>
                      <p className="text-xs font-semibold truncate text-luxury-dark">{m.name}</p>
                      <div className="flex justify-between items-center text-[10px] text-luxury-muted mt-1">
                        <span>{m.size}</span>
                        <span className="font-mono text-luxury-wood">{m.storage}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 mt-3 border-t border-luxury-border/50 flex justify-between items-center text-[11px]">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(m.url);
                        alert('Đã sao chép link ảnh Cloudinary vào clipboard!');
                      }}
                      className="text-luxury-wood hover:underline font-semibold"
                    >
                      Copy URL
                    </button>
                    <button
                      onClick={() => handleDelete(m.id)}
                      className="text-gray-400 hover:text-red-600 transition-colors p-1"
                      title="Xóa ảnh"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
