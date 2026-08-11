'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Plus, Edit, Trash2, CheckCircle2, XCircle, X } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export default function AdminProjectCategoriesPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    const token = localStorage.getItem('admin_token');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/projects/categories`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setCategories(data.data);
      }
    } catch (err) {
      console.error('Fetch categories error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setName('');
    setSlug('');
    setDescription('');
    setStatus('ACTIVE');
    setShowModal(true);
  };

  const handleOpenEdit = (cat: CategoryItem) => {
    setEditingCategory(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description);
    setStatus(cat.status);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const token = localStorage.getItem('admin_token');
    const endpoint = editingCategory
      ? `${API_BASE_URL}/admin/projects/categories/${editingCategory.id}`
      : `${API_BASE_URL}/admin/projects/categories`;
    const method = editingCategory ? 'PATCH' : 'POST';

    try {
      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: name.trim(), slug: slug.trim() || undefined, description, status }),
      });
      const data = await res.json();
      if (data.success) {
        fetchCategories();
        setShowModal(false);
      }
    } catch (err) {
      alert('Lỗi kết nối server');
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: 'ACTIVE' | 'INACTIVE') => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const token = localStorage.getItem('admin_token');

    try {
      const res = await fetch(`${API_BASE_URL}/admin/projects/categories/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, status: nextStatus } : c)));
      }
    } catch (err) {
      alert('Lỗi đổi trạng thái');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa loại công trình này?')) return;

    const token = localStorage.getItem('admin_token');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/projects/categories/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setCategories((prev) => prev.filter((c) => c.id !== id));
      }
    } catch (err) {
      alert('Lỗi xóa loại công trình');
    }
  };

  return (
    <AdminLayout title="Quản Lý Loại Công Trình" subtitle="Phân loại Biệt thự, Penthouse, Duplex">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 border border-luxury-border shadow-xs">
          <div>
            <h2 className="font-serif text-xl font-semibold text-luxury-dark">Các Loại Công Trình Dự Án</h2>
            <p className="text-xs text-luxury-muted mt-0.5">Phân loại hiển thị bộ lọc công trình trên website public</p>
          </div>

          <button
            onClick={handleOpenCreate}
            className="px-5 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors flex items-center justify-center gap-2 shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>+ Thêm Loại Công Trình</span>
          </button>
        </div>

        <div className="bg-white border border-luxury-border shadow-xs overflow-x-auto">
          {loading ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Đang tải loại công trình...</div>
          ) : categories.length === 0 ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Chưa có loại công trình nào.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-cream-100 border-b border-luxury-border uppercase tracking-wider text-[11px] font-semibold text-luxury-muted">
                <tr>
                  <th className="py-3.5 px-4">Tên Loại Công Trình</th>
                  <th className="py-3.5 px-4">URL Slug</th>
                  <th className="py-3.5 px-4">Mô Tả Chi Tiết</th>
                  <th className="py-3.5 px-4">Trạng Thái</th>
                  <th className="py-3.5 px-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-luxury-border/50">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-cream-50 transition-colors">
                    <td className="py-4 px-4 font-semibold text-luxury-dark font-serif text-sm">{cat.name}</td>
                    <td className="py-4 px-4 font-mono text-luxury-wood">/{cat.slug}</td>
                    <td className="py-4 px-4 text-luxury-muted max-w-xs truncate">{cat.description || '—'}</td>
                    <td className="py-4 px-4">
                      {cat.status === 'ACTIVE' ? (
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
                        onClick={() => handleToggleStatus(cat.id, cat.status)}
                        className={`px-2.5 py-1 text-[10px] uppercase font-semibold border transition-colors ${
                          cat.status === 'ACTIVE'
                            ? 'border-gray-300 text-gray-700 hover:bg-gray-100'
                            : 'border-green-300 text-green-700 hover:bg-green-50'
                        }`}
                      >
                        {cat.status === 'ACTIVE' ? 'Ẩn' : 'Bật'}
                      </button>

                      <button
                        onClick={() => handleOpenEdit(cat)}
                        className="px-2.5 py-1 bg-cream-200 border border-luxury-border text-luxury-dark hover:bg-luxury-wood hover:text-white transition-colors text-[11px] font-semibold"
                      >
                        Sửa
                      </button>

                      <button
                        onClick={() => handleDelete(cat.id)}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                        title="Xóa loại công trình"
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

            <h3 className="font-serif text-2xl font-semibold mb-2">{editingCategory ? 'Sửa Loại Công Trình' : 'Thêm Loại Công Trình Mới'}</h3>
            <p className="text-xs text-luxury-muted mb-6">Cấu hình tên loại công trình</p>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Tên Loại Công Trình *</label>
                <input
                  type="text"
                  required
                  placeholder="Biệt Thự Đơn Lập / Penthouse"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-3 border text-xs font-serif font-semibold focus:outline-none focus:border-luxury-wood"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">URL Slug</label>
                <input
                  type="text"
                  placeholder="biet-thu-don-lap"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full p-3 border text-xs font-mono focus:outline-none focus:border-luxury-wood"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Mô Tả Ngắn</label>
                <textarea
                  rows={3}
                  placeholder="Mô tả tiêu chuẩn thiết kế kiến trúc..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 border text-xs focus:outline-none focus:border-luxury-wood"
                />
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
                  {editingCategory ? 'Lưu Cập Nhật' : 'Tạo Mới Loại Công Trình'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
