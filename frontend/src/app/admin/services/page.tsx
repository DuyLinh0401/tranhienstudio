'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Plus, Trash2, CheckCircle2, XCircle, Search, X } from 'lucide-react';
import RichTextEditor from '@/components/admin/RichTextEditor';
import { API_BASE_URL } from '@/lib/api';
import CloudinaryImageUploader from '@/components/admin/CloudinaryImageUploader';

interface ServiceItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  content?: string;
  image?: string;
  packagesCount: number;
  status: 'ACTIVE' | 'INACTIVE';
}

export default function AdminServicesPage() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [image, setImage] = useState('');
  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    const token = localStorage.getItem('admin_token');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/services`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setServices(data.data);
      }
    } catch (err) {
      console.error('Fetch services error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleNameChange = (val: string) => {
    setName(val);
    if (!editingService) {
      const generated = val
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[đĐ]/g, 'd')
        .replace(/[^a-z0-9 -]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
      setSlug(generated);
    }
  };

  const handleOpenCreate = () => {
    setEditingService(null);
    setName('');
    setSlug('');
    setDescription('');
    setImage('');
    setContent('<h2>1. Tổng Quan Quy Trình Dịch Vụ</h2><p>Atelier Arch mang đến giải pháp tư vấn thiết kế và chế tác nội thất cao cấp trọn gói cho không gian biệt thự & penthouse.</p><h2>2. Điểm Độc Bản & Cam Kết Chất Lượng</h2><ul><li>Chế tác gỗ óc chó nhập khẩu Bắc Mỹ 100% tẩm sấy đạt chuẩn.</li><li>Bản vẽ kỹ thuật 3D & thi công chi tiết từng milimet.</li><li>Giám sát tác giả bởi Kiến Trúc Sư Trưởng.</li></ul>');
    setStatus('ACTIVE');
    setShowModal(true);
  };

  const handleOpenEdit = (srv: ServiceItem) => {
    setEditingService(srv);
    setName(srv.name);
    setSlug(srv.slug);
    setDescription(srv.description || '');
    setContent(srv.content || srv.description || '');
    setImage(srv.image || '');
    setStatus(srv.status);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const token = localStorage.getItem('admin_token');
    const endpoint = editingService
      ? `${API_BASE_URL}/admin/services/${editingService.id}`
      : `${API_BASE_URL}/admin/services`;
    const method = editingService ? 'PATCH' : 'POST';

    try {
      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          slug: slug.trim() || 'dich-vu',
          description,
          content,
          image,
          status,
        }),
      });

      const data = await res.json();
      if (data.success) {
        fetchServices();
        setShowModal(false);
      } else {
        alert(data.message || 'Lỗi khi lưu dịch vụ');
      }
    } catch (err) {
      alert('Lỗi kết nối server');
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: 'ACTIVE' | 'INACTIVE') => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const token = localStorage.getItem('admin_token');

    try {
      const res = await fetch(`${API_BASE_URL}/admin/services/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setServices((prev) => prev.map((s) => (s.id === id ? { ...s, status: nextStatus } : s)));
      }
    } catch (err) {
      alert('Lỗi đổi trạng thái');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa dịch vụ này?')) return;

    const token = localStorage.getItem('admin_token');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/services/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setServices((prev) => prev.filter((s) => s.id !== id));
      }
    } catch (err) {
      alert('Lỗi xóa dịch vụ');
    }
  };

  const filteredServices = services.filter((s) => {
    const matchStatus = statusFilter === 'ALL' || s.status === statusFilter;
    const matchSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <AdminLayout title="Quản Lý Dịch Vụ & Bài Viết Giới Thiệu" subtitle="Soạn thảo bài viết chuyên nghiệp & cấu hình các gói dịch vụ">
      <div className="space-y-6">
        {/* Action Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 border border-luxury-border shadow-xs">
          <div>
            <h2 className="font-serif text-xl font-semibold text-luxury-dark">Danh Sách Dịch Vụ Atelier Arch</h2>
            <p className="text-xs text-luxury-muted mt-0.5">
              Quản lý và soạn thảo bài viết dịch vụ tư vấn quy hoạch, thiết kế & sản xuất nội thất
            </p>
          </div>

          <button
            onClick={handleOpenCreate}
            className="px-5 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors flex items-center justify-center gap-2 shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>+ Thêm Dịch Vụ Mới</span>
          </button>
        </div>

        {/* Search & Status Filter Bar */}
        <div className="bg-white p-4 border border-luxury-border shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 w-full sm:w-auto text-xs font-medium">
            <span className="text-luxury-muted uppercase tracking-wider text-[11px]">Trạng Thái:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-cream-100 border border-luxury-border text-xs focus:outline-none focus:border-luxury-wood"
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="ACTIVE">ACTIVE (Hiển thị)</option>
              <option value="INACTIVE">INACTIVE (Tạm ẩn)</option>
            </select>
          </div>

          <div className="relative w-full sm:w-72">
            <input
              type="text"
              placeholder="Tìm tên dịch vụ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-cream-100 border border-luxury-border text-xs focus:outline-none focus:border-luxury-wood"
            />
            <Search className="w-3.5 h-3.5 text-luxury-muted absolute left-3 top-3" />
          </div>
        </div>

        {/* Table */}
        <div className="bg-white border border-luxury-border shadow-xs overflow-x-auto">
          {loading ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Đang tải danh sách dịch vụ...</div>
          ) : filteredServices.length === 0 ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Chưa có dịch vụ nào.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-cream-100 border-b border-luxury-border uppercase tracking-wider text-[11px] font-semibold text-luxury-muted">
                <tr>
                  <th className="py-3.5 px-4">Ảnh</th>
                  <th className="py-3.5 px-4">Tên Dịch Vụ</th>
                  <th className="py-3.5 px-4">Slug URL</th>
                  <th className="py-3.5 px-4">Mô Tả Ngắn</th>
                  <th className="py-3.5 px-4">Số Gói Giá</th>
                  <th className="py-3.5 px-4">Trạng Thái (Active/Inactive)</th>
                  <th className="py-3.5 px-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-luxury-border/50">
                {filteredServices.map((srv) => (
                  <tr key={srv.id} className="hover:bg-cream-50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="w-14 h-10 border border-luxury-border overflow-hidden bg-cream-200 shrink-0">
                        {srv.image ? (
                          <img src={srv.image} alt={srv.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-luxury-dark text-white flex items-center justify-center text-[9px] font-mono">NO IMG</div>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4 font-semibold text-luxury-dark">{srv.name}</td>
                    <td className="py-4 px-4 font-mono text-luxury-muted">/{srv.slug}</td>
                    <td className="py-4 px-4 text-luxury-muted max-w-xs truncate">{srv.description}</td>
                    <td className="py-4 px-4 font-bold text-luxury-wood">{srv.packagesCount} gói giá</td>
                    <td className="py-4 px-4">
                      {srv.status === 'ACTIVE' ? (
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
                        onClick={() => handleToggleStatus(srv.id, srv.status)}
                        className={`px-2.5 py-1 text-[10px] uppercase font-semibold border transition-colors ${
                          srv.status === 'ACTIVE'
                            ? 'border-gray-300 text-gray-700 hover:bg-gray-100'
                            : 'border-green-300 text-green-700 hover:bg-green-50'
                        }`}
                      >
                        {srv.status === 'ACTIVE' ? 'Ẩn (Inactive)' : 'Bật (Active)'}
                      </button>

                      <button
                        onClick={() => handleOpenEdit(srv)}
                        className="px-2.5 py-1 bg-cream-200 border border-luxury-border text-luxury-dark hover:bg-luxury-wood hover:text-white transition-colors text-[11px] font-semibold"
                      >
                        Sửa Bài Dịch Vụ
                      </button>

                      <button
                        onClick={() => handleDelete(srv.id)}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                        title="Xóa dịch vụ"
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

      {/* Full Professional WYSIWYG Editor Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white p-6 md:p-8 border border-luxury-border shadow-2xl max-w-4xl w-full my-8 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-luxury-muted hover:text-luxury-dark font-bold p-2"
            >
              <X className="w-6 h-6" />
            </button>

            <h3 className="font-serif text-2xl font-semibold mb-1 text-luxury-dark">
              {editingService ? 'Soạn Thảo Bài Viết Dịch Vụ (WYSIWYG)' : 'Thêm Dịch Vụ & Bài Viết Mới'}
            </h3>
            <p className="text-xs text-luxury-muted mb-6">Trình soạn thảo trực quan giúp thiết kế bài viết dịch vụ đẹp & sang trọng trên trang Guest</p>

            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Tên Dịch Vụ *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: Thiết Kế Nội Thất Biệt Thự Xa Xỉ"
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    className="w-full p-3 border text-xs focus:outline-none focus:border-luxury-wood font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Slug URL *</label>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="w-full p-3 border text-xs font-mono bg-cream-50 focus:outline-none focus:border-luxury-wood"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Mô Tả Tóm Tắt (Kèm Trích Đoạn Header)</label>
                <textarea
                  rows={2}
                  placeholder="Mô tả tóm tắt ngắn gọn dịch vụ..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 border text-xs focus:outline-none focus:border-luxury-wood"
                />
              </div>

              {/* Cloudinary Image Uploader & Preview */}
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1 text-luxury-dark">
                  Ảnh Đại Diện Dịch Vụ (Cloudinary CDN)
                </label>
                <div className="space-y-3">
                  <CloudinaryImageUploader
                    onUploadSuccess={(urls) => {
                      if (urls.length > 0) setImage(urls[0]);
                    }}
                    maxFiles={1}
                    label="Tải Ảnh Dịch Vụ Lên Cloudinary CDN"
                  />
                  <div className="flex gap-3 items-center">
                    <input
                      type="text"
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      placeholder="Nhập hoặc dán URL ảnh đại diện dịch vụ (https://...)"
                      className="flex-grow p-3 border text-xs font-mono focus:outline-none focus:border-luxury-wood"
                    />
                    {image && (
                      <div className="w-16 h-12 border border-luxury-border overflow-hidden shrink-0 bg-cream-100 relative">
                        <img src={image} alt="Service Preview" className="w-full h-full object-cover" />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Professional WYSIWYG Editor Component */}
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">
                  Nội Dung Bài Viết Chi Tiết Dịch Vụ (Soạn Thảo Trực Quan Sang Trọng)
                </label>
                <RichTextEditor
                  value={content}
                  onChange={setContent}
                  placeholder="Nhập nội dung bài giới thiệu dịch vụ, quy trình làm việc, cam kết vật liệu..."
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Trạng Thái Hiển Thị</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full p-3 border text-xs font-bold focus:outline-none focus:border-luxury-wood bg-white"
                >
                  <option value="ACTIVE">ACTIVE (Hiển thị công khai)</option>
                  <option value="INACTIVE">INACTIVE (Tạm ẩn)</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t sticky bottom-0 bg-white py-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-3 border text-xs uppercase tracking-wider font-semibold hover:bg-gray-100"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors shadow-md"
                >
                  {editingService ? 'Lưu Bài Viết Dịch Vụ' : 'Tạo Dịch Vụ Mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
