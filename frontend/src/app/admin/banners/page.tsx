'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Plus, Edit, Trash2, CheckCircle2, XCircle, X, Image as ImageIcon } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';
import CloudinaryImageUploader from '@/components/admin/CloudinaryImageUploader';
import { toast } from '@/components/ui/Toast';
import ConfirmModal from '@/components/ui/ConfirmModal';

interface BannerItem {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  position: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState<BannerItem | null>(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [position, setPosition] = useState('HOME_HERO');
  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');
  const [deletingBannerId, setDeletingBannerId] = useState<string | null>(null);

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    const token = localStorage.getItem('admin_token');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/banners`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setBanners(data.data);
      }
    } catch (err) {
      console.error('Fetch banners error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingBanner(null);
    setTitle('');
    setSubtitle('');
    setImageUrl('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1600&auto=format&fit=crop');
    setPosition('HOME_HERO');
    setStatus('ACTIVE');
    setShowModal(true);
  };

  const handleOpenEdit = (b: BannerItem) => {
    setEditingBanner(b);
    setTitle(b.title);
    setSubtitle(b.subtitle);
    setImageUrl(b.imageUrl);
    setPosition(b.position);
    setStatus(b.status);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.warning('Vui lòng nhập tiêu đề banner.');
      return;
    }
    if (!imageUrl) {
      toast.warning('Vui lòng tải ảnh banner lên Cloudinary!');
      return;
    }

    const token = localStorage.getItem('admin_token');
    const endpoint = editingBanner
      ? `${API_BASE_URL}/admin/banners/${editingBanner.id}`
      : `${API_BASE_URL}/admin/banners`;
    const method = editingBanner ? 'PATCH' : 'POST';

    try {
      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title: title.trim(), subtitle, imageUrl, position, status }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(editingBanner ? 'Đã cập nhật banner thành công!' : 'Đã tạo banner mới thành công!');
        fetchBanners();
        setShowModal(false);
      } else {
        toast.error(data.message || 'Không thể lưu banner');
      }
    } catch (err) {
      toast.error('Lỗi kết nối máy chủ');
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: 'ACTIVE' | 'INACTIVE') => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const token = localStorage.getItem('admin_token');

    try {
      const res = await fetch(`${API_BASE_URL}/admin/banners/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Đã ${nextStatus === 'ACTIVE' ? 'bật' : 'ẩn'} hiển thị banner`);
        setBanners((prev) => prev.map((b) => (b.id === id ? { ...b, status: nextStatus } : b)));
      } else {
        toast.error(data.message || 'Lỗi đổi trạng thái');
      }
    } catch (err) {
      toast.error('Lỗi khi đổi trạng thái banner');
    }
  };

  const confirmDeleteBanner = async () => {
    if (!deletingBannerId) return;

    const token = localStorage.getItem('admin_token');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/banners/${deletingBannerId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Đã xóa banner khỏi hệ thống!');
        setBanners((prev) => prev.filter((b) => b.id !== deletingBannerId));
      } else {
        toast.error(data.message || 'Không thể xóa banner');
      }
    } catch (err) {
      toast.error('Lỗi khi xóa banner');
    } finally {
      setDeletingBannerId(null);
    }
  };

  return (
    <AdminLayout title="Quản Lý Banner Sliders" subtitle="Cấu hình slider banner">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 border border-luxury-border shadow-xs">
          <div>
            <h2 className="font-serif text-xl font-semibold text-luxury-dark">Danh Sách Banners Website</h2>
            <p className="text-xs text-luxury-muted mt-0.5">Quản lý các hình ảnh và câu khẩu hiệu trình chiếu slider</p>
          </div>

          <button
            onClick={handleOpenCreate}
            className="px-5 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors flex items-center justify-center gap-2 shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>+ Thêm Banner Mới</span>
          </button>
        </div>

        <div className="bg-white border border-luxury-border shadow-xs overflow-x-auto">
          {loading ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Đang tải danh sách banner...</div>
          ) : banners.length === 0 ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Chưa có banner nào.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-cream-100 border-b border-luxury-border uppercase tracking-wider text-[11px] font-semibold text-luxury-muted">
                <tr>
                  <th className="py-3.5 px-4">Ảnh Banner</th>
                  <th className="py-3.5 px-4">Tiêu Đề Banner</th>
                  <th className="py-3.5 px-4">Tiêu Đề Phụ</th>
                  <th className="py-3.5 px-4">Vị Trí</th>
                  <th className="py-3.5 px-4">Trạng Thái</th>
                  <th className="py-3.5 px-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-luxury-border/50">
                {banners.map((b) => (
                  <tr key={b.id} className="hover:bg-cream-50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="w-20 h-12 overflow-hidden border border-luxury-border bg-cream-100">
                        <img src={b.imageUrl} alt={b.title} className="w-full h-full object-cover" />
                      </div>
                    </td>
                    <td className="py-4 px-4 font-serif font-semibold text-luxury-dark">{b.title}</td>
                    <td className="py-4 px-4 text-luxury-muted">{b.subtitle}</td>
                    <td className="py-4 px-4 font-mono font-semibold text-luxury-wood">{b.position}</td>
                    <td className="py-4 px-4">
                      {b.status === 'ACTIVE' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase font-bold bg-green-100 text-green-800 rounded">
                          <CheckCircle2 className="w-3 h-3" /> ACTIVE
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase font-bold bg-gray-200 text-gray-700 rounded">
                          <XCircle className="w-3 h-3" /> INACTIVE
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleToggleStatus(b.id, b.status)}
                        className={`px-2.5 py-1 text-[10px] uppercase font-semibold border transition-colors ${
                          b.status === 'ACTIVE'
                            ? 'border-gray-300 text-gray-700 hover:bg-gray-100'
                            : 'border-green-300 text-green-700 hover:bg-green-50'
                        }`}
                      >
                        {b.status === 'ACTIVE' ? 'Ẩn' : 'Bật'}
                      </button>

                      <button
                        onClick={() => handleOpenEdit(b)}
                        className="px-2.5 py-1 bg-cream-200 border border-luxury-border text-luxury-dark hover:bg-luxury-wood hover:text-white transition-colors text-[11px] font-semibold"
                      >
                        Sửa
                      </button>

                      <button
                        onClick={() => setDeletingBannerId(b.id)}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                        title="Xóa banner"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal Form */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 md:p-8 border border-luxury-border shadow-2xl max-w-lg w-full relative">
            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-luxury-muted hover:text-luxury-dark font-bold">
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-serif text-2xl font-semibold mb-2">{editingBanner ? 'Sửa Banner' : 'Thêm Banner Mới'}</h3>
            <p className="text-xs text-luxury-muted mb-6">Cấu hình thông tin banner trình chiếu slider</p>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Tiêu Đề Banner Chính</label>
                <input
                  type="text"
                  required
                  placeholder="Biệt Thự Đơn Lập Ecopark Grand"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-3 border text-xs font-serif font-semibold focus:outline-none focus:border-luxury-wood"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Tiêu Đề Phụ (Subtitle)</label>
                <input
                  type="text"
                  placeholder="Minimal Luxury Architecture"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="w-full p-3 border text-xs focus:outline-none focus:border-luxury-wood"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-2 text-luxury-dark flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-luxury-wood" />
                    <span>Ảnh Banner (Cloudinary CDN) <span className="text-red-500">*</span></span>
                  </span>
                  <span className="text-[11px] font-mono text-luxury-wood bg-luxury-wood/10 px-2 py-0.5 rounded border border-luxury-wood/20">
                    Cloudinary CDN
                  </span>
                </label>

                {imageUrl ? (
                  <div className="p-4 bg-cream-50 border border-luxury-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded shadow-xs">
                    <div className="flex items-center gap-4 overflow-hidden">
                      <div className="w-28 h-16 border border-luxury-border overflow-hidden bg-white shadow-xs rounded shrink-0 relative group">
                        <img src={imageUrl} alt="Banner Preview" className="w-full h-full object-cover" />
                      </div>
                      <div className="space-y-1 overflow-hidden">
                        <p className="text-xs font-semibold text-luxury-dark flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                          <span>Ảnh đã tải lên Cloudinary</span>
                        </p>
                        <p className="text-[11px] font-mono text-luxury-muted truncate max-w-xs">
                          {imageUrl}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setImageUrl('')}
                        className="px-3.5 py-2 bg-white text-red-600 border border-red-200 text-xs font-semibold hover:bg-red-600 hover:text-white transition-colors flex items-center gap-1.5 rounded shadow-2xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Thay Ảnh Khác</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <CloudinaryImageUploader
                    onUploadSuccess={(urls) => {
                      if (urls.length > 0) setImageUrl(urls[0]);
                    }}
                    maxFiles={1}
                    label="Tải Ảnh Banner Lên Cloudinary CDN"
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Vị Trí Hiển Thị</label>
                  <select
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    className="w-full p-3 border text-xs focus:outline-none focus:border-luxury-wood bg-white"
                  >
                    <option value="HOME_HERO">Trang Chủ Hero</option>
                    <option value="PROJECTS_HERO">Trang Dự Án Banner</option>
                    <option value="SERVICES_HERO">Trang Dịch Vụ Banner</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Trạng Thái</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full p-3 border text-xs font-bold focus:outline-none focus:border-luxury-wood bg-white"
                  >
                    <option value="ACTIVE">ACTIVE (Hiển thị)</option>
                    <option value="INACTIVE">INACTIVE (Ẩn)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 border text-xs uppercase tracking-wider font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors"
                >
                  {editingBanner ? 'Lưu Cập Nhật' : 'Tạo Mới Banner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modern Confirm Delete Modal */}
      <ConfirmModal
        isOpen={!!deletingBannerId}
        title="Xác Nhận Xóa Banner Slider"
        message="Bạn có chắc chắn muốn xóa banner này khỏi hệ thống? Thao tác này không thể hoàn tác."
        confirmText="Xác Nhận Xóa"
        cancelText="Hủy Thao Tác"
        isDanger={true}
        onConfirm={confirmDeleteBanner}
        onCancel={() => setDeletingBannerId(null)}
      />
    </AdminLayout>
  );
}
