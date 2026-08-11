'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Plus, Trash2, CheckCircle2, XCircle, Search, X } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

interface PostCategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export default function AdminPostCategoriesPage() {
  const [categories, setCategories] = useState<PostCategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<PostCategoryItem | null>(null);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL}/admin/posts/categories`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setCategories(data.data);
      }
    } catch (_err) {
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  const handleNameChange = (val: string) => {
    setName(val);
    if (!editingCategory) {
      const generatedSlug = val
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[đĐ]/g, 'd')
        .replace(/[^a-z0-9 -]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
      setSlug(generatedSlug);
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

  const handleOpenEdit = (cat: PostCategoryItem) => {
    setEditingCategory(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description || '');
    setStatus(cat.status);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const token = localStorage.getItem('admin_token') || localStorage.getItem('token') || '';
    const endpoint = editingCategory
      ? `${API_BASE_URL}/admin/posts/categories/${editingCategory.id}`
      : `${API_BASE_URL}/admin/posts/categories`;
    const method = editingCategory ? 'PATCH' : 'POST';

    try {
      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          slug: slug.trim() || 'danh-muc-moi',
          description,
          status,
        }),
      });

      const data = await res.json();
      if (data.success) {
        fetchCategories();
        setShowModal(false);
      }
    } catch (_err) {
      alert('Lỗi lưu danh mục bài viết');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc muốn xóa danh mục này?')) return;
    const token = localStorage.getItem('admin_token') || localStorage.getItem('token') || '';
    try {
      await fetch(`${API_BASE_URL}/admin/posts/categories/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchCategories();
    } catch (_err) {
      fetchCategories();
    }
  };

  return (
    <AdminLayout title="Quản Lý Danh Mục Bài Viết" subtitle="Xu hướng kiến trúc, Tư vấn quy hoạch, Vật liệu cao cấp">
      <div className="space-y-6">
        <div className="bg-white p-6 border border-luxury-border shadow-xs flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <h2 className="font-serif text-xl font-semibold text-luxury-dark">Danh Mục Tạp Chí Kiến Trúc</h2>
            <p className="text-xs text-luxury-muted mt-0.5">Quản lý phân loại các chuyên mục bài viết tạp chí</p>
          </div>
          <button
            onClick={handleOpenCreate}
            className="px-5 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors flex items-center justify-center gap-2 shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>+ Thêm Danh Mục Mới</span>
          </button>
        </div>

        <div className="bg-white border border-luxury-border shadow-xs overflow-x-auto">
          {loading ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Đang tải danh mục bài viết...</div>
          ) : categories.length === 0 ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Chưa có danh mục nào.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-cream-100 border-b border-luxury-border uppercase tracking-wider text-[11px] font-semibold text-luxury-muted">
                <tr>
                  <th className="py-3.5 px-4">Tên Chuyên Mục</th>
                  <th className="py-3.5 px-4">Slug URL</th>
                  <th className="py-3.5 px-4">Mô Tả</th>
                  <th className="py-3.5 px-4">Trạng Thái</th>
                  <th className="py-3.5 px-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-luxury-border/50">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-cream-50 transition-colors">
                    <td className="py-4 px-4 font-semibold text-luxury-dark">{cat.name}</td>
                    <td className="py-4 px-4 font-mono text-luxury-muted">/{cat.slug}</td>
                    <td className="py-4 px-4 text-luxury-muted">{cat.description || 'Chưa có mô tả'}</td>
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
                        onClick={() => handleOpenEdit(cat)}
                        className="px-3 py-1 bg-cream-200 border border-luxury-border text-luxury-dark hover:bg-luxury-wood hover:text-white transition-colors text-[11px] font-semibold"
                      >
                        Sửa
                      </button>
                      <button
                        onClick={() => handleDelete(cat.id)}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                        title="Xóa danh mục"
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

      {/* Category Modal Form */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 md:p-8 border border-luxury-border shadow-2xl max-w-lg w-full relative">
            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-luxury-muted hover:text-luxury-dark font-bold">
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-serif text-2xl font-semibold mb-2">
              {editingCategory ? 'Chỉnh Sửa Danh Mục Bài Viết' : 'Thêm Danh Mục Bài Viết Mới'}
            </h3>
            <p className="text-xs text-luxury-muted mb-6">Cập nhật thông tin chuyên mục</p>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Tên Chuyên Mục *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Xu Hướng Thiết Kế 2026"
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

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Mô Tả Chuyên Mục</label>
                <textarea
                  rows={3}
                  placeholder="Mô tả tóm tắt nội dung chuyên mục..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 border text-xs focus:outline-none focus:border-luxury-wood"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Trạng Thái Hiển Thị</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full p-3 border text-xs font-bold focus:outline-none focus:border-luxury-wood bg-white"
                >
                  <option value="ACTIVE">ACTIVE (Hiển thị)</option>
                  <option value="INACTIVE">INACTIVE (Tạm ẩn)</option>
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
                  className="px-5 py-2.5 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors shadow-md"
                >
                  {editingCategory ? 'Lưu Cập Nhật' : 'Tạo Mới Danh Mục'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
