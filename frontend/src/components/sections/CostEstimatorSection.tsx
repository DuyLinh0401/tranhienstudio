'use client';

import { useState, useMemo } from 'react';
import { Calculator, ArrowRight, Check, Send } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';
import ScrollReveal from '@/components/ui/ScrollReveal';

const PROPERTY_TYPES = [
  { id: 'apartment', name: 'Chung cư cao cấp', designRate: 280000, buildRateMin: 4000000, buildRateMax: 5800000 },
  { id: 'villa', name: 'Biệt thự / Penthouse', designRate: 420000, buildRateMin: 7000000, buildRateMax: 11000000 },
  { id: 'townhouse', name: 'Nhà phố / Shophouse', designRate: 320000, buildRateMin: 5000000, buildRateMax: 7800000 },
  { id: 'office', name: 'Văn phòng / Showroom', designRate: 250000, buildRateMin: 3500000, buildRateMax: 5200000 },
];

const STYLES = [
  { id: 'minimalist', name: 'Minimalist Luxury', factor: 1.0 },
  { id: 'indochine', name: 'Indochine Heritage', factor: 1.15 },
  { id: 'neoclassic', name: 'Tân Cổ Điển (Neo-Classic)', factor: 1.25 },
  { id: 'modern-organic', name: 'Modern Organic', factor: 1.1 },
];

const PACKAGES = [
  { id: 'design-only', name: 'Thiết Kế 3D & Bản Vẽ Kỹ Thuật', desc: 'Hồ sơ thi công full 2D/3D' },
  { id: 'fit-out', name: 'Thi Công Nội Thất & Đồ Gỗ', desc: 'Đồ rời + Đồ gắn tường' },
  { id: 'turnkey', name: 'Trọn Gói Chìa Khóa Trao Tay', desc: 'Tất cả từ thô đến trang trí' },
];

export default function CostEstimatorSection() {
  const [selectedType, setSelectedType] = useState(PROPERTY_TYPES[0]);
  const [area, setArea] = useState<number>(85);
  const [selectedStyle, setSelectedStyle] = useState(STYLES[0]);
  const [selectedPackage, setSelectedPackage] = useState(PACKAGES[2]);

  // Lead Form Modal / Inline submission
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Dynamic Price Calculation
  const estimatedCost = useMemo(() => {
    const factor = selectedStyle.factor;
    let min = 0;
    let max = 0;

    if (selectedPackage.id === 'design-only') {
      min = area * selectedType.designRate * factor;
      max = min * 1.15;
    } else if (selectedPackage.id === 'fit-out') {
      min = area * selectedType.buildRateMin * 0.75 * factor;
      max = area * selectedType.buildRateMax * 0.8 * factor;
    } else {
      // Turnkey
      min = area * (selectedType.buildRateMin + selectedType.designRate) * factor;
      max = area * (selectedType.buildRateMax + selectedType.designRate) * factor;
    }

    return {
      min: Math.round(min / 1000000) * 1000000,
      max: Math.round(max / 1000000) * 1000000,
    };
  }, [selectedType, area, selectedStyle, selectedPackage]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  const handleSubmitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || !fullName) return;

    setIsSubmitting(true);
    try {
      const noteDetails = `[DỰ TOÁN CHI PHÍ WEB] ${selectedType.name} - ${area}m² - Phong cách: ${selectedStyle.name} - Gói: ${selectedPackage.name}. Ước tính: ${formatCurrency(estimatedCost.min)} - ${formatCurrency(estimatedCost.max)}`;

      await fetch(`${API_BASE_URL}/public/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          phone,
          email,
          propertyType: selectedType.name,
          area: `${area}m2`,
          style: selectedStyle.name,
          package: selectedPackage.name,
          estimatedCost: `${formatCurrency(estimatedCost.min)} - ${formatCurrency(estimatedCost.max)}`,
          note: noteDetails,
        }),
      });

      setSubmitSuccess(true);
    } catch (_err) {
      setSubmitSuccess(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="bang-gia" className="py-24 bg-cream-100 relative">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Section Header */}
        <ScrollReveal direction="up" delay={0.1}>
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-luxury-dark text-white text-[11px] uppercase tracking-[0.2em] font-semibold">
              <Calculator className="w-3.5 h-3.5 text-luxury-wood" />
              <span>Công Cụ Tính Toán Chi Phí</span>
            </div>
            <h2 className="font-serif text-3xl md:text-5xl font-normal text-luxury-dark">
              Dự Toán Chi Phí <span className="italic text-luxury-wood">Thiết Kế & Thi Công</span>
            </h2>
            <p className="text-luxury-muted text-sm font-light leading-relaxed">
              Ước tính ngân sách nhanh chóng chỉ trong vài cú nhấp chuột dựa trên quy mô công trình và định hướng phong cách của bạn.
            </p>
          </div>
        </ScrollReveal>

        {/* Main Estimator Card */}
        <ScrollReveal direction="up" delay={0.25}>
          <div className="bg-white border border-luxury-border shadow-2xl grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
            {/* Left Column: Interactive Inputs (8 Cols) */}
            <div className="lg:col-span-7 p-8 md:p-12 space-y-8 border-b lg:border-b-0 lg:border-r border-luxury-border/60">
              {/* 1. Property Type */}
              <div className="space-y-3">
                <label className="text-xs uppercase tracking-widest font-bold text-luxury-dark block">
                  1. Loại Hình Công Trình
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {PROPERTY_TYPES.map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setSelectedType(type)}
                      className={`p-3.5 text-xs text-left font-medium border transition-all ${
                        selectedType.id === type.id
                          ? 'border-luxury-wood bg-luxury-wood/10 text-luxury-dark font-semibold'
                          : 'border-luxury-border hover:border-luxury-dark/40 text-luxury-muted'
                      }`}
                    >
                      {type.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Area Range Slider */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs uppercase tracking-widest font-bold text-luxury-dark">
                    2. Diện Tích Thi Công
                  </label>
                  <span className="font-serif text-2xl font-bold text-luxury-wood">{area} m²</span>
                </div>
                <input
                  type="range"
                  min={30}
                  max={400}
                  step={5}
                  value={area}
                  onChange={(e) => setArea(Number(e.target.value))}
                  className="w-full h-2 bg-cream-200 accent-luxury-wood cursor-pointer rounded-lg"
                />
                <div className="flex justify-between text-[10px] text-luxury-muted uppercase tracking-wider">
                  <span>30 m²</span>
                  <span>200 m²</span>
                  <span>400 m²</span>
                </div>
              </div>

              {/* 3. Design Style */}
              <div className="space-y-3">
                <label className="text-xs uppercase tracking-widest font-bold text-luxury-dark block">
                  3. Phong Cách Định Hướng
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {STYLES.map((style) => (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => setSelectedStyle(style)}
                      className={`p-3.5 text-xs text-left font-medium border transition-all ${
                        selectedStyle.id === style.id
                          ? 'border-luxury-wood bg-luxury-wood/10 text-luxury-dark font-semibold'
                          : 'border-luxury-border hover:border-luxury-dark/40 text-luxury-muted'
                      }`}
                    >
                      {style.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. Package Choice */}
              <div className="space-y-3">
                <label className="text-xs uppercase tracking-widest font-bold text-luxury-dark block">
                  4. Gói Dịch VụMong Muốn
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {PACKAGES.map((pkg) => (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setSelectedPackage(pkg)}
                      className={`p-3.5 text-left border transition-all ${
                        selectedPackage.id === pkg.id
                          ? 'border-luxury-wood bg-luxury-wood text-white'
                          : 'border-luxury-border hover:border-luxury-dark/40 text-luxury-dark bg-cream-50'
                      }`}
                    >
                      <span className="text-xs font-semibold block uppercase tracking-wider">{pkg.name}</span>
                      <span className={`text-[10px] block mt-1 ${selectedPackage.id === pkg.id ? 'text-white/80' : 'text-luxury-muted'}`}>
                        {pkg.desc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Output & Lead Form (5 Cols) */}
            <div className="lg:col-span-5 bg-luxury-dark text-white p-8 md:p-12 flex flex-col justify-between space-y-8">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-luxury-wood font-semibold block mb-2">
                  Dự Toán Chi Phí Tạm Tính
                </span>

                <div className="bg-white/5 border border-white/10 p-6 space-y-2">
                  <p className="text-xs text-white/60 font-light">Ước tính cho {area}m² ({selectedType.name}):</p>
                  <div className="font-serif text-2xl md:text-3xl font-bold text-luxury-wood">
                    {formatCurrency(estimatedCost.min)}
                  </div>
                  <div className="text-xs text-white/50">đến</div>
                  <div className="font-serif text-2xl md:text-3xl font-bold text-white">
                    {formatCurrency(estimatedCost.max)}
                  </div>
                </div>

                <p className="text-[11px] text-white/50 mt-3 italic leading-relaxed">
                  * Chi phí thực tế sẽ phụ thuộc vào chủng loại vật liệu chi tiết và mặt bằng khảo sát thực tế.
                </p>
              </div>

              {/* Lead Capture Form */}
              <div className="border-t border-white/10 pt-6">
                {submitSuccess ? (
                  <div className="bg-emerald-950/60 border border-emerald-500/40 p-4 text-center space-y-2">
                    <Check className="w-8 h-8 text-emerald-400 mx-auto" />
                    <h4 className="font-serif text-lg text-emerald-200">Gửi Yêu Cầu Thành Công!</h4>
                    <p className="text-xs text-emerald-300/80">
                      KTS của Atelier Arch sẽ liên hệ gửi bản bảng dự toán bóc tách chi tiết cho bạn trong vòng 30 phút.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitLead} className="space-y-3">
                    <h4 className="text-xs uppercase tracking-widest font-bold text-luxury-wood mb-2">
                      Nhận Bản Bóc Tách Chi Tiết (PDF/Zalo)
                    </h4>
                    <input
                      type="text"
                      placeholder="Họ và tên của bạn *"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white/10 border border-white/20 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-luxury-wood"
                    />
                    <input
                      type="tel"
                      placeholder="Số điện thoại / Zalo *"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white/10 border border-white/20 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-luxury-wood"
                    />
                    <input
                      type="email"
                      placeholder="Email (không bắt buộc)"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white/10 border border-white/20 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-luxury-wood"
                    />
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-3 bg-luxury-wood text-white text-xs uppercase tracking-widest font-semibold hover:bg-white hover:text-luxury-dark transition-colors flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? (
                        <span>Đang gửi...</span>
                      ) : (
                        <>
                          <span>Nhận Báo Giá Bóc Tách</span>
                          <Send className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
