'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import {
  ArrowUpRight,
  CheckCircle2,
  PenTool,
  Hammer,
  Factory,
  Sparkles,
  ShieldCheck,
  Ruler,
  Clock,
  ChevronRight,
  Award,
  Compass,
  Calculator,
  PhoneCall,
  Layers,
  FileCheck,
} from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';
import BeforeAfterSlider from '@/components/ui/BeforeAfterSlider';
import OptimizedImage from '@/components/ui/OptimizedImage';

interface ServicePublicItem {
  slug: string;
  name: string;
  description: string;
  image: string;
  packages: string;
  priceEstimate?: string;
  features?: string[];
  specs?: { label: string; value: string }[];
}

const FALLBACK_SERVICES: ServicePublicItem[] = [
  {
    slug: 'thi-cong-tron-goi',
    name: 'Thi Công Trọn Gói Biệt Thự & Villa (Turnkey)',
    description:
      'Quy trình khép kín từ bản vẽ mặt bằng 2D, phối cảnh 3D HD đến sản xuất tại xưởng gỗ riêng 2.500m² và lắp đặt hoàn thiện bàn giao chìa khóa trao tay.',
    image: '',
    packages: '3 Gói Dịch Vụ',
    priceEstimate: 'Từ 3.500.000đ / m²',
    features: [
      'Miễn phí 100% chi phí thiết kế 3D khi ký hợp đồng thi công trọn gói',
      'Cam kết bám sát 99% so với bản vẽ phối cảnh 3D Render',
      'Đội ngũ kỹ sư & thợ chế tác gỗ óc chó trên 12 năm kinh nghiệm',
      'Bảo hành kết cấu 5 năm & bảo trì định kỳ 6 tháng/lần',
    ],
    specs: [
      { label: 'Diện tích nhận thi công', value: 'Từ 120m² - 1.500m²' },
      { label: 'Thời gian bàn giao', value: '45 - 90 Ngày' },
    ],
  },
  {
    slug: 'san-xuat-do-go-oc-cho',
    name: 'Chế Tác Nội Thất Gỗ Óc Chó Tự Nhiên Độc Bản',
    description:
      'Sản xuất nội thất gỗ óc chó nhập khẩu Bắc Mỹ (FAS Grade) tại xưởng chế tác riêng 2.500m² tại Hà Nội với công nghệ sấy chuẩn 8-12% và sơn Inchem 7 lớp cao cấp.',
    image: '',
    packages: 'Chế Tác Theo Yêu Cầu',
    priceEstimate: 'Báo Giá Theo Thiết Kế',
    features: [
      '100% Gỗ Óc Chó tự nhiên nhập khẩu trực tiếp từ Bắc Mỹ',
      'Xử lý tẩm sấy công nghệ cao chống co ngót, cong vênh',
      'Gia công đường nét vân gỗ cuộn sóng độc bản bằng máy CNC 5 trục',
      'Sơn phủ PU Inchem nhập khẩu Mỹ 7 lớp chống xước hoàn hảo',
    ],
    specs: [
      { label: 'Quy mô xưởng chế tác', value: '2.500 m² tại Hà Nội' },
      { label: 'Tiêu chuẩn gỗ', value: 'Bắc Mỹ FAS Premium' },
    ],
  },
  {
    slug: 'thiet-ke-noi-that-cao-cap',
    name: 'Thiết Kế Nội Thất Penthouse & Chung Cư Sang Trọng',
    description:
      'Tối ưu hóa công năng mặt bằng, kiến tạo không gian sống đỉnh cao theo phong cách Modern Classic & Minimal Luxury dành cho gia chủ thượng lưu.',
    image: '',
    packages: '2 Gói Dịch Vụ',
    priceEstimate: 'Từ 250.000đ / m²',
    features: [
      'Khảo sát đo đạc hiện trạng 2D bằng thiết bị tia Laser chuyên dụng',
      'Bộ hồ sơ thiết kế kỹ thuật điện nước, trần thạch cao, ánh sáng tỉ mỉ',
      'Bảng chỉ định mã vật liệu thực tế chi tiết từ các thương hiệu cao cấp',
      'Hỗ trợ giám sát tác giả trực tiếp tại công trình suốt quá trình làm',
    ],
    specs: [
      { label: 'Số lượng bản vẽ 3D', value: 'Không giới hạn chỉnh sửa' },
      { label: 'Hồ sơ thi công', value: 'Đầy đủ 80+ trang kỹ thuật' },
    ],
  },
];

export default function ServicesPage() {
  const [services, setServices] = useState<ServicePublicItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLiveServices();
  }, []);

  const fetchLiveServices = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/public/services`);
      const data = await res.json();
      if (data.success && Array.isArray(data.data) && data.data.length > 0) {
        const mapped = data.data.map((s: any, idx: number) => ({
          slug: s.slug,
          name: s.name,
          description: s.description,
          image: s.image || '',
          packages: s.packages || 'Dịch Vụ Cao Cấp',
          priceEstimate: idx === 0 ? 'Từ 3.500.000đ/m²' : idx === 1 ? 'Theo Yêu Cầu' : 'Từ 250.000đ/m²',
          features:
            FALLBACK_SERVICES[idx % FALLBACK_SERVICES.length]?.features || [
              'Khảo sát hiện trạng & quy hoạch mặt bằng 2D chuẩn xác',
              'Dựng phối cảnh 3D Render HD bám sát thực tế',
              'Bảng chỉ định mã vật liệu cao cấp chi tiết',
              'Cam kết bảo hành 5 năm & giám sát tác giả trực tiếp',
            ],
          specs: FALLBACK_SERVICES[idx % FALLBACK_SERVICES.length]?.specs || [
            { label: 'Tiêu chuẩn', value: 'Minimal Luxury' },
            { label: 'Bảo hành', value: '5 Năm' },
          ],
        }));
        setServices(mapped);
      } else {
        setServices(FALLBACK_SERVICES);
      }
    } catch (_err) {
      setServices(FALLBACK_SERVICES);
    } finally {
      setLoading(false);
    }
  };

  const heroService = services.length > 0 ? services[0] : FALLBACK_SERVICES[0];
  const listServices = services.length > 1 ? services.slice(1) : FALLBACK_SERVICES.slice(1);

  return (
    <div className="min-h-screen bg-[#F9F8F5] font-sans text-luxury-dark selection:bg-luxury-wood selection:text-white">
      <Header />

      <main className="pt-32 pb-24">
        {/* EDITORIAL MASTHEAD BANNER */}
        <section className="max-w-7xl mx-auto px-6 md:px-12 mb-16 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-luxury-wood/10 text-luxury-wood text-[11px] uppercase tracking-widest font-semibold border border-luxury-wood/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Giải Pháp Thiết Kế & Thi Công Độc Bản</span>
          </div>
          <h1 className="font-serif text-4xl md:text-6xl font-semibold leading-tight text-luxury-dark">
            Kiến Tạo Không Gian Sống Thượng Lưu
          </h1>
          <p className="text-luxury-muted text-sm md:text-base max-w-3xl mx-auto font-light leading-relaxed">
            Quy trình khép kín từ bản vẽ mặt bằng 2D/3D đến xưởng sản xuất gỗ óc chó 2.500m² tại Hà Nội và thi công bàn giao chìa khóa trao tay.
          </p>
        </section>

        {/* HERO FEATURED SPOTLIGHT SERVICE (DỊCH VỤ CHỦ ĐẠO TẠI TOP) */}
        {heroService && !loading && (
          <section className="max-w-7xl mx-auto px-6 md:px-12 mb-24">
            <div className="bg-white border border-luxury-border shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 group">
              {/* Widescreen Hero Photo */}
              <div className="lg:col-span-7 relative min-h-[380px] md:min-h-[480px] bg-luxury-dark border-b lg:border-b-0 lg:border-r border-luxury-border">
                <OptimizedImage
                  src={heroService.image}
                  alt={heroService.name}
                  aspectRatio="aspect-[16/10]"
                  width={1400}
                  height={900}
                  priority={true}
                  fallbackTitle={heroService.name}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent lg:hidden pointer-events-none" />

                <span className="absolute top-5 left-5 z-10 px-4 py-1.5 bg-luxury-dark/95 backdrop-blur-md text-white text-[11px] uppercase font-bold tracking-widest border border-luxury-wood/40 flex items-center gap-2 shadow-lg">
                  <Award className="w-4 h-4 text-luxury-wood" /> Dịch Vụ Chủ Đạo • Signature Service
                </span>

                <div className="absolute bottom-5 left-5 right-5 z-10 hidden sm:flex items-center gap-4 bg-luxury-dark/90 backdrop-blur-md p-4 border border-white/10 text-white text-xs">
                  <div className="flex items-center gap-2 pr-4 border-r border-white/20">
                    <Factory className="w-4 h-4 text-luxury-wood" />
                    <span>Xưởng 2.500 m²</span>
                  </div>
                  <div className="flex items-center gap-2 pr-4 border-r border-white/20">
                    <ShieldCheck className="w-4 h-4 text-luxury-wood" />
                    <span>Bảo Hành 5 Năm</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-luxury-wood" />
                    <span>Chìa Khóa Trao Tay</span>
                  </div>
                </div>
              </div>

              {/* Content Side */}
              <div className="lg:col-span-5 p-8 md:p-12 flex flex-col justify-between bg-white relative">
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 bg-luxury-wood/10 text-luxury-wood text-[11px] uppercase font-semibold border border-luxury-wood/20">
                      {heroService.packages}
                    </span>
                    <span className="text-xs font-mono font-bold text-luxury-wood bg-cream-200 px-3 py-1 border border-luxury-border">
                      {heroService.priceEstimate}
                    </span>
                  </div>

                  <h2 className="font-serif text-2xl md:text-4xl font-semibold leading-tight text-luxury-dark">
                    {heroService.name}
                  </h2>

                  <p className="text-xs md:text-sm text-luxury-muted leading-relaxed font-light">
                    {heroService.description}
                  </p>

                  <ul className="space-y-3 pt-4 border-t border-luxury-border/60">
                    {(heroService.features || []).map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs text-luxury-dark">
                        <CheckCircle2 className="w-4 h-4 text-luxury-wood shrink-0 mt-0.5" />
                        <span className="leading-snug">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-8 mt-8 border-t border-luxury-border flex items-center justify-between gap-4">
                  <Link
                    href={`/dich-vu/${heroService.slug}`}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors shadow-md"
                  >
                    <span>Xem Chi Tiết Dịch Vụ</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>

                  <Link
                    href="/lien-he"
                    className="px-5 py-3 border border-luxury-dark text-xs uppercase tracking-wider font-semibold hover:bg-luxury-dark hover:text-white transition-colors"
                  >
                    Nhận Báo Giá
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ALTERNATING Z-SHAPE EDITORIAL SERVICE ROWS */}
        <section className="max-w-7xl mx-auto px-6 md:px-12 mb-28 space-y-20">
          <div className="text-center space-y-2 mb-12">
            <h3 className="font-serif text-3xl font-semibold text-luxury-dark">Danh Mục Dịch Vụ Chi Tiết</h3>
            <p className="text-xs text-luxury-muted uppercase tracking-widest font-mono">Architectural Editorial Collection</p>
          </div>

          {listServices.map((srv, idx) => {
            const isEven = idx % 2 === 0;
            return (
              <div
                key={srv.slug}
                className="bg-white border border-luxury-border shadow-lg p-6 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center group"
              >
                {/* Image Col (Alternating Left/Right) */}
                <div
                  className={`lg:col-span-6 relative border border-luxury-border shadow-md ${
                    isEven ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  <OptimizedImage
                    src={srv.image}
                    alt={srv.name}
                    aspectRatio="aspect-[16/10]"
                    width={1000}
                    height={650}
                    fallbackTitle={srv.name}
                  />
                  <span className="absolute top-4 left-4 z-20 px-3 py-1 bg-luxury-dark/90 text-white text-[10px] uppercase font-bold tracking-widest border border-luxury-wood/30 shadow-sm">
                    {srv.packages}
                  </span>
                </div>

                {/* Content Col */}
                <div className={`lg:col-span-6 space-y-6 ${isEven ? 'lg:order-2' : 'lg:order-1'}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-serif font-bold text-luxury-wood uppercase tracking-widest">
                      Dịch Vụ 0{idx + 2}
                    </span>
                    <span className="text-xs font-mono font-semibold text-luxury-dark bg-cream-100 px-3 py-1 border border-luxury-border">
                      {srv.priceEstimate}
                    </span>
                  </div>

                  <h3 className="font-serif text-2xl md:text-3xl font-semibold leading-tight text-luxury-dark">
                    {srv.name}
                  </h3>

                  <p className="text-xs md:text-sm text-luxury-muted leading-relaxed font-light">
                    {srv.description}
                  </p>

                  <ul className="space-y-2.5 pt-2 border-t border-luxury-border/60">
                    {(srv.features || []).map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2.5 text-xs text-luxury-dark">
                        <CheckCircle2 className="w-4 h-4 text-luxury-wood shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-4 flex items-center gap-4">
                    <Link
                      href={`/dich-vu/${srv.slug}`}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors shadow-sm"
                    >
                      <span>Khám Phá Dịch Vụ</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>

                    <Link
                      href="/lien-he"
                      className="px-5 py-3 border border-luxury-dark text-xs uppercase tracking-wider font-semibold hover:bg-luxury-dark hover:text-white transition-colors"
                    >
                      Báo Giá Bảng Vui Lòng
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* PACKAGES & PRICING MATRIX SECTION */}
        <section className="max-w-7xl mx-auto px-6 md:px-12 mb-28">
          <div className="bg-cream-200/50 border border-luxury-border p-8 md:p-14 shadow-sm space-y-12">
            <div className="text-center space-y-3 max-w-2xl mx-auto">
              <span className="px-3 py-1 bg-luxury-wood/10 text-luxury-wood text-[11px] uppercase tracking-widest font-semibold border border-luxury-wood/20">
                Minh Bạch Ngân Sách
              </span>
              <h3 className="font-serif text-3xl md:text-4xl font-semibold">Bảng Giá Các Gói Dịch Vụ Độc Bản</h3>
              <p className="text-xs md:text-sm text-luxury-muted font-light leading-relaxed">
                Tối ưu chi phí theo từng giai đoạn làm việc. Tặng 100% phí thiết kế khi ký hợp đồng thi công trọn gói.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Package 1 */}
              <div className="bg-white border border-luxury-border p-8 flex flex-col justify-between space-y-6 shadow-sm hover:shadow-xl transition-shadow">
                <div className="space-y-4">
                  <span className="text-[10px] uppercase tracking-widest font-mono text-luxury-wood font-bold">
                    Gói 01 • Thiết Kế 3D
                  </span>
                  <h4 className="font-serif text-2xl font-semibold">Thiết Kế Kiến Trúc 3D</h4>
                  <div className="py-2 border-y border-luxury-border/60">
                    <p className="text-2xl font-serif font-bold text-luxury-dark">250.000đ - 350.000đ</p>
                    <p className="text-[11px] text-luxury-muted font-mono">/ m² tính theo diện tích</p>
                  </div>
                  <ul className="space-y-2.5 text-xs text-luxury-dark pt-2">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-luxury-wood" /> Khảo sát đo đạc mặt bằng 2D
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-luxury-wood" /> Phối cảnh 3D HD sửa đến khi ưng
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-luxury-wood" /> Bộ hồ sơ kỹ thuật điện nước
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-luxury-wood" /> Bảng chỉ định mã vật liệu
                    </li>
                  </ul>
                </div>
                <Link
                  href="/lien-he"
                  className="w-full text-center py-3 border border-luxury-dark text-xs uppercase tracking-widest font-semibold hover:bg-luxury-dark hover:text-white transition-colors"
                >
                  Đăng Ký Gói Thiết Kế
                </Link>
              </div>

              {/* Package 2 (Featured) */}
              <div className="bg-luxury-dark text-white border-2 border-luxury-wood p-8 flex flex-col justify-between space-y-6 shadow-2xl relative transform lg:-translate-y-2">
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 bg-luxury-wood text-white text-[10px] uppercase font-bold tracking-widest shadow-md">
                  Gói Được Yêu Thích Nhất
                </span>
                <div className="space-y-4">
                  <span className="text-[10px] uppercase tracking-widest font-mono text-luxury-wood font-bold">
                    Gói 02 • Turnkey
                  </span>
                  <h4 className="font-serif text-2xl font-semibold text-white">Thi Công Trọn Gói</h4>
                  <div className="py-2 border-y border-white/10">
                    <p className="text-2xl font-serif font-bold text-luxury-wood">Từ 3.500.000đ</p>
                    <p className="text-[11px] text-cream-200/70 font-mono">/ m² hoàn thiện bàn giao</p>
                  </div>
                  <ul className="space-y-2.5 text-xs text-cream-100 pt-2">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-luxury-wood" /> Miễn 100% phí thiết kế 3D
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-luxury-wood" /> Sản xuất trực tiếp xưởng 2.500m²
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-luxury-wood" /> Giám sát tác giả trực tiếp
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-luxury-wood" /> Bảo hành 5 năm & bảo trì trọn đời
                    </li>
                  </ul>
                </div>
                <Link
                  href="/lien-he"
                  className="w-full text-center py-3 bg-luxury-wood text-white text-xs uppercase tracking-widest font-semibold hover:bg-white hover:text-luxury-dark transition-colors shadow-md"
                >
                  Nhận Báo Giá Trọn Gói
                </Link>
              </div>

              {/* Package 3 */}
              <div className="bg-white border border-luxury-border p-8 flex flex-col justify-between space-y-6 shadow-sm hover:shadow-xl transition-shadow">
                <div className="space-y-4">
                  <span className="text-[10px] uppercase tracking-widest font-mono text-luxury-wood font-bold">
                    Gói 03 • Signature Wood
                  </span>
                  <h4 className="font-serif text-2xl font-semibold">Chế Tác Gỗ Óc Chó</h4>
                  <div className="py-2 border-y border-luxury-border/60">
                    <p className="text-2xl font-serif font-bold text-luxury-dark">Theo Bản Vẽ</p>
                    <p className="text-[11px] text-luxury-muted font-mono">Gỗ nhập khẩu Bắc Mỹ FAS</p>
                  </div>
                  <ul className="space-y-2.5 text-xs text-luxury-dark pt-2">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-luxury-wood" /> 100% Gỗ Óc Chó Bắc Mỹ
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-luxury-wood" /> Sấy đạt độ ẩm chuẩn 8-12%
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-luxury-wood" /> Phủ sơn Inchem Mỹ 7 lớp
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-luxury-wood" /> Gia công CNC vân gỗ cuộn
                    </li>
                  </ul>
                </div>
                <Link
                  href="/lien-he"
                  className="w-full text-center py-3 border border-luxury-dark text-xs uppercase tracking-widest font-semibold hover:bg-luxury-dark hover:text-white transition-colors"
                >
                  Đặt Chế Tác Đồ Gỗ
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 5-STEP MASTER WORKFLOW TIMELINE */}
        <section className="max-w-7xl mx-auto px-6 md:px-12 mb-28">
          <div className="space-y-12">
            <div className="text-center space-y-2">
              <span className="text-xs font-mono uppercase tracking-widest text-luxury-wood font-semibold">
                Quy Trình Chuẩn Mực
              </span>
              <h3 className="font-serif text-3xl md:text-4xl font-semibold">5 Bước Thực Hiện Độc Bản</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
              {[
                { step: '01', title: 'Khảo Sát & 2D', desc: 'Đo đạc hiện trạng Laser & lên quy hoạch mặt bằng' },
                { step: '02', title: 'Dựng Phối Cảnh 3D', desc: 'Dựng mô hình 3D Render HD chuẩn mã vật liệu' },
                { step: '03', title: 'Sản Xuất Tại Xưởng', desc: 'Gia công gỗ óc chó tại xưởng riêng 2.500m²' },
                { step: '04', title: 'Thi Công Lắp Đặt', desc: 'Lắp đặt hoàn thiện tại công trình & giám sát tác giả' },
                { step: '05', title: 'Nghiệm Thu & Bảo Hành', desc: 'Bàn giao chìa khóa trao tay & bảo hành 5 năm' },
              ].map((st) => (
                <div key={st.step} className="bg-white border border-luxury-border p-6 shadow-sm space-y-3 relative group hover:border-luxury-wood transition-colors">
                  <span className="font-serif text-3xl font-bold text-luxury-wood/40 group-hover:text-luxury-wood transition-colors block">
                    {st.step}
                  </span>
                  <h4 className="font-serif text-lg font-semibold text-luxury-dark">{st.title}</h4>
                  <p className="text-xs text-luxury-muted font-light leading-relaxed">{st.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* INTERACTIVE 2D VS 3D COMPARISON SLIDER */}
        <section className="max-w-7xl mx-auto px-6 md:px-12 mb-24">
          <div className="bg-luxury-dark p-8 md:p-14 border border-luxury-wood/30 shadow-2xl space-y-6">
            <div className="flex items-center gap-2 text-luxury-wood text-xs uppercase font-semibold tracking-widest">
              <Sparkles className="w-4 h-4" />
              <span>Tiêu Chuẩn Độc Bản Trần Hiển Interior Design</span>
            </div>
            <h2 className="font-serif text-3xl md:text-4xl text-white font-semibold">
              Trực Quan Hóa Tương Tác: Bản Vẽ 2D sang 3D
            </h2>
            <p className="text-xs md:text-sm text-white/70 font-light max-w-2xl leading-relaxed">
              Trải nghiệm độ bám sát 100% giữa bản vẽ kỹ thuật mặt bằng 2D và phối cảnh 3D thực tế trước khi đi vào thi công lắp đặt tại công trình.
            </p>

            <BeforeAfterSlider
              beforeImage="https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?q=80&w=1200&auto=format&fit=crop"
              afterImage="https://images.unsplash.com/photo-1600585154526-990dced4db0d?q=80&w=1200&auto=format&fit=crop"
              beforeLabel="Sơ Đồ Kỹ Thuật 2D"
              afterLabel="Phối Cảnh 3D Render HD"
            />
          </div>
        </section>

        {/* BOTTOM CALL TO ACTION CONSULTATION BANNER */}
        <section className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="bg-luxury-dark text-white p-10 md:p-16 border border-luxury-wood/40 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
            <div className="space-y-3 z-10 max-w-2xl">
              <span className="text-xs font-mono uppercase tracking-widest text-luxury-wood font-semibold">
                Tư Vấn Thiết Kế Ngay
              </span>
              <h3 className="font-serif text-3xl md:text-4xl font-semibold">
                Sẵn Sàng Kiến Tạo Không Gian Sống Độc Bản?
              </h3>
              <p className="text-xs md:text-sm text-cream-200/80 font-light leading-relaxed">
                Đội ngũ Kiến trúc sư Trần Hiển Interior Design sẵn sàng tư vấn giải pháp tối ưu chi phí & công năng cho biệt thự, penthouse của bạn.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 z-10 shrink-0">
              <Link
                href="/lien-he"
                className="px-8 py-4 bg-luxury-wood text-white text-xs uppercase tracking-widest font-bold hover:bg-white hover:text-luxury-dark transition-all shadow-xl flex items-center gap-2 whitespace-nowrap"
              >
                <Calculator className="w-4 h-4" />
                <span>Đặt Lịch Hẹn Tư Vấn</span>
              </Link>
              <a
                href="tel:0988888888"
                className="px-6 py-4 border border-white/30 text-white text-xs uppercase tracking-widest font-semibold hover:border-luxury-wood hover:text-luxury-wood transition-colors flex items-center gap-2 whitespace-nowrap"
              >
                <PhoneCall className="w-4 h-4 text-luxury-wood" />
                <span>0988.888.888</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
