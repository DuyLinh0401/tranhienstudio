'use client';

import { useState } from 'react';
import BeforeAfterSlider from '@/components/ui/BeforeAfterSlider';
import ScrollReveal from '@/components/ui/ScrollReveal';
import { CheckCircle2, Sparkles, Layers } from 'lucide-react';

const SHOWCASE_ITEMS = [
  {
    id: 'living-room',
    title: 'Phòng Khách Sky Villa Penthouse',
    location: 'Metropolis, Hà Nội',
    area: '140 m²',
    style: 'Modern Minimalist Luxury',
    beforeImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop',
    afterImage: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1200&auto=format&fit=crop',
    beforeLabel: 'Bản Vẽ 3D Render',
    afterLabel: 'Hình Ảnh Thực Tế',
    highlights: [
      'Gỗ óc chó Bắc Mỹ nhập khẩu chuẩn tông màu 3D',
      'Đá Marble tự nhiên Ý vân Mây liền khối',
      'Hệ thống chiếu sáng thông minh ẩn khe hắt',
    ],
  },
  {
    id: 'master-bedroom',
    title: 'Phòng Nối Master Heritage Westlake',
    location: 'Tây Hồ, Hà Nội',
    area: '65 m²',
    style: 'Indochine Contemporary',
    beforeImage: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=1200&auto=format&fit=crop',
    afterImage: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=1200&auto=format&fit=crop',
    beforeLabel: 'Bản Vẽ 3D Render',
    afterLabel: 'Hình Ảnh Thực Tế',
    highlights: [
      'Vách ốp mây tre đan thủ công mỹ nghệ tinh xảo',
      'Đồ rời thiết kế riêng độc bản (Custom Made)',
      'Sàn gỗ tự nhiên lát xương cá kỹ thuật cao',
    ],
  },
];

export default function BeforeAfterShowcaseSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeItem = SHOWCASE_ITEMS[activeIndex];

  return (
    <section className="py-24 bg-luxury-dark text-white relative overflow-hidden">
      {/* Background Subtle Lines Pattern */}
      <div className="absolute inset-0 opacity-5 bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:4rem_4rem]" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        {/* Section Header */}
        <ScrollReveal direction="up" delay={0.1}>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-luxury-wood/20 border border-luxury-wood text-luxury-wood text-[11px] uppercase tracking-[0.2em] font-semibold mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Cam Kết Chất Lượng Thi Công</span>
              </div>
              <h2 className="font-serif text-3xl md:text-5xl font-normal leading-tight">
                Từ Phối Cảnh 3D Đến <br />
                <span className="italic text-luxury-wood">Thực Tế Thi Công</span>
              </h2>
            </div>

            <p className="text-white/70 text-sm font-light max-w-md leading-relaxed">
              Chúng tôi tự hào biến những ý tưởng trên bản vẽ 3D thành không gian sống thực tế với độ chính xác và hoàn thiện từng chi tiết đạt trên 98%.
            </p>
          </div>
        </ScrollReveal>

        {/* Category Tabs & Slider */}
        <ScrollReveal direction="up" delay={0.25}>
          <div className="flex items-center gap-4 mb-8 border-b border-white/10 pb-4 overflow-x-auto">
            {SHOWCASE_ITEMS.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => setActiveIndex(idx)}
                className={`px-5 py-2.5 text-xs uppercase tracking-widest font-semibold transition-all whitespace-nowrap ${
                  activeIndex === idx
                    ? 'bg-luxury-wood text-white shadow-lg'
                    : 'bg-white/5 text-white/70 hover:text-white hover:bg-white/10'
                }`}
              >
                {item.title}
              </button>
            ))}
          </div>

          {/* Main Grid: Interactive Slider + Project Highlights */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left / Top: Interactive Before-After Slider */}
            <div className="lg:col-span-8">
              <BeforeAfterSlider
                key={activeItem.id}
                beforeImage={activeItem.beforeImage}
                afterImage={activeItem.afterImage}
                beforeLabel={activeItem.beforeLabel}
                afterLabel={activeItem.afterLabel}
                className="w-full shadow-2xl border border-white/10"
              />
              <p className="text-[11px] text-white/50 italic mt-3 text-center flex items-center justify-center gap-2">
                <Layers className="w-3.5 h-3.5 text-luxury-wood" />
                <span>Kéo thanh trượt giữa hình ảnh để so sánh trực tiếp Bản vẽ 3D và Thực tế</span>
              </p>
            </div>

            {/* Right / Bottom: Project Information & Specs */}
            <div className="lg:col-span-4 space-y-6 bg-white/5 p-8 border border-white/10 backdrop-blur-xs">
              <div>
                <span className="text-[10px] text-luxury-wood uppercase tracking-[0.2em] font-semibold block">
                  {activeItem.style}
                </span>
                <h3 className="font-serif text-2xl font-normal text-white mt-1">{activeItem.title}</h3>
                <p className="text-xs text-white/60 mt-1">
                  Địa điểm: {activeItem.location} • Quy mô: {activeItem.area}
                </p>
              </div>

              <div className="w-full h-px bg-white/10" />

              <div className="space-y-4">
                <h4 className="text-xs uppercase tracking-widest font-bold text-luxury-wood">
                  Điểm Nổi Bật Thi Công:
                </h4>
                <ul className="space-y-3">
                  {activeItem.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-3 text-xs text-white/80 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-luxury-wood shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-white/50 uppercase tracking-widest block">Độ Hoàn Thiện</span>
                  <span className="font-serif text-2xl font-bold text-luxury-wood">98.5%</span>
                </div>
                <a
                  href="#tu-van"
                  className="px-5 py-2.5 bg-white text-luxury-dark hover:bg-luxury-wood hover:text-white text-xs uppercase tracking-wider font-semibold transition-colors"
                >
                  Tư Vấn Thiết Kế
                </a>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
