'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Plus, Trash2, Tag as TagIcon, X } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

interface PostTagItem {
  id: string;
  name: string;
  slug: string;
}

export default function AdminPostTagsPage() {
  const [tags, setTags] = useState<PostTagItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');

  useEffect(() => {
    fetchTags();
  }, []);

  const fetchTags = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL}/admin/posts/tags`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setTags(data.data);
      }
    } catch (_err) {
      setTags([]);
    } finally {
      setLoading(false);
    }
  };

  const handleNameChange = (val: string) => {
    setName(val);
    const generatedSlug = val
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'd')
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
    setSlug(generatedSlug);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const token = localStorage.getItem('admin_token') || localStorage.getItem('token') || '';
    try {
      const res = await fetch(`${API_BASE_URL}/admin/posts/tags`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          slug: slug.trim() || 'tag-moi',
        }),
      });

      const data = await res.json();
      if (data.success) {
        fetchTags();
        setName('');
        setSlug('');
        setShowModal(false);
      }
    } catch (_err) {
      alert('Lỗi tạo Tag bài viết');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc muốn xóa thẻ Tag này?')) return;
    const token = localStorage.getItem('admin_token') || localStorage.getItem('token') || '';
    try {
      await fetch(`${API_BASE_URL}/admin/posts/tags/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchTags();
    } catch (_err) {
      fetchTags();
    }
  };

  return (
    <AdminLayout title="Quản Lý Tag Bài Viết" subtitle="Thẻ bài viết tạp chí kiến trúc và từ khóa SEO">
      <div className="space-y-6">
        <div className="bg-white p-6 border border-luxury-border shadow-xs flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <h2 className="font-serif text-xl font-semibold text-luxury-dark">Danh Sách Tag Tạp Chí</h2>
            <p className="text-xs text-luxury-muted mt-0.5">Tạo các thẻ hashtag từ khóa giúp liên kết và gán vào bài viết</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="px-5 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors flex items-center justify-center gap-2 shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>+ Thêm Tag Bài Viết Mới</span>
          </button>
        </div>

        <div className="bg-white p-6 border border-luxury-border shadow-xs">
          {loading ? (
            <div className="py-8 text-center text-xs text-luxury-muted">Đang nạp danh sách Tag...</div>
          ) : tags.length === 0 ? (
            <div className="py-8 text-center text-xs text-luxury-muted">Chưa có Tag nào.</div>
          ) : (
            <div className="flex flex-wrap gap-3">
              {tags.map((tag) => (
                <div
                  key={tag.id}
                  className="px-3.5 py-2 bg-cream-100 border border-luxury-border rounded flex items-center gap-2.5 text-xs font-semibold text-luxury-dark hover:border-luxury-wood group transition-colors"
                >
                  <TagIcon className="w-3.5 h-3.5 text-luxury-wood" />
                  <span>#{tag.name}</span>
                  <span className="text-[10px] font-mono text-luxury-muted">({tag.slug})</span>
                  <button
                    onClick={() => handleDelete(tag.id)}
                    className="p-1 text-gray-400 hover:text-red-600 transition-colors ml-1"
                    title="Xóa Tag"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal Form Create Tag */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white p-6 md:p-8 border border-luxury-border shadow-2xl max-w-md w-full relative">
            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-luxury-muted hover:text-luxury-dark font-bold">
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-serif text-2xl font-semibold mb-2">Tạo Thẻ Tag Mới</h3>
            <p className="text-xs text-luxury-muted mb-6">Thêm thẻ tag từ khóa bài viết</p>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Tên Thẻ Tag *</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: MinimalLuxury"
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
