'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { API_BASE_URL } from '@/lib/api';
import CloudinaryImageUploader from '@/components/admin/CloudinaryImageUploader';
import { toast } from '@/components/ui/Toast';
import { Building2, Info, Award, Image as ImageIcon, Sparkles, CheckCircle2 } from 'lucide-react';

export default function AdminCompanySettingsPage() {
  const [activeTab, setActiveTab] = useState<'company' | 'about'>('company');

  // Company General Info
  const [companyName, setCompanyName] = useState('');
  const [legalName, setLegalName] = useState('');
  const [taxCode, setTaxCode] = useState('');
  const [address, setAddress] = useState('');

  // About Us Page Dynamic Content Fields
  const [slogan, setSlogan] = useState('');
  const [description, setDescription] = useState('');
  const [logoUrl, setLogoUrl] = useState('');

  // Stats Fields
  const [yearsExp, setYearsExp] = useState('12+');
  const [projectsCount, setProjectsCount] = useState('250+');
  const [architectsCount, setArchitectsCount] = useState('45+');
  const [workshopArea, setWorkshopArea] = useState('2.500m²');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCompany();
  }, []);

  const fetchCompany = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/settings/company`);
      const data = await res.json();
      if (data.success && data.data) {
        setCompanyName(data.data.companyName || '');
        setLegalName(data.data.legalName || '');
        setTaxCode(data.data.taxCode || '');
        setSlogan(data.data.slogan || 'Tuyên Ngôn Kiến Trúc & Triết Lý Độc Bản');
        setAddress(data.data.address || '');
        setDescription(
          data.data.description ||
            'Atelier Arch không chỉ dừng lại ở các bản vẽ 3D trên giấy, chúng tôi sở hữu quy trình sản xuất khép kín từ khâu lựa chọn từng kiện gỗ óc chó Bắc Mỹ nguyên khối đến thi công hoàn thiện bàn giao chìa khóa.'
        );
        setLogoUrl(data.data.logoUrl || '');

        // Parse stats from workingHours string
        if (data.data.workingHours) {
          const parts = data.data.workingHours.split('|');
          if (parts.length >= 4) {
            setYearsExp(parts[0] || '12+');
            setProjectsCount(parts[1] || '250+');
            setArchitectsCount(parts[2] || '45+');
            setWorkshopArea(parts[3] || '2.500m²');
          }
        }
      }
    } catch (_err) {
      toast.error('Lỗi khi tải thông tin cấu hình');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token') || '';
      const workingHoursStr = `${yearsExp}|${projectsCount}|${architectsCount}|${workshopArea}`;

      const res = await fetch(`${API_BASE_URL}/admin/settings/company`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({
          companyName: companyName.trim(),
          legalName: legalName.trim(),
          taxCode: taxCode.trim(),
          slogan: slogan.trim(),
          address: address.trim(),
          description: description.trim(),
          logoUrl,
          workingHours: workingHoursStr,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Đã lưu thành công cấu hình Doanh nghiệp & Trang Giới thiệu!');
      } else {
        toast.error(data.message || 'Không thể lưu thông tin');
      }
    } catch (_err) {
      toast.error('Lỗi kết nối máy chủ khi lưu cấu hình.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout title="Quản Lý Thông Tin Doanh Nghiệp & Giới Thiệu" subtitle="Cấu hình thông tin thương hiệu, nội dung trang /gioi-thieu và số liệu thành tựu">
      <div className="max-w-4xl space-y-6">
        {/* Navigation Tabs */}
        <div className="flex border-b border-luxury-border bg-white p-1 text-xs font-semibold shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab('company')}
            className={`px-5 py-3 flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'company'
                ? 'border-luxury-dark text-luxury-dark font-bold bg-cream-100'
                : 'border-transparent text-luxury-muted hover:text-luxury-dark'
            }`}
          >
            <Building2 className="w-4 h-4 text-luxury-wood" />
            <span>Thông Tin Pháp Lý & Doanh Nghiệp</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('about')}
            className={`px-5 py-3 flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'about'
                ? 'border-luxury-dark text-luxury-dark font-bold bg-cream-100'
                : 'border-transparent text-luxury-muted hover:text-luxury-dark'
            }`}
          >
            <Info className="w-4 h-4 text-luxury-wood" />
            <span>Nội Dung Trang Giới Thiệu (/gioi-thieu)</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 border border-luxury-border shadow-xs space-y-6 text-xs">
          {loading ? (
            <div className="py-12 text-center text-luxury-muted">Đang nạp cấu hình doanh nghiệp...</div>
          ) : (
            <>
              {/* TAB 1: Company General Info */}
              {activeTab === 'company' && (
                <div className="space-y-4 animate-in fade-in">
                  <div className="border-b border-luxury-border pb-3">
                    <h3 className="font-serif text-lg font-semibold text-luxury-dark flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-luxury-wood" />
                      <span>Thông Tin Đăng Ký Kinh Doanh</span>
                    </h3>
                    <p className="text-[11px] text-luxury-muted">Thông tin chính thức của công ty hiển thị ở chân trang và giấy tờ</p>
                  </div>

                  <div>
                    <label className="block font-semibold uppercase tracking-wider mb-1 text-luxury-dark">
                      Tên Doanh Nghiệp / Studio *
                    </label>
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full p-3 border font-serif text-sm focus:outline-none focus:border-luxury-wood"
                      placeholder="ATELIER ARCH ARCHITECTURE & INTERIOR DESIGN STUDIO"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold uppercase tracking-wider mb-1 text-luxury-dark">
                        Tên Viết Tắt / Thương Hiệu
                      </label>
                      <input
                        type="text"
                        value={legalName}
                        onChange={(e) => setLegalName(e.target.value)}
                        className="w-full p-3 border focus:outline-none focus:border-luxury-wood"
                        placeholder="ATELIER ARCH STUDIO"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold uppercase tracking-wider mb-1 text-luxury-dark">Mã Số Thuế</label>
                      <input
                        type="text"
                        value={taxCode}
                        onChange={(e) => setTaxCode(e.target.value)}
                        className="w-full p-3 border focus:outline-none focus:border-luxury-wood font-mono"
                        placeholder="0109888999"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold uppercase tracking-wider mb-1 text-luxury-dark">Địa Chỉ Đăng Ký Trụ Sở</label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full p-3 border focus:outline-none focus:border-luxury-wood"
                      placeholder="Tầng 18, Tòa nhà Heritage West Lake, Lạc Long Quân, Tây Hồ, Hà Nội"
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: Dynamic About Us Page Content */}
              {activeTab === 'about' && (
                <div className="space-y-5 animate-in fade-in">
                  <div className="border-b border-luxury-border pb-3">
                    <h3 className="font-serif text-lg font-semibold text-luxury-dark flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-luxury-wood" />
                      <span>Quản Lý Nội Dung Trang Giới Thiệu (/gioi-thieu)</span>
                    </h3>
                    <p className="text-[11px] text-luxury-muted">Nội dung tuyên ngôn, bài viết giới thiệu xưởng chế tác và thành tựu</p>
                  </div>

                  <div>
                    <label className="block font-semibold uppercase tracking-wider mb-1 text-luxury-dark">
                      Tuyên Ngôn Kiến Trúc / Tiêu Đề Trang Giới Thiệu
                    </label>
                    <input
                      type="text"
                      value={slogan}
                      onChange={(e) => setSlogan(e.target.value)}
                      className="w-full p-3 border font-serif text-sm focus:outline-none focus:border-luxury-wood"
                      placeholder="Tuyên Ngôn Kiến Trúc & Triết Lý Độc Bản"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold uppercase tracking-wider mb-1 text-luxury-dark">
                      Nội Dung Bài Viết Giới Thiệu Studio & Hệ Sinh Thái Chế Tác
                    </label>
                    <textarea
                      rows={5}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full p-3 border focus:outline-none focus:border-luxury-wood leading-relaxed font-sans"
                      placeholder="Nhập nội dung bài viết chi tiết giới thiệu về xưởng sản xuất, triết lý thiết kế..."
                    />
                  </div>

                  {/* Cloudinary Studio Photo Upload */}
                  <div>
                    <label className="block font-semibold uppercase tracking-wider mb-1 text-luxury-dark">
                      Hình Ảnh Studio / Xưởng Chế Tác (Cloudinary CDN)
                    </label>
                    <div className="space-y-3">
                      <CloudinaryImageUploader
                        onUploadSuccess={(urls) => {
                          if (urls.length > 0) setLogoUrl(urls[0]);
                        }}
                        maxFiles={1}
                        label="Tải Ảnh Studio Lên Cloudinary CDN"
                      />
                      <div className="flex gap-3 items-center">
                        <input
                          type="text"
                          value={logoUrl}
                          onChange={(e) => setLogoUrl(e.target.value)}
                          placeholder="https://res.cloudinary.com/..."
                          className="flex-grow p-3 border font-mono focus:outline-none focus:border-luxury-wood"
                        />
                        {logoUrl && (
                          <div className="w-16 h-12 border border-luxury-border overflow-hidden shrink-0 bg-cream-100">
                            <img src={logoUrl} alt="Studio Preview" className="w-full h-full object-cover" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Company Achievements Stats Grid */}
                  <div className="pt-4 border-t border-luxury-border">
                    <h4 className="font-serif text-base font-semibold mb-3 text-luxury-dark flex items-center gap-2">
                      <Award className="w-4 h-4 text-luxury-wood" />
                      <span>Số Liệu Thành Tựu Doanh Nghiệp (Hiển thị 4 thẻ)</span>
                    </h4>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-[11px] font-semibold text-luxury-muted mb-1">Thẻ 1: Số Năm Kinh Nghiệm</label>
                        <input
                          type="text"
                          value={yearsExp}
                          onChange={(e) => setYearsExp(e.target.value)}
                          className="w-full p-2.5 border font-mono font-bold focus:outline-none focus:border-luxury-wood"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-luxury-muted mb-1">Thẻ 2: Công Trình Hoàn Thành</label>
                        <input
                          type="text"
                          value={projectsCount}
                          onChange={(e) => setProjectsCount(e.target.value)}
                          className="w-full p-2.5 border font-mono font-bold focus:outline-none focus:border-luxury-wood"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-luxury-muted mb-1">Thẻ 3: KTS Trưởng Studio</label>
                        <input
                          type="text"
                          value={architectsCount}
                          onChange={(e) => setArchitectsCount(e.target.value)}
                          className="w-full p-2.5 border font-mono font-bold focus:outline-none focus:border-luxury-wood"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-luxury-muted mb-1">Thẻ 4: Diện Tích Xưởng</label>
                        <input
                          type="text"
                          value={workshopArea}
                          onChange={(e) => setWorkshopArea(e.target.value)}
                          className="w-full p-2.5 border font-mono font-bold focus:outline-none focus:border-luxury-wood"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Submit Action Buttons */}
              <div className="pt-6 border-t border-luxury-border flex items-center justify-end gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-8 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4 text-luxury-wood" />
                  <span>{submitting ? 'Đang lưu...' : 'Lưu Tất Cả Cấu Hình'}</span>
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </AdminLayout>
  );
}
