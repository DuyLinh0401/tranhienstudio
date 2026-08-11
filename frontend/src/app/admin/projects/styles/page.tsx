'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Plus, Edit, Trash2, CheckCircle2, XCircle, X } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

interface StyleItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export default function AdminDesignStylesPage() {
  const [styles, setStyles] = useState<StyleItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingStyle, setEditingStyle] = useState<StyleItem | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');

  useEffect(() => {
    fetchStyles();
  }, []);

  const fetchStyles = async () => {
    const token = localStorage.getItem('admin_token');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/projects/styles`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setStyles(data.data);
      }
    } catch (err) {
      console.error('Fetch styles error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingStyle(null);
    setName('');
    setSlug('');
    setDescription('');
    setStatus('ACTIVE');
    setShowModal(true);
  };

  const handleOpenEdit = (sty: StyleItem) => {
    setEditingStyle(sty);
    setName(sty.name);
    setSlug(sty.slug);
    setDescription(sty.description);
    setStatus(sty.status);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const token = localStorage.getItem('admin_token');
    const endpoint = editingStyle
      ? `${API_BASE_URL}/admin/projects/styles/${editingStyle.id}`
      : `${API_BASE_URL}/admin/projects/styles`;
    const method = editingStyle ? 'PATCH' : 'POST';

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
        fetchStyles();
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
      const res = await fetch(`${API_BASE_URL}/admin/projects/styles/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setStyles((prev) => prev.map((s) => (s.id === id ? { ...s, status: nextStatus } : s)));
      }
    } catch (err) {
      alert('Lỗi đổi trạng thái');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa phong cách này?')) return;

    const token = localStorage.getItem('admin_token');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/projects/styles/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setStyles((prev) => prev.filter((s) => s.id !== id));
      }
    } catch (err) {
      alert('Lỗi xóa phong cách');
    }
  };

  return (
    <AdminLayout title="Quản Lý Phong Cách Thiết Kế" subtitle="Modern Classic, Minimal Luxury, Wabi Sabi">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 border border-luxury-border shadow-xs">
          <div>
            <h2 className="font-serif text-xl font-semibold text-luxury-dark">Các Phong Cách Thiết Kế</h2>
            <p className="text-xs text-luxury-muted mt-0.5">Quản lý nhãn phong cách gán cho từng dự án</p>
          </div>

          <button
            onClick={handleOpenCreate}
            className="px-5 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors flex items-center justify-center gap-2 shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>+ Thêm Phong Cách Mới</span>
          </button>
        </div>

        <div className="bg-white border border-luxury-border shadow-xs overflow-x-auto">
          {loading ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Đang tải phong cách thiết kế...</div>
          ) : styles.length === 0 ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Chưa có phong cách thiết kế nào.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-cream-100 border-b border-luxury-border uppercase tracking-wider text-[11px] font-semibold text-luxury-muted">
                <tr>
                  <th className="py-3.5 px-4">Tên Phong Cách</th>
                  <th className="py-3.5 px-4">URL Slug</th>
                  <th className="py-3.5 px-4">Mô Tả Chi Tiết</th>
                  <th className="py-3.5 px-4">Trạng Thái</th>
                  <th className="py-3.5 px-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-luxury-border/50">
                {styles.map((sty) => (
                  <tr key={sty.id} className="hover:bg-cream-50 transition-colors">
                    <td className="py-4 px-4 font-semibold text-luxury-dark font-serif text-sm">{sty.name}</td>
                    <td className="py-4 px-4 font-mono text-luxury-wood">/{sty.slug}</td>
                    <td className="py-4 px-4 text-luxury-muted max-w-xs truncate">{sty.description || '—'}</td>
                    <td className="py-4 px-4">
                      {sty.status === 'ACTIVE' ? (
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
                        onClick={() => handleToggleStatus(sty.id, sty.status)}
                        className={`px-2.5 py-1 text-[10px] uppercase font-semibold border transition-colors ${
                          sty.status === 'ACTIVE'
                            ? 'border-gray-300 text-gray-700 hover:bg-gray-100'
                            : 'border-green-300 text-green-700 hover:bg-green-50'
                        }`}
                      >
                        {sty.status === 'ACTIVE' ? 'Ẩn' : 'Bật'}
                      </button>

                      <button
                        onClick={() => handleOpenEdit(sty)}
                        className="px-2.5 py-1 bg-cream-200 border border-luxury-border text-luxury-dark hover:bg-luxury-wood hover:text-white transition-colors text-[11px] font-semibold"
                      >
                        Sửa
                      </button>

                      <button
                        onClick={() => handleDelete(sty.id)}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                        title="Xóa phong cách"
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

            <h3 className="font-serif text-2xl font-semibold mb-2">{editingStyle ? 'Sửa Phong Cách' : 'Thêm Phong Cách Mới'}</h3>
            <p className="text-xs text-luxury-muted mb-6">Cấu hình tên phong cách thiết kế</p>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Tên Phong Cách *</label>
                <input
                  type="text"
                  required
                  placeholder="Modern Classic / Minimal Luxury"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-3 border text-xs font-serif font-semibold focus:outline-none focus:border-luxury-wood"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">URL Slug</label>
                <input
                  type="text"
                  placeholder="modern-classic"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full p-3 border text-xs font-mono focus:outline-none focus:border-luxury-wood"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Mô Tả Ngắn</label>
                <textarea
                  rows={3}
                  placeholder="Mô tả phong cách thiết kế..."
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
                  {editingStyle ? 'Lưu Cập Nhật' : 'Tạo Mới Phong Cách'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
