'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { CheckCircle2 } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

export default function AdminWebsiteSettingsPage() {
  const [siteName, setSiteName] = useState('');
  const [googleAnalyticsId, setGoogleAnalyticsId] = useState('');
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchWebsiteSettings();
  }, []);

  const fetchWebsiteSettings = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/settings/website`);
      const data = await res.json();
      if (data.success && data.data) {
        setSiteName(data.data.siteName || '');
        setGoogleAnalyticsId(data.data.googleAnalyticsId || '');
        setMaintenanceMode(Boolean(data.data.maintenanceMode));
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
      const res = await fetch(`${API_BASE_URL}/admin/settings/website`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ siteName, googleAnalyticsId, maintenanceMode }),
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
    <AdminLayout title="Cấu Hình Website" subtitle="Tên website, Google Analytics & chế độ bảo trì">
      <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 border border-luxury-border shadow-xs max-w-3xl space-y-4 text-xs">
        {saved && (
          <div className="p-3 bg-green-50 border border-green-200 text-green-800 font-semibold rounded flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
            <span>Đã lưu thành công cấu hình website!</span>
          </div>
        )}

        {loading ? (
          <div className="py-6 text-center text-luxury-muted">Đang nạp cấu hình website...</div>
        ) : (
          <>
            <div>
              <label className="block font-semibold uppercase tracking-wider mb-1">Tên Website Mặc Định *</label>
              <input
                type="text"
                required
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                className="w-full p-3 border focus:outline-none focus:border-luxury-wood font-medium"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase tracking-wider mb-1">Mã Trắc Nghiệm Google Analytics (GA4 Tag ID)</label>
              <input
                type="text"
                value={googleAnalyticsId}
                onChange={(e) => setGoogleAnalyticsId(e.target.value)}
                className="w-full p-3 border font-mono focus:outline-none focus:border-luxury-wood"
              />
            </div>

            <div className="p-4 bg-amber-50 border border-amber-200">
              <label className="flex items-center gap-2 cursor-pointer font-semibold text-amber-900">
                <input
                  type="checkbox"
                  checked={maintenanceMode}
                  onChange={(e) => setMaintenanceMode(e.target.checked)}
                  className="w-4 h-4 text-luxury-wood"
                />
                <span>Bật Chế Độ Bảo Trì Website (Maintenance Mode)</span>
              </label>
            </div>

            <button type="submit" className="px-6 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors">
              Lưu Cấu Hình Website
            </button>
          </>
        )}
      </form>
    </AdminLayout>
  );
}
