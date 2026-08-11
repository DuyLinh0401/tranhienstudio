'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Plus, Edit, Trash2, CheckCircle2, XCircle, X } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

interface VideoItem {
  id: string;
  title: string;
  url: string;
  thumbnail: string;
  platform: 'YouTube' | 'Vimeo';
  status: 'ACTIVE' | 'INACTIVE';
}

export default function AdminVideosPage() {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingVideo, setEditingVideo] = useState<VideoItem | null>(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [platform, setPlatform] = useState<'YouTube' | 'Vimeo'>('YouTube');
  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');

  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    const token = localStorage.getItem('admin_token');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/videos`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setVideos(data.data);
      }
    } catch (err) {
      console.error('Fetch videos error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingVideo(null);
    setTitle('');
    setUrl('https://youtube.com/watch?v=');
    setThumbnail('https://images.unsplash.com/photo-1600585154526-990dced4db0d?q=80&w=800&auto=format&fit=crop');
    setPlatform('YouTube');
    setStatus('ACTIVE');
    setShowModal(true);
  };

  const handleOpenEdit = (v: VideoItem) => {
    setEditingVideo(v);
    setTitle(v.title);
    setUrl(v.url);
    setThumbnail(v.thumbnail);
    setPlatform(v.platform);
    setStatus(v.status);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const token = localStorage.getItem('admin_token');
    const endpoint = editingVideo
      ? `${API_BASE_URL}/admin/videos/${editingVideo.id}`
      : `${API_BASE_URL}/admin/videos`;
    const method = editingVideo ? 'PATCH' : 'POST';

    try {
      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title: title.trim(), url, thumbnail, platform, status }),
      });
      const data = await res.json();
      if (data.success) {
        fetchVideos();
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
      const res = await fetch(`${API_BASE_URL}/admin/videos/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setVideos((prev) => prev.map((v) => (v.id === id ? { ...v, status: nextStatus } : v)));
      }
    } catch (err) {
      alert('Lỗi đổi trạng thái');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa video này?')) return;

    const token = localStorage.getItem('admin_token');
    try {
      const res = await fetch(`${API_BASE_URL}/admin/videos/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setVideos((prev) => prev.filter((v) => v.id !== id));
      }
    } catch (err) {
      alert('Lỗi xóa video');
    }
  };

  return (
    <AdminLayout title="Quản Lý Video Thực Tế" subtitle="Quản lý các video tour công trình biệt thự">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 border border-luxury-border shadow-xs">
          <div>
            <h2 className="font-serif text-xl font-semibold text-luxury-dark">Danh Sách Video Tour Architecture</h2>
            <p className="text-xs text-luxury-muted mt-0.5">Quản lý video nhúng từ YouTube hoặc Vimeo</p>
          </div>

          <button
            onClick={handleOpenCreate}
            className="px-5 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors flex items-center justify-center gap-2 shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>+ Thêm Video Mới</span>
          </button>
        </div>

        <div className="bg-white border border-luxury-border shadow-xs overflow-x-auto">
          {loading ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Đang tải danh sách video...</div>
          ) : videos.length === 0 ? (
            <div className="py-12 text-center text-xs text-luxury-muted">Chưa có video nào.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-cream-100 border-b border-luxury-border uppercase tracking-wider text-[11px] font-semibold text-luxury-muted">
                <tr>
                  <th className="py-3.5 px-4">Thumbnail</th>
                  <th className="py-3.5 px-4">Tiêu Đề Video</th>
                  <th className="py-3.5 px-4">Nền Tảng</th>
                  <th className="py-3.5 px-4">Trạng Thái</th>
                  <th className="py-3.5 px-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-luxury-border/50">
                {videos.map((v) => (
                  <tr key={v.id} className="hover:bg-cream-50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="w-20 h-12 overflow-hidden border border-luxury-border bg-cream-100">
                        <img src={v.thumbnail} alt={v.title} className="w-full h-full object-cover" />
                      </div>
                    </td>
                    <td className="py-4 px-4 font-semibold text-luxury-dark font-serif">{v.title}</td>
                    <td className="py-4 px-4 font-mono text-luxury-wood">{v.platform}</td>
                    <td className="py-4 px-4">
                      {v.status === 'ACTIVE' ? (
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
                        onClick={() => handleToggleStatus(v.id, v.status)}
                        className={`px-2.5 py-1 text-[10px] uppercase font-semibold border transition-colors ${
                          v.status === 'ACTIVE'
                            ? 'border-gray-300 text-gray-700 hover:bg-gray-100'
                            : 'border-green-300 text-green-700 hover:bg-green-50'
                        }`}
                      >
                        {v.status === 'ACTIVE' ? 'Ẩn' : 'Bật'}
                      </button>

                      <button
                        onClick={() => handleOpenEdit(v)}
                        className="px-2.5 py-1 bg-cream-200 border border-luxury-border text-luxury-dark hover:bg-luxury-wood hover:text-white transition-colors text-[11px] font-semibold"
                      >
                        Sửa
                      </button>

                      <button
                        onClick={() => handleDelete(v.id)}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                        title="Xóa video"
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

            <h3 className="font-serif text-2xl font-semibold mb-2">{editingVideo ? 'Sửa Video Tour' : 'Thêm Video Mới'}</h3>
            <p className="text-xs text-luxury-muted mb-6">Cấu hình video tour công trình nhúng YouTube/Vimeo</p>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Tiêu Đề Video Tour</label>
                <input
                  type="text"
                  required
                  placeholder="Tour Thực Tế Biệt Thự Ecopark Grand"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-3 border text-xs font-serif font-semibold focus:outline-none focus:border-luxury-wood"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Đường Dẫn Video (URL)</label>
                <input
                  type="url"
                  required
                  placeholder="https://youtube.com/watch?v=..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full p-3 border text-xs font-mono focus:outline-none focus:border-luxury-wood"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Đường Dẫn Thumbnail (URL)</label>
                <input
                  type="url"
                  required
                  value={thumbnail}
                  onChange={(e) => setThumbnail(e.target.value)}
                  className="w-full p-3 border text-xs font-mono focus:outline-none focus:border-luxury-wood"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-1">Nền Tảng</label>
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value as any)}
                    className="w-full p-3 border text-xs focus:outline-none focus:border-luxury-wood bg-white"
                  >
                    <option value="YouTube">YouTube</option>
                    <option value="Vimeo">Vimeo</option>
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
                  {editingVideo ? 'Lưu Cập Nhật' : 'Tạo Mới Video'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
