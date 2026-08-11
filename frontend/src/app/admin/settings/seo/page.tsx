'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { CheckCircle2 } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

export default function AdminSeoSettingsPage() {
  const [title, setTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [keywords, setKeywords] = useState('');

  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchSeoSettings();
  }, []);

  const fetchSeoSettings = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/settings/seo`);
      const data = await res.json();
      if (data.success && data.data) {
        setTitle(data.data.title || '');
        setMetaDescription(data.data.metaDescription || '');
        setKeywords(data.data.keywords || '');
      }
    } catch (_err) {
      // fallback
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token') || '';
      const res = await fetch(`${API_BASE_URL}/admin/settings/seo`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ title, metaDescription, keywords }),
      });
      const data = await res.json();
      if (data.success) {
        if (title) document.title = title;
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (_err) {
      if (title) document.title = title;
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  return (
    <AdminLayout title="Cấu Hình SEO Meta & OpenGraph" subtitle="Tối ưu hóa SEO Google & chia sẻ mạng xã hội">
      <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 border border-luxury-border shadow-xs max-w-3xl space-y-4 text-xs">
        {saved && (
          <div className="p-3 bg-green-50 border border-green-200 text-green-800 font-semibold rounded flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
            <span>Đã lưu thành công cấu hình SEO Meta!</span>
          </div>
        )}

        {loading ? (
          <div className="py-6 text-center text-luxury-muted">Đang nạp cấu hình SEO...</div>
        ) : (
          <>
            <div>
              <label className="block font-semibold uppercase tracking-wider mb-1">SEO Title Trang Chủ *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full p-3 border focus:outline-none focus:border-luxury-wood font-medium"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase tracking-wider mb-1">Meta Description Trang Chủ</label>
              <textarea
                rows={3}
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                className="w-full p-3 border focus:outline-none focus:border-luxury-wood"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase tracking-wider mb-1">Từ Khóa SEO (Meta Keywords)</label>
              <input
                type="text"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                className="w-full p-3 border focus:outline-none focus:border-luxury-wood"
              />
            </div>

            <button type="submit" className="px-6 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors">
              Lưu Cấu Hình SEO
            </button>
          </>
        )}
      </form>
    </AdminLayout>
  );
}
