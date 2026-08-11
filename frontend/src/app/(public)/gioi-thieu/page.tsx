'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import { ShieldCheck, Award, Building2, Users } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';
import OptimizedImage from '@/components/ui/OptimizedImage';

interface StatItem {
  id: string;
  number: string;
  label: string;
}

interface CompanyData {
  companyName: string;
  legalName: string;
  slogan: string;
  description: string;
  logoUrl: string;
  workingHours: string;
}

const DEFAULT_STATS: StatItem[] = [
  { id: '1', number: '12+', label: 'Năm Kinh Nghiệm' },
  { id: '2', number: '250+', label: 'Biệt Thự & Penthouse' },
  { id: '3', number: '45+', label: 'Kiến Trúc Sư Trưởng' },
  { id: '4', number: '2.500m²', label: 'Xưởng Sản Xuất Độc Bản' },
];

export default function AboutPage() {
  const [company, setCompany] = useState<CompanyData>({
    companyName: 'ATELIER ARCH ARCHITECTURE & INTERIOR DESIGN STUDIO',
    legalName: 'ATELIER ARCH STUDIO',
    slogan: 'Tuyên Ngôn Kiến Trúc & Triết Lý Độc Bản',
    description:
      'Atelier Arch không chỉ dừng lại ở các bản vẽ 3D trên giấy, chúng tôi sở hữu quy trình sản xuất khép kín từ khâu lựa chọn từng kiện gỗ óc chó Bắc Mỹ nguyên khối đến thi công hoàn thiện bàn giao chìa khóa.',
    logoUrl: '',
    workingHours: '12+|250+|45+|2.500m²',
  });

  const [stats, setStats] = useState<StatItem[]>(DEFAULT_STATS);

  useEffect(() => {
    fetchCompanyData();
  }, []);

  const fetchCompanyData = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/public/settings/company`);
      const data = await res.json();
      if (data.success && data.data) {
        setCompany(data.data);

        // Parse stats from workingHours string
        if (data.data.workingHours) {
          const parts = data.data.workingHours.split('|');
          if (parts.length >= 4) {
            setStats([
              { id: '1', number: parts[0] || '12+', label: 'Năm Kinh Nghiệm' },
              { id: '2', number: parts[1] || '250+', label: 'Biệt Thự & Penthouse' },
              { id: '3', number: parts[2] || '45+', label: 'Kiến Trúc Sư Trưởng' },
              { id: '4', number: parts[3] || '2.500m²', label: 'Xưởng Sản Xuất Độc Bản' },
            ]);
          }
        }
      }
    } catch (_err) {
      // Use defaults
    }
  };

  const icons = [
    <Building2 className="w-8 h-8 text-luxury-wood mx-auto" key="1" />,
    <Award className="w-8 h-8 text-luxury-wood mx-auto" key="2" />,
    <Users className="w-8 h-8 text-luxury-wood mx-auto" key="3" />,
    <ShieldCheck className="w-8 h-8 text-luxury-wood mx-auto" key="4" />,
  ];

  return (
    <div className="min-h-screen bg-cream-100 font-sans text-luxury-dark">
      <Header />

      <main className="pt-32 pb-24">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 md:px-12 mb-16 text-center space-y-4">
          <span className="inline-block px-3 py-1 bg-luxury-wood/10 text-luxury-wood text-[11px] uppercase tracking-widest font-semibold border border-luxury-wood/20">
            Giới Thiệu {company.legalName || 'Atelier Arch'}
          </span>
          <h1 className="font-serif text-4xl md:text-6xl font-semibold leading-tight">
            {company.slogan || 'Tuyên Ngôn Kiến Trúc & Triết Lý Độc Bản'}
          </h1>
          <p className="text-luxury-muted text-sm md:text-base max-w-3xl mx-auto leading-relaxed">
            Hành trình kiến tạo không gian sống thượng lưu cho các chủ nhân biệt thự đơn lập, dinh thự và penthouse cao cấp trên toàn quốc.
          </p>
        </section>

        {/* Dynamic Company Achievements Feature Grid */}
        <section className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-4 gap-8 mb-20">
          {stats.map((stat, idx) => (
            <div key={stat.id || idx} className="bg-white p-6 border border-luxury-border shadow-xs text-center space-y-3">
              {icons[idx % icons.length]}
              <h3 className="font-serif text-3xl font-bold">{stat.number}</h3>
              <p className="text-xs uppercase tracking-wider font-semibold text-luxury-muted">{stat.label}</p>
            </div>
          ))}
        </section>

        {/* Story Section */}
        <section className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="border border-luxury-border shadow-2xl overflow-hidden">
            <OptimizedImage
              src={company.logoUrl}
              alt={company.companyName || 'Atelier Arch Studio'}
              aspectRatio="aspect-4/3"
              width={1200}
              height={900}
              fallbackTitle={company.companyName}
            />
          </div>

          <div className="space-y-6">
            <h2 className="font-serif text-3xl font-semibold">Hệ Sinh Thái Thiết Kế & Chế Tác Trọn Gói</h2>
            <p className="text-xs md:text-sm text-luxury-muted leading-relaxed whitespace-pre-line">
              {company.description ||
                'Atelier Arch không chỉ dừng lại ở các bản vẽ 3D trên giấy, chúng tôi sở hữu quy trình sản xuất khép kín từ khâu lựa chọn từng kiện gỗ óc chó Bắc Mỹ nguyên khối đến thi công hoàn thiện bàn giao chìa khóa.'}
            </p>

            <div className="pt-4">
              <Link
                href="/lien-he"
                className="px-8 py-4 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors inline-block"
              >
                Liên Hệ Đặt Lịch Tư Vấn
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
