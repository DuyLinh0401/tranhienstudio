'use client';

import ScrollReveal from '@/components/ui/ScrollReveal';

const STEPS = [
  {
    number: '01',
    title: 'Khảo Sát & Tư Vấn Định Hướng',
    description: 'Tiếp nhận thông tin nhu cầu, khảo sát đo đạc hiện trạng công trình và tư vấn phong cách kiến trúc phù hợp.',
  },
  {
    number: '02',
    title: 'Quy Hoạch Mặt Bằng & 3D',
    description: 'Phát triển bản vẽ bố trí mặt bằng công năng, dựng mô hình phối cảnh 3D ánh sáng và vật liệu nội thất.',
  },
  {
    number: '03',
    title: 'Kỹ Thuật & Báo Giá Thi Công',
    description: 'Lập hồ sơ bản vẽ thi công chi tiết (Điện, nước, trần sàn) và bảng tổng mức đầu tư thi công bám sát ngân sách.',
  },
  {
    number: '04',
    title: 'Sản Xuất & Lắp Đặt Hoàn Thiện',
    description: 'Gia công sản xuất nội thất tại xưởng công nghệ cao và lắp đặt trực tiếp tại công trình với sự giám sát chặt chẽ.',
  },
  {
    number: '05',
    title: 'Nghiệm Thu & Bảo Hành',
    description: 'Bàn giao không gian hoàn thiện chuẩn xác 99% 3D, kích hoạt chính sách bảo hành 3-5 năm và bảo trì trọn đời.',
  },
];

export default function WorkProcessSection() {
  return (
    <section id="quy-trinh" className="py-28 bg-white border-t border-luxury-border/60">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <ScrollReveal direction="up" delay={0.1}>
          <div className="text-center max-w-2xl mx-auto mb-20">
            <span className="text-xs uppercase tracking-[0.25em] text-luxury-wood font-semibold">
              Standard Operating Procedure
            </span>
            <h2 className="font-serif text-4xl md:text-6xl text-luxury-dark font-normal mt-2">
              Quy Trình 5 Bước Chuyên Nghiệp
            </h2>
            <p className="text-sm text-luxury-muted mt-3 font-light">
              Quy trình làm việc minh bạch, khép kín đảm bảo chất lượng công trình và tiến độ tuyệt đối.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 relative">
          {STEPS.map((step, idx) => (
            <ScrollReveal key={step.number} direction="up" delay={idx * 0.12}>
              <div className="bg-cream-100 p-6 border border-luxury-border flex flex-col justify-between hover:border-luxury-wood transition-colors group h-full">
                <div>
                  <span className="font-serif text-5xl text-luxury-wood/40 font-normal group-hover:text-luxury-wood transition-colors">
                    {step.number}
                  </span>
                  <h3 className="font-serif text-xl text-luxury-dark font-semibold mt-4 mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs text-luxury-muted font-light leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
