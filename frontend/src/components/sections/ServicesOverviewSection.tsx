'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PenTool, Hammer, Factory, CheckCircle2, ArrowRight, ArrowUpRight, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { API_BASE_URL } from '@/lib/api';
import ScrollReveal from '@/components/ui/ScrollReveal';

interface ServiceOverviewItem {
  slug: string;
  name: string;
  description: string;
  badge?: string;
}

interface PackageOverviewItem {
  id?: string;
  name: string;
  price: string;
  unit: string;
  desc: string;
  features: string[];
  isPopular?: boolean;
}

const DEFAULT_SERVICES: ServiceOverviewItem[] = [
  {
    slug: 'thiet-ke-noi-that-cao-cap',
    name: 'Thiết Kế Nội Thất Cao Cấp',
    description: 'Quy hoạch mặt bằng không gian, phối cảnh 3D phong cách kiến trúc thượng lưu, lựa chọn nguyên vật liệu độc bản.',
    badge: 'Tư vấn 1:1',
  },
  {
    slug: 'thi-cong-tron-goi',
    name: 'Thi Công Trọn Gói (Turnkey)',
    description: 'Hiện thực hóa 100% bản vẽ thiết kế với tiến độ chuẩn xác, giám sát tác giả khắt khe và bảo hành dài hạn.',
    badge: 'Được lựa chọn nhiều nhất',
  },
  {
    slug: 'san-xuat-do-go-oc-cho',
    name: 'Sản Xuất Nội Thất Độc Bản',
    description: 'Sở hữu nhà xưởng gỗ nội thất công nghệ cao, gia công tinh xảo từng chi tiết gỗ tự nhiên và gỗ công nghiệp cao cấp.',
    badge: 'Xưởng sản xuất riêng',
  },
];

const DEFAULT_PACKAGES: PackageOverviewItem[] = [
  {
    id: 'pkg-1',
    name: 'Gói Thiết Kế Villa / Biệt Thự',
    price: '350.000đ',
    unit: '/ m²',
    desc: 'Dành cho biệt thự đơn lập, song lập, penthouse diện tích lớn.',
    features: ['Hồ sơ thiết kế 3D full phòng', 'Bản vẽ kỹ thuật điện nước, trần sàn', 'Bảng chỉ định vật liệu cao cấp', 'Giám sát tác giả 3 lần trực tiếp'],
    isPopular: true,
  },
  {
    id: 'pkg-2',
    name: 'Gói Thiết Kế Căn Hộ / Nhà Phố',
    price: '280.000đ',
    unit: '/ m²',
    desc: 'Dành cho căn hộ chung cư, nhà phố hiện đại, duplex.',
    features: ['Khảo sát hiện trạng chi tiết', 'Phối cảnh 3D nội thất', 'Bản vẽ thi công nội thất', 'Báo giá thi công trọn gói bám sát ngân sách'],
    isPopular: false,
  },
  {
    id: 'pkg-3',
    name: 'Gói Chế Tác Gỗ Óc Chó Độc Bản',
    price: 'Báo Giá',
    unit: 'Theo thiết kế',
    desc: 'Sản xuất trực tiếp tại xưởng gỗ 2.500m² Bắc Mỹ nhập khẩu.',
    features: ['Gỗ óc chó nhập khẩu Bắc Mỹ 100%', 'Sấy đạt độ ẩm chuẩn 8-12%', 'Sơn Inchem 7 lớp chống xước', 'Bảo hành kết cấu 5 năm vĩnh viễn'],
    isPopular: false,
  },
];

export default function ServicesOverviewSection() {
  const [services, setServices] = useState<ServiceOverviewItem[]>(DEFAULT_SERVICES);
  const [packages, setPackages] = useState<PackageOverviewItem[]>(DEFAULT_PACKAGES);

  useEffect(() => {
    fetchLiveServicesAndPackages();
  }, []);

  const fetchLiveServicesAndPackages = async () => {
    try {
      const [resSrv, resPkg] = await Promise.all([
        fetch(`${API_BASE_URL}/public/services`),
        fetch(`${API_BASE_URL}/public/services/packages`),
      ]);

      const [dataSrv, dataPkg] = await Promise.all([resSrv.json(), resPkg.json()]);

      if (dataSrv.success && dataSrv.data && dataSrv.data.length > 0) {
        setServices(
          dataSrv.data.slice(0, 3).map((s: any, idx: number) => ({
            slug: s.slug,
            name: s.name,
            description: s.description,
            badge: idx === 0 ? 'Tư vấn 1:1' : idx === 1 ? 'Được lựa chọn nhiều nhất' : 'Xưởng sản xuất riêng',
          }))
        );
      }

      if (dataPkg.success && dataPkg.data && dataPkg.data.length > 0) {
        setPackages(dataPkg.data);
      }
    } catch (_err) {
      // Keep default fallbacks
    }
  };

  return (
    <section id="dich-vu" className="py-28 bg-cream-100 border-t border-luxury-border/60 font-sans">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Section Header */}
        <ScrollReveal direction="up" delay={0.1}>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div>
              <span className="text-xs uppercase tracking-[0.25em] text-luxury-wood font-semibold">
                Services & Excellence
              </span>
              <h2 className="font-serif text-4xl md:text-6xl text-luxury-dark font-normal mt-2">
                Giải Pháp Không Gian Toàn Diện
              </h2>
              <p className="text-sm md:text-base text-luxury-muted mt-3 font-light max-w-xl">
                Kết hợp hoàn hảo giữa nghệ thuật kiến trúc đương đại và công nghệ sản xuất thi công tiêu chuẩn quốc tế.
              </p>
            </div>

            <Link
              href="/dich-vu"
              className="px-6 py-3 bg-luxury-wood text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-dark transition-colors inline-flex items-center gap-2 shrink-0 self-start md:self-auto shadow-md"
            >
              <span>Xem Tất Cả Dịch Vụ</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </ScrollReveal>

        {/* Services Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24">
          {services.map((srv, idx) => {
            const IconComp = idx === 0 ? PenTool : idx === 1 ? Hammer : Factory;
            return (
              <motion.div
                key={srv.slug}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.2 }}
                className="bg-white p-8 border border-luxury-border flex flex-col justify-between hover:border-luxury-wood transition-colors group shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 border border-luxury-wood/40 flex items-center justify-center text-luxury-wood group-hover:bg-luxury-wood group-hover:text-white transition-all duration-300">
                      <IconComp className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] uppercase tracking-widest bg-cream-100 text-luxury-dark font-medium px-3 py-1 border border-luxury-border">
                      {srv.badge || 'Tư vấn 1:1'}
                    </span>
                  </div>

                  <h3 className="font-serif text-2xl text-luxury-dark font-semibold mb-3 group-hover:text-luxury-wood transition-colors">
                    {srv.name}
                  </h3>
                  <p className="text-xs text-luxury-muted leading-relaxed font-light mb-6">{srv.description}</p>

                  <ul className="space-y-2.5 pt-4 border-t border-luxury-border/40">
                    <li className="flex items-center gap-2 text-xs text-luxury-dark">
                      <CheckCircle2 className="w-4 h-4 text-luxury-wood shrink-0" />
                      <span>Bản vẽ 2D/3D sắc nét</span>
                    </li>
                    <li className="flex items-center gap-2 text-xs text-luxury-dark">
                      <CheckCircle2 className="w-4 h-4 text-luxury-wood shrink-0" />
                      <span>Hồ sơ kỹ thuật thi công</span>
                    </li>
                    <li className="flex items-center gap-2 text-xs text-luxury-dark">
                      <CheckCircle2 className="w-4 h-4 text-luxury-wood shrink-0" />
                      <span>Tư vấn phong thủy chuẩn mực</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-8 flex justify-between items-center border-t border-luxury-border/40 mt-6">
                  <Link
                    href={`/dich-vu/${srv.slug}`}
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-luxury-dark group-hover:text-luxury-wood transition-colors"
                  >
                    <span>Xem Chi Tiết Dịch Vụ</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Top 3 Popular Pricing Packages Header */}
        <div id="bang-gia" className="pt-12 border-t border-luxury-border/60">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <span className="text-xs uppercase tracking-[0.25em] text-luxury-wood font-semibold flex items-center justify-center gap-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Top 3 Gói Giá Phổ Biến</span>
            </span>
            <h3 className="font-serif text-3xl md:text-5xl text-luxury-dark font-normal">
              Bảng Giá Thiết Kế Tham Khảo
            </h3>
            <p className="text-xs text-luxury-muted font-light">
              Hiển thị 3 gói giá được yêu thích nhất. Nhấn vào nút bên dưới để xem toàn bộ danh sách gói giá chi tiết.
            </p>
          </div>

          {/* Render ONLY top 3 packages on Homepage */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto mb-12">
            {packages.slice(0, 3).map((pkg, idx) => (
              <div
                key={pkg.id || `${pkg.name}-${idx}`}
                className={`p-8 border relative shadow-md flex flex-col justify-between transition-all duration-300 ${
                  pkg.isPopular || idx === 0
                    ? 'bg-luxury-dark text-white border-luxury-wood shadow-xl scale-102'
                    : 'bg-white text-luxury-dark border-luxury-border'
                }`}
              >
                <div>
                  {(pkg.isPopular || idx === 0) && (
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 bg-luxury-wood text-white text-[10px] uppercase font-bold tracking-widest border border-white/20 shadow-md">
                      Gói Phổ Biến Nhất
                    </span>
                  )}
                  <h4 className="font-serif text-2xl font-semibold mb-2">{pkg.name}</h4>
                  <p className={`text-xs mb-6 font-light ${pkg.isPopular || idx === 0 ? 'text-white/70' : 'text-luxury-muted'}`}>
                    {pkg.desc}
                  </p>
                  <div className={`flex items-baseline gap-2 mb-6 pb-6 border-b ${pkg.isPopular || idx === 0 ? 'border-white/20' : 'border-luxury-border'}`}>
                    <span className="font-serif text-4xl font-bold">{pkg.price}</span>
                    <span className={`text-xs ${pkg.isPopular || idx === 0 ? 'text-white/70' : 'text-luxury-muted'}`}>
                      {pkg.unit}
                    </span>
                  </div>
                  <ul className="space-y-3 mb-8">
                    {pkg.features.map((feat, fIdx) => (
                      <li key={`${feat}-${fIdx}`} className="flex items-center gap-2.5 text-xs">
                        <CheckCircle2 className="w-4 h-4 text-luxury-wood shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/#tu-van"
                  className={`block text-center py-3.5 text-xs uppercase tracking-widest font-semibold transition-colors ${
                    pkg.isPopular || idx === 0
                      ? 'bg-luxury-wood text-white hover:bg-white hover:text-luxury-dark'
                      : 'bg-luxury-dark text-white hover:bg-luxury-wood'
                  }`}
                >
                  Nhận Báo Giá Chi Tiết
                </Link>
              </div>
            ))}
          </div>

          {/* Button to View All Packages */}
          <div className="text-center pt-4">
            <Link
              href="/dich-vu"
              className="px-8 py-3.5 bg-white text-luxury-dark border border-luxury-dark text-xs uppercase tracking-widest font-semibold hover:bg-luxury-dark hover:text-white transition-colors inline-flex items-center gap-2 shadow-md"
            >
              <span>Xem Tất Cả Các Gói Giá Dịch Vụ</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
