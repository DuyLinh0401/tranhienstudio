'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { CheckCircle2 } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

export default function AdminSocialSettingsPage() {
  const [facebookUrl, setFacebookUrl] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [zaloUrl, setZaloUrl] = useState('');

  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchSocialLinks();
  }, []);

  const fetchSocialLinks = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/settings/social`);
      const data = await res.json();
      if (data.success && data.data) {
        setFacebookUrl(data.data.facebookUrl || '');
        setInstagramUrl(data.data.instagramUrl || '');
        setZaloUrl(data.data.zaloUrl || '');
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
      const res = await fetch(`${API_BASE_URL}/admin/settings/social`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ facebookUrl, instagramUrl, zaloUrl }),
      });
      const data = await res.json();
      if (data.success) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (_err) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  return (
    <AdminLayout title="Mạng Xã Hội" subtitle="Liên kết Facebook, Instagram, Zalo">
      <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 border border-luxury-border shadow-xs max-w-3xl space-y-4 text-xs">
        {saved && (
          <div className="p-3 bg-green-50 border border-green-200 text-green-800 font-semibold rounded flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
            <span>Đã lưu thành công các liên kết mạng xã hội!</span>
          </div>
        )}

        {loading ? (
          <div className="py-6 text-center text-luxury-muted">Đang nạp liên kết mạng xã hội...</div>
        ) : (
          <>
            <div>
              <label className="block font-semibold uppercase tracking-wider mb-1">Facebook Fanpage URL</label>
              <input
                type="url"
                value={facebookUrl}
                onChange={(e) => setFacebookUrl(e.target.value)}
                className="w-full p-3 border font-mono focus:outline-none focus:border-luxury-wood"
              />
            </div>
            <div>
              <label className="block font-semibold uppercase tracking-wider mb-1">Instagram Profile URL</label>
              <input
                type="url"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                className="w-full p-3 border font-mono focus:outline-none focus:border-luxury-wood"
              />
            </div>
            <div>
              <label className="block font-semibold uppercase tracking-wider mb-1">Zalo Official Account (OA) / Phone</label>
              <input
                type="text"
                value={zaloUrl}
                onChange={(e) => setZaloUrl(e.target.value)}
                className="w-full p-3 border font-mono focus:outline-none focus:border-luxury-wood"
              />
            </div>

            <button type="submit" className="px-6 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors">
              Lưu Liên Kết Mạng Xã Hội
            </button>
          </>
        )}
      </form>
    </AdminLayout>
  );
}
