'use client';

import { useState, useEffect, use } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Sparkles,
  AlertCircle,
  Layers,
  Box,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Award,
  PhoneCall,
  Calculator,
  Factory,
  Clock,
  Ruler,
  Check,
  Send,
  FileCheck,
  HelpCircle,
} from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';
import BeforeAfterSlider from '@/components/ui/BeforeAfterSlider';
import Interactive3DViewer from '@/components/ui/Interactive3DViewer';
import OptimizedImage from '@/components/ui/OptimizedImage';
import { toast } from '@/components/ui/Toast';

interface ServiceDetailData {
  id: string;
  name: string;
  slug: string;
  shortDescription?: string;
  content?: string;
  image?: string;
  packages?: any[];
}

interface OtherServiceItem {
  slug: string;
  name: string;
  description: string;
  image: string;
  priceEstimate?: string;
}

const FALLBACK_OTHER_SERVICES: OtherServiceItem[] = [
  {
    slug: 'thi-cong-tron-goi',
    name: 'Thi Công Trọn Gói Biệt Thự & Villa (Turnkey)',
    description:
      'Quy trình khép kín từ bản vẽ mặt bằng 2D, phối cảnh 3D HD đến xưởng gỗ 2.500m² và lắp đặt bàn giao chìa khóa trao tay.',
    image: '',
    priceEstimate: 'Từ 3.500.000đ / m²',
  },
  {
    slug: 'san-xuat-do-go-oc-cho',
    name: 'Chế Tác Nội Thất Gỗ Óc Chó Tự Nhiên Độc Bản',
    description:
      'Sản xuất nội thất gỗ óc chó nhập khẩu Bắc Mỹ (FAS Grade) với công nghệ sấy chuẩn 8-12% và sơn Inchem 7 lớp.',
    image: '',
    priceEstimate: 'Báo Giá Theo Thiết Kế',
  },
  {
    slug: 'thiet-ke-noi-that-cao-cap',
    name: 'Thiết Kế Nội Thất Penthouse & Chung Cư Sang Trọng',
    description:
      'Tối ưu hóa công năng mặt bằng, kiến tạo không gian sống đỉnh cao theo phong cách Modern Classic & Minimal Luxury.',
    image: '',
    priceEstimate: 'Từ 250.000đ / m²',
  },
];

export default function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params);
  const [service, setService] = useState<ServiceDetailData | null>(null);
  const [otherServices, setOtherServices] = useState<OtherServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState(false);

  // Interactive 3D/2D Simulation Collapsible state
  const [isInteractiveOpen, setIsInteractiveOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'2d3d' | '3dcanvas'>('2d3d');

  // Interactive Budget Estimator state
  const [estArea, setEstArea] = useState<number>(150);
  const [estPackage, setEstPackage] = useState<'design' | 'turnkey'>('turnkey');

  // Sidebar Lead Form State
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadPropertyType, setLeadPropertyType] = useState('Biệt Thự / Villa');
  const [submittingLead, setSubmittingLead] = useState(false);

  useEffect(() => {
    fetchServiceDetail();
  }, [resolvedParams.slug]);

  const fetchServiceDetail = async () => {
    setLoading(true);
    setNotFoundError(false);
    try {
      const rawSlug = resolvedParams.slug;

      const [resDetail, resAll] = await Promise.all([
        fetch(`${API_BASE_URL}/public/services/${encodeURIComponent(rawSlug)}`).then((r) => r.json()),
        fetch(`${API_BASE_URL}/public/services`).then((r) => r.json()).catch(() => null),
      ]);

      if (resDetail.success && resDetail.data) {
        setService({
          id: resDetail.data.id || resDetail.data.slug,
          slug: resDetail.data.slug,
          name: resDetail.data.name,
          shortDescription: resDetail.data.shortDescription || '',
          content: resDetail.data.content || '',
          image: resDetail.data.image || '',
          packages: resDetail.data.packages || [],
        });
      } else {
        setNotFoundError(true);
      }

      if (resAll && resAll.success && Array.isArray(resAll.data)) {
        const filtered = resAll.data
          .filter((item: any) => item.slug !== rawSlug)
          .map((item: any, idx: number) => ({
            slug: item.slug,
            name: item.name,
            description: item.shortDescription || item.description || '',
            image: item.image || '',
            priceEstimate: idx === 0 ? 'Từ 3.500.000đ/m²' : idx === 1 ? 'Theo Thiết Kế' : 'Từ 250.000đ/m²',
          }));

        setOtherServices(filtered.length > 0 ? filtered : FALLBACK_OTHER_SERVICES.filter((s) => s.slug !== rawSlug));
      } else {
        setOtherServices(FALLBACK_OTHER_SERVICES.filter((s) => s.slug !== rawSlug));
      }
    } catch (_err) {
      setNotFoundError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName.trim() || !leadPhone.trim()) {
      toast.warning('Vui lòng điền Họ tên và Số điện thoại!');
      return;
    }

    setSubmittingLead(true);
    try {
      const res = await fetch(`${API_BASE_URL}/public/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: leadName.trim(),
          phone: leadPhone.trim(),
          propertyType: leadPropertyType,
          message: `Đăng ký nhận báo giá tư vấn dịch vụ: ${service?.name || 'Chuyên sâu'} (${estArea}m²)`,
          source: 'Website - Trang Chi Tiết Dịch Vụ',
        }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success('Đã gửi yêu cầu tư vấn thành công! KTS Atelier Arch sẽ liên hệ trong 15 phút.');
        setLeadName('');
        setLeadPhone('');
      } else {
        toast.error(data.message || 'Không thể gửi yêu cầu.');
      }
    } catch (_err) {
      toast.error('Lỗi kết nối máy chủ khi gửi đăng ký.');
    } finally {
      setSubmittingLead(false);
    }
  };

  // Dynamic cost calculation
  const calculatedCost =
    estPackage === 'design'
      ? (estArea * 300000).toLocaleString('vi-VN')
      : (estArea * 3500000).toLocaleString('vi-VN');

  return (
    <div className="min-h-screen bg-[#F9F8F5] font-sans text-luxury-dark selection:bg-luxury-wood selection:text-white">
      <Header />

      <main className="pt-28 pb-24">
        {/* Top Breadcrumb Bar */}
        <div className="max-w-7xl mx-auto px-6 md:px-12 mb-6">
          <Link
            href="/dich-vu"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-luxury-dark hover:text-luxury-wood transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform text-luxury-wood" />
            <span>Quay lại Danh Sách Dịch Vụ</span>
          </Link>
        </div>

        {loading ? (
          <div className="py-32 text-center text-luxury-wood font-serif text-xl animate-pulse">
            Đang nạp dữ liệu kiến trúc & bản vẽ dịch vụ Atelier Arch...
          </div>
        ) : notFoundError || !service ? (
          <section className="max-w-3xl mx-auto px-6 text-center py-20 bg-white border border-luxury-border shadow-sm my-12 space-y-6">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-2xl font-semibold text-luxury-dark">Dịch Vụ Không Tồn Tại</h2>
            <p className="text-xs text-luxury-muted max-w-md mx-auto leading-relaxed">
              Dịch vụ bạn đang tìm kiếm không tồn tại hoặc đã được chuyển sang đường dẫn mới.
            </p>
            <Link
              href="/dich-vu"
              className="inline-block px-8 py-3.5 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors shadow-md"
            >
              Quay Lại Danh Sách Dịch Vụ
            </Link>
          </section>
        ) : (
          <>
            {/* HERO HEADER SECTION WITH EDITORIAL TYPOGRAPHY */}
            <motion.section
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-7xl mx-auto px-6 md:px-12 mb-10"
            >
              <div className="bg-white border border-luxury-border p-8 md:p-12 shadow-xl space-y-6 relative overflow-hidden">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="px-3.5 py-1 bg-luxury-wood/10 text-luxury-wood text-[11px] uppercase tracking-widest font-semibold border border-luxury-wood/20 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Dịch Vụ Tư Vấn & Chế Tác Độc Bản</span>
                  </span>
                  <span className="px-3 py-1 bg-cream-200 text-luxury-dark text-[11px] uppercase tracking-wider font-mono font-semibold border border-luxury-border">
                    Tiêu Chuẩn Chế Tác FAS Premium
                  </span>
                </div>

                <h1 className="font-serif text-3xl md:text-5xl lg:text-6xl font-semibold text-luxury-dark leading-tight">
                  {service.name}
                </h1>

                {service.shortDescription && (
                  <p className="text-luxury-muted text-sm md:text-base max-w-4xl font-light leading-relaxed italic border-l-4 border-luxury-wood pl-5 py-1">
                    {service.shortDescription}
                  </p>
                )}

                {/* Key Metrics Strip */}
                <div className="pt-6 border-t border-luxury-border/60 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-luxury-wood shrink-0" />
                    <div>
                      <span className="font-bold text-luxury-dark block">Bảo Hành 5 Năm</span>
                      <span className="text-[10px] text-luxury-muted">Bảo trì định kỳ 6 tháng</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Factory className="w-5 h-5 text-luxury-wood shrink-0" />
                    <div>
                      <span className="font-bold text-luxury-dark block">Xưởng 2.500m²</span>
                      <span className="text-[10px] text-luxury-muted">Máy CNC 5 trục nhập khẩu</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Award className="w-5 h-5 text-luxury-wood shrink-0" />
                    <div>
                      <span className="font-bold text-luxury-dark block">Chìa Khóa Trao Tay</span>
                      <span className="text-[10px] text-luxury-muted">Bàn giao đúng 100% 3D</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Clock className="w-5 h-5 text-luxury-wood shrink-0" />
                    <div>
                      <span className="font-bold text-luxury-dark block">Bàn Giao Đúng Tiến Độ</span>
                      <span className="text-[10px] text-luxury-muted">Cam kết tiến độ hợp đồng</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.section>

            {/* MAIN 2-COLUMN ASYMMETRIC LAYOUT (8:4 Grid) */}
            <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
              {/* LEFT MAIN COLUMN: Detailed Service Body (8 Cols) */}
              <div className="lg:col-span-8 space-y-10">
                {/* REFINED LUXURY GALLERY FRAME FOR SERVICE COVER PHOTO (NO CROPPING) */}
                {service.image ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.99 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6 }}
                    className="bg-luxury-dark border border-luxury-border shadow-2xl relative overflow-hidden flex items-center justify-center p-3 sm:p-6 mb-8 group min-h-[350px] max-h-[520px]"
                  >
                    {/* Ambient Blurred Background Fill */}
                    <img
                      src={service.image}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-35 scale-125 pointer-events-none"
                    />

                    {/* Main Fully-Visible Photo (Never Cropped) */}
                    <img
                      src={service.image}
                      alt={service.name}
                      className="max-h-[460px] sm:max-h-[480px] w-auto max-w-full object-contain rounded-xs border border-white/20 shadow-2xl relative z-10 group-hover:scale-[1.01] transition-transform duration-700 ease-out"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none z-10" />

                    <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 flex items-center justify-between text-white text-xs z-20 pointer-events-none">
                      <span className="bg-black/80 backdrop-blur-md px-3 py-1 border border-white/20 text-[10px] sm:text-[11px] font-mono tracking-wider">
                        ATELIER ARCH SHOWCASE
                      </span>
                      <span className="hidden sm:inline-block text-[11px] italic font-serif text-cream-100 opacity-90">
                        Không gian sống thượng lưu 2026
                      </span>
                    </div>
                  </motion.div>
                ) : null}
                {/* 1. EXECUTIVE SERVICE HIGHLIGHTS CALLOUT BOX */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="bg-cream-200/80 border-l-4 border-luxury-wood p-6 md:p-8 shadow-sm space-y-3 relative overflow-hidden"
                >
                  <div className="flex items-center gap-2 text-luxury-wood text-xs uppercase font-bold tracking-wider">
                    <Sparkles className="w-4 h-4 text-luxury-wood" />
                    <span>Điểm Nhấn Độc Bản Dịch Vụ</span>
                  </div>
                  <h3 className="font-serif text-xl md:text-2xl font-semibold text-luxury-dark">
                    Giải Pháp Kiến Tạo Không Gian Cá Nhân Hóa Toàn Diện
                  </h3>
                  <p className="text-xs md:text-sm text-luxury-dark/80 leading-relaxed font-light">
                    Mọi giải pháp thiết kế và thi công tại Atelier Arch đều được may đo riêng biệt dựa trên thói quen sinh hoạt và gu thẩm mỹ của từng gia chủ. Cam kết bảo hành 5 năm kết cấu và bàn giao giống 99% bản vẽ 3D Render HD.
                  </p>
                </motion.div>

                {/* 2. RICH EDITORIAL ARTICLE CONTENT BODY */}
                {service.content && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="bg-white p-8 md:p-10 border border-luxury-border shadow-sm space-y-6"
                  >
                    <div className="flex items-center gap-2 text-luxury-wood text-[11px] uppercase font-bold tracking-widest pb-4 border-b border-luxury-border">
                      <FileCheck className="w-4 h-4" />
                      <span>Chi Tiết Quy Trình & Tiêu Chuẩn Kỹ Thuật</span>
                    </div>
                    <div
                      className="article-prose-luxury text-sm leading-relaxed text-luxury-dark space-y-4 font-sans"
                      dangerouslySetInnerHTML={{ __html: service.content }}
                    />
                  </motion.div>
                )}

                {/* 3. INTERACTIVE 2D VS 3D SIMULATION SUITE */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                  className="bg-luxury-dark text-white border border-luxury-wood/40 shadow-2xl overflow-hidden transition-all duration-500"
                >
                  <div className="p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-white/10">
                    <div className="space-y-2 max-w-2xl">
                      <div className="inline-flex items-center gap-2 px-3 py-1 bg-luxury-wood/20 text-luxury-wood text-[10px] uppercase font-mono tracking-widest border border-luxury-wood/30">
                        <Box className="w-3.5 h-3.5" />
                        <span>Interactive Simulation Suite</span>
                      </div>
                      <h3 className="font-serif text-xl md:text-2xl font-semibold text-white">
                        Trải Nghiệm Công Nghệ Mô Phỏng 2D / 3D
                      </h3>
                      <p className="text-xs text-cream-200/70 font-light leading-relaxed">
                        So sánh quy hoạch mặt bằng 2D với bản vẽ phối cảnh 3D Render HD & xoay mô hình vật liệu 360°.
                      </p>
                    </div>

                    <button
                      onClick={() => setIsInteractiveOpen(!isInteractiveOpen)}
                      className="px-6 py-3 bg-luxury-wood text-white text-xs uppercase tracking-widest font-bold hover:bg-white hover:text-luxury-dark transition-all shadow-lg flex items-center gap-2 border border-luxury-wood/40 shrink-0 cursor-pointer"
                    >
                      {isInteractiveOpen ? (
                        <>
                          <span>Thu Gọn Công Cụ</span>
                          <ChevronUp className="w-4 h-4" />
                        </>
                      ) : (
                        <>
                          <span>Mở Rộng Trải Nghiệm 3D</span>
                          <ChevronDown className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>

                  <AnimatePresence>
                    {isInteractiveOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="p-6 md:p-10 space-y-8 bg-black/40"
                      >
                        {/* Tab Switcher */}
                        <div className="flex items-center justify-center gap-3 border-b border-white/10 pb-6">
                          <button
                            onClick={() => setActiveTab('2d3d')}
                            className={`px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition-all flex items-center gap-2 border cursor-pointer ${
                              activeTab === '2d3d'
                                ? 'bg-luxury-wood text-white border-luxury-wood shadow-md'
                                : 'bg-white/5 text-white/70 border-white/10 hover:text-white hover:bg-white/10'
                            }`}
                          >
                            <Layers className="w-4 h-4" />
                            <span>Mặt Bằng 2D vs 3D Render</span>
                          </button>

                          <button
                            onClick={() => setActiveTab('3dcanvas')}
                            className={`px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition-all flex items-center gap-2 border cursor-pointer ${
                              activeTab === '3dcanvas'
                                ? 'bg-luxury-wood text-white border-luxury-wood shadow-md'
                                : 'bg-white/5 text-white/70 border-white/10 hover:text-white hover:bg-white/10'
                            }`}
                          >
                            <Box className="w-4 h-4" />
                            <span>Xoay Mô Hình 3D Canvas 360°</span>
                          </button>
                        </div>

                        {/* Tab Content 1: 2D vs 3D Slider */}
                        {activeTab === '2d3d' && (
                          <div className="space-y-4 max-w-5xl mx-auto">
                            <div className="text-center space-y-1">
                              <p className="text-xs text-luxury-wood font-mono uppercase tracking-widest">
                                Slider So Sánh Tương Tác
                              </p>
                              <h4 className="font-serif text-lg font-semibold text-white">
                                Quy Hoạch Mặt Bằng 2D sang Phối Cảnh 3D Đã Render
                              </h4>
                            </div>
                            <BeforeAfterSlider
                              beforeImage="https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?q=80&w=1200&auto=format&fit=crop"
                              afterImage="https://images.unsplash.com/photo-1600585154526-990dced4db0d?q=80&w=1200&auto=format&fit=crop"
                              beforeLabel="Mặt Bằng 2D Quy Hoạch"
                              afterLabel="Phối Cảnh 3D Đã Render"
                            />
                          </div>
                        )}

                        {/* Tab Content 2: 3D Canvas Viewer */}
                        {activeTab === '3dcanvas' && (
                          <div className="space-y-4 max-w-5xl mx-auto">
                            <Interactive3DViewer
                              title={`Trải Nghiệm 3D Canvas: ${service.name}`}
                              subtitle="Mô phỏng góc nhìn 360 độ vật liệu nội thất chế tác"
                            />
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>

                {/* 4. MASTER 5-STEP WORKFLOW TIMELINE */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.5 }}
                  className="bg-white p-8 md:p-10 border border-luxury-border shadow-sm space-y-8"
                >
                  <div className="border-b border-luxury-border pb-4">
                    <span className="text-xs font-mono uppercase tracking-widest text-luxury-wood font-bold block">
                      Quy Trình Chuẩn Mực Atelier Arch
                    </span>
                    <h3 className="font-serif text-2xl font-semibold text-luxury-dark mt-1">
                      5 Bước Thực Hiện Dịch Vụ Độc Bản
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    {[
                      { step: '01', title: 'Khảo Sát 2D', desc: 'Đo đạc hiện trạng Laser & lên quy hoạch mặt bằng' },
                      { step: '02', title: 'Phối Cảnh 3D', desc: 'Dựng mô hình 3D Render HD chuẩn chỉ định mã vật liệu' },
                      { step: '03', title: 'Chế Tác Xưởng', desc: 'Gia công gỗ óc chó tại xưởng riêng 2.500m²' },
                      { step: '04', title: 'Lắp Đặt Công Trình', desc: 'Thi công hoàn thiện & giám sát tác giả trực tiếp' },
                      { step: '05', title: 'Bàn Giao & Bảo Hành', desc: 'Nghiệm thu chìa khóa trao tay & bảo hành 5 năm' },
                    ].map((st) => (
                      <div
                        key={st.step}
                        className="bg-cream-100 p-5 border border-luxury-border/60 space-y-2 hover:border-luxury-wood transition-colors group"
                      >
                        <span className="font-serif text-2xl font-bold text-luxury-wood/50 group-hover:text-luxury-wood transition-colors block">
                          {st.step}
                        </span>
                        <h4 className="font-serif text-sm font-semibold text-luxury-dark">{st.title}</h4>
                        <p className="text-[11px] text-luxury-muted leading-relaxed font-light">{st.desc}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>

                {/* 5. PRICING PACKAGES MATRIX */}
                {service.packages && service.packages.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.6 }}
                    className="space-y-8"
                  >
                    <div className="border-b border-luxury-border/80 pb-4">
                      <span className="text-xs font-mono uppercase tracking-widest text-luxury-wood font-bold block">
                        Minh Bạch Ngân Sách
                      </span>
                      <h2 className="font-serif text-3xl font-semibold text-luxury-dark mt-1">
                        Các Gói Giá Dịch Vụ Áp Dụng
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {service.packages.map((pkg: any, idx: number) => (
                        <div
                          key={idx}
                          className="bg-white p-8 border border-luxury-border shadow-md space-y-6 flex flex-col justify-between hover:border-luxury-wood transition-colors relative"
                        >
                          <div className="space-y-4">
                            <div>
                              <span className="text-[10px] uppercase font-mono tracking-widest text-luxury-wood font-bold">
                                Gói 0{idx + 1}
                              </span>
                              <h3 className="font-serif text-2xl font-semibold text-luxury-dark">{pkg.name}</h3>
                              <p className="text-xs text-luxury-muted mt-1 font-light">{pkg.desc || pkg.description}</p>
                            </div>

                            <div className="flex items-baseline gap-2 py-3 border-y border-luxury-border/60">
                              <span className="font-serif text-3xl font-bold text-luxury-dark">{pkg.price || '---'}</span>
                            </div>

                            {pkg.features && pkg.features.length > 0 && (
                              <ul className="space-y-3 pt-2">
                                {pkg.features.map((f: string, fIdx: number) => (
                                  <li key={fIdx} className="flex items-center gap-2.5 text-xs text-luxury-dark">
                                    <CheckCircle2 className="w-4 h-4 text-luxury-wood shrink-0" />
                                    <span>{f}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>

                          <Link
                            href="/lien-he"
                            className="block text-center py-3.5 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors shadow-sm"
                          >
                            Đăng Ký Tư Vấn Gói Này
                          </Link>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>

              {/* RIGHT STICKY SIDEBAR: Quick Estimator & Lead Capture (4 Cols) */}
              <div className="lg:col-span-4 space-y-8">
                {/* 1. INTERACTIVE QUICK BUDGET ESTIMATOR */}
                <motion.div
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="bg-white p-6 md:p-8 border border-luxury-border shadow-lg space-y-6 sticky top-28"
                >
                  <div className="border-b border-luxury-border pb-3">
                    <span className="text-[10px] uppercase font-mono tracking-widest text-luxury-wood font-bold block">
                      Dự Toán Ngân Sách Nhanh
                    </span>
                    <h3 className="font-serif text-lg font-semibold text-luxury-dark">
                      Ước Tính Chi Phí {service.name}
                    </h3>
                  </div>

                  <div className="space-y-4 text-xs">
                    <div>
                      <label className="block font-semibold text-luxury-dark mb-1">
                        Diện Tích Công Trình: <span className="font-mono font-bold text-luxury-wood text-sm">{estArea} m²</span>
                      </label>
                      <input
                        type="range"
                        min={50}
                        max={800}
                        step={10}
                        value={estArea}
                        onChange={(e) => setEstArea(Number(e.target.value))}
                        className="w-full accent-luxury-wood cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] text-luxury-muted font-mono mt-1">
                        <span>50m²</span>
                        <span>400m²</span>
                        <span>800m²</span>
                      </div>
                    </div>

                    <div>
                      <label className="block font-semibold text-luxury-dark mb-1">Hạng Mục Lựa Chọn:</label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setEstPackage('design')}
                          className={`p-2.5 text-center border text-[11px] font-semibold transition-all cursor-pointer ${
                            estPackage === 'design'
                              ? 'bg-luxury-dark text-white border-luxury-dark shadow-sm'
                              : 'bg-cream-100 border-luxury-border text-luxury-dark hover:bg-cream-200'
                          }`}
                        >
                          Thiết Kế 3D
                        </button>
                        <button
                          type="button"
                          onClick={() => setEstPackage('turnkey')}
                          className={`p-2.5 text-center border text-[11px] font-semibold transition-all cursor-pointer ${
                            estPackage === 'turnkey'
                              ? 'bg-luxury-dark text-white border-luxury-dark shadow-sm'
                              : 'bg-cream-100 border-luxury-border text-luxury-dark hover:bg-cream-200'
                          }`}
                        >
                          Thi Công Trọn Gói
                        </button>
                      </div>
                    </div>

                    <div className="bg-cream-100 p-4 border border-luxury-border text-center space-y-1">
                      <span className="text-[10px] uppercase font-mono tracking-widest text-luxury-muted block">
                        Chi Phí Ước Tính Tổng Thể
                      </span>
                      <p className="font-serif text-2xl font-bold text-luxury-wood">{calculatedCost} VNĐ</p>
                      <p className="text-[10px] text-luxury-muted italic">(*Chưa bao gồm ưu đãi giảm 100% phí thiết kế khi ký trọn gói)</p>
                    </div>
                  </div>

                  {/* 2. DIRECT VIP CONSULTATION FORM */}
                  <form onSubmit={handleLeadSubmit} className="pt-4 border-t border-luxury-border space-y-4">
                    <h4 className="font-serif text-sm font-semibold text-luxury-dark flex items-center gap-1.5">
                      <PhoneCall className="w-4 h-4 text-luxury-wood" />
                      <span>Đăng Ký Tư Vấn VIP Trực Tiếp</span>
                    </h4>

                    <div className="space-y-3">
                      <input
                        type="text"
                        required
                        placeholder="Họ và tên gia chủ *"
                        value={leadName}
                        onChange={(e) => setLeadName(e.target.value)}
                        className="w-full p-3 bg-cream-50 border border-luxury-border text-xs focus:outline-none focus:border-luxury-wood"
                      />

                      <input
                        type="tel"
                        required
                        placeholder="Số điện thoại / Zalo *"
                        value={leadPhone}
                        onChange={(e) => setLeadPhone(e.target.value)}
                        className="w-full p-3 bg-cream-50 border border-luxury-border text-xs font-mono focus:outline-none focus:border-luxury-wood"
                      />

                      <select
                        value={leadPropertyType}
                        onChange={(e) => setLeadPropertyType(e.target.value)}
                        className="w-full p-3 bg-cream-50 border border-luxury-border text-xs focus:outline-none focus:border-luxury-wood font-medium"
                      >
                        <option value="Biệt Thự / Villa">Loại hình: Biệt Thự / Villa</option>
                        <option value="Penthouse / Duplex">Loại hình: Penthouse / Duplex</option>
                        <option value="Căn Hộ Cao Cấp">Loại hình: Căn Hộ Cao Cấp</option>
                        <option value="Nhà Phố Lô Góc">Loại hình: Nhà Phố Lô Góc</option>
                      </select>

                      <button
                        type="submit"
                        disabled={submittingLead}
                        className="w-full py-3.5 bg-luxury-wood text-white text-xs uppercase tracking-widest font-bold hover:bg-luxury-dark transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{submittingLead ? 'Đang gửi đăng ký...' : 'Nhận Tư Vấn Trong 15 Phút'}</span>
                      </button>
                    </div>
                  </form>
                </motion.div>
              </div>
            </div>

            {/* RELATED OTHER SERVICES SHOWCASE */}
            {otherServices && otherServices.length > 0 && (
              <section className="max-w-7xl mx-auto px-6 md:px-12 mt-24 mb-16">
                <div className="space-y-8">
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-luxury-border pb-6">
                    <div className="space-y-2">
                      <span className="px-3 py-1 bg-luxury-wood/10 text-luxury-wood text-[11px] uppercase tracking-widest font-semibold border border-luxury-wood/20">
                        Hệ Sinh Thái Dịch Vụ
                      </span>
                      <h2 className="font-serif text-3xl font-semibold text-luxury-dark">
                        Khám Phá Các Dịch Vụ Khác Tại Atelier Arch
                      </h2>
                    </div>

                    <Link
                      href="/dich-vu"
                      className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-bold text-luxury-wood hover:text-luxury-dark transition-colors"
                    >
                      <span>Xem Tất Cả Dịch Vụ</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {otherServices.map((srv) => (
                      <div
                        key={srv.slug}
                        className="bg-white border border-luxury-border shadow-md overflow-hidden flex flex-col justify-between group hover:border-luxury-wood transition-all duration-300"
                      >
                        <div>
                          <div className="relative aspect-[16/10] bg-luxury-dark border-b border-luxury-border">
                            <OptimizedImage
                              src={srv.image}
                              alt={srv.name}
                              aspectRatio="aspect-[16/10]"
                              width={800}
                              height={500}
                              fallbackTitle={srv.name}
                            />
                            {srv.priceEstimate && (
                              <span className="absolute bottom-3 right-3 z-20 bg-luxury-dark/95 backdrop-blur-md text-white text-[10px] uppercase font-mono px-3 py-1 border border-luxury-wood/40">
                                {srv.priceEstimate}
                              </span>
                            )}
                          </div>

                          <div className="p-6 space-y-3">
                            <h3 className="font-serif text-xl font-semibold text-luxury-dark group-hover:text-luxury-wood transition-colors line-clamp-2">
                              {srv.name}
                            </h3>
                            <p className="text-xs text-luxury-muted font-light leading-relaxed line-clamp-3">
                              {srv.description}
                            </p>
                          </div>
                        </div>

                        <div className="p-6 pt-0">
                          <Link
                            href={`/dich-vu/${srv.slug}`}
                            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-luxury-dark group-hover:text-luxury-wood transition-colors"
                          >
                            <span>Xem Chi Tiết Dịch Vụ</span>
                            <ArrowUpRight className="w-4 h-4" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* CALL TO ACTION CONSULTATION BANNER */}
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
                    Đội ngũ Kiến trúc sư Atelier Arch sẵn sàng tư vấn giải pháp tối ưu chi phí & công năng cho biệt thự, penthouse của bạn.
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
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
