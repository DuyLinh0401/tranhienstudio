'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Plus, Trash2, Tag as TagIcon, X } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

interface TagItem {
  id: string;
  name: string;
  slug: string;
}

export default function AdminProjectTagsPage() {
  const [tags, setTags] = useState<TagItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');

  useEffect(() => {
    fetchTags();
  }, []);

  const fetchTags = async () => {
    const token = localStorage.getItem('admin_token');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/projects/tags`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setTags(data.data);
      }
    } catch (err) {
      console.error('Fetch tags error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setName('');
    setSlug('');
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const token = localStorage.getItem('admin_token');

    try {
      const res = await fetch(`${API_BASE_URL}/admin/projects/tags`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: name.trim(), slug: slug.trim() || undefined }),
      });
      const data = await res.json();
      if (data.success) {
        fetchTags();
        setShowModal(false);
      }
    } catch (err) {
      alert('Lỗi kết nối server');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa tag này?')) return;

    const token = localStorage.getItem('admin_token');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/projects/tags/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setTags((prev) => prev.filter((t) => t.id !== id));
      }
    } catch (err) {
      alert('Lỗi xóa tag');
    }
  };

  return (
    <AdminLayout title="Quản Lý Tag Dự Án" subtitle="Tạo các nhãn thẻ gán cho dự án công trình">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 border border-luxury-border shadow-xs">
          <div>
            <h2 className="font-serif text-xl font-semibold text-luxury-dark">Thẻ Tag Dự Án</h2>
            <p className="text-xs text-luxury-muted mt-0.5">Thẻ từ khóa tìm kiếm cho dự án công trình</p>
          </div>

          <button
            onClick={handleOpenCreate}
            className="px-5 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors flex items-center justify-center gap-2 shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>+ Thêm Tag Mới</span>
          </button>
        </div>

        <div className="bg-white border border-luxury-border p-6 shadow-xs">
          {loading ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Đang tải tag dự án...</div>
          ) : tags.length === 0 ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Chưa có tag dự án nào.</div>
          ) : (
            <div className="flex flex-wrap gap-3">
              {tags.map((t) => (
                <div
                  key={t.id}
                  className="inline-flex items-center gap-2 px-3 py-2 bg-cream-100 border border-luxury-border text-luxury-dark text-xs font-medium group hover:border-luxury-wood transition-colors"
                >
                  <TagIcon className="w-3.5 h-3.5 text-luxury-wood" />
                  <span>{t.name}</span>
                  <span className="font-mono text-[10px] text-luxury-muted">/{t.slug}</span>
                  <button
                    onClick={() => handleDelete(t.id)}
                    className="p-1 text-gray-400 hover:text-red-600 transition-colors ml-1"
                    title="Xóa tag"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal Form */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 md:p-8 border border-luxury-border shadow-2xl max-w-md w-full relative">
            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-luxury-muted hover:text-luxury-dark font-bold">
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-serif text-2xl font-semibold mb-2">Thêm Tag Dự Án Mới</h3>
            <p className="text-xs text-luxury-muted mb-6">Tạo nhãn từ khóa cho dự án</p>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Tên Tag *</label>
                <input
                  type="text"
                  required
                  placeholder="Gỗ Óc Chó / Biệt Thự Phố"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-3 border text-xs font-serif font-semibold focus:outline-none focus:border-luxury-wood"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">URL Slug</label>
                <input
                  type="text"
                  placeholder="go-oc-cho"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full p-3 border text-xs font-mono focus:outline-none focus:border-luxury-wood"
                />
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
                  Tạo Thẻ Tag Mới
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
