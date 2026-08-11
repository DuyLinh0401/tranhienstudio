'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Send, CheckCircle2, Phone, Mail, MapPin, Sparkles } from 'lucide-react';

import { API_BASE_URL } from '@/lib/api';
import ScrollReveal from '@/components/ui/ScrollReveal';

const leadFormSchema = z.object({
  fullName: z.string().min(2, 'Họ và tên phải có ít nhất 2 ký tự'),
  phone: z
    .string()
    .min(9, 'Số điện thoại phải gồm ít nhất 9 số')
    .regex(/^(0[3|5|7|8|9])+([0-9]{8})$/, 'Số điện thoại không đúng định dạng Việt Nam (VD: 0912345678)'),
  email: z.string().email('Email không đúng định dạng').optional().or(z.literal('')),
  propertyType: z.string().min(1, 'Vui lòng chọn loại công trình'),
  area: z.string().optional(),
  budgetMin: z.string().optional(),
  message: z.string().optional(),
});

type LeadFormData = z.infer<typeof leadFormSchema>;

export default function LeadFormSection() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [propertyTypes, setPropertyTypes] = useState<string[]>([
    'Biệt Thự Đơn Lập',
    'Penthouse / Duplex',
    'Dinh Thự Sang Trọng',
    'Chung Cư Cao Cấp',
    'Nhà Phố Kiến Trúc',
  ]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LeadFormData>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: {
      fullName: '',
      phone: '',
      email: '',
      propertyType: 'Biệt Thự Đơn Lập',
      area: '',
      budgetMin: '1000000000',
      message: '',
    },
  });

  const [contactInfo, setContactInfo] = useState({
    address: 'Heritage West Lake, Tây Hồ, Hà Nội',
    hotline: '0988 888 888',
    email: 'contact@atelierarch.vn',
  });

  useEffect(() => {
    fetchDbCategories();
    fetchContactInfo();
  }, []);

  const fetchContactInfo = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/public/settings/contact`);
      const data = await res.json();
      if (data.success && data.data) {
        setContactInfo({
          address: data.data.address || contactInfo.address,
          hotline: data.data.hotline || contactInfo.hotline,
          email: data.data.email || contactInfo.email,
        });
      }
    } catch (_err) {
      // Fallback
    }
  };

  const fetchDbCategories = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/public/projects/filters`);
      const data = await res.json();
      if (data.success && data.data?.categories && data.data.categories.length > 0) {
        setPropertyTypes(data.data.categories);
      }
    } catch (_err) {
      // Fallback to default list
    }
  };

  const onSubmit = async (data: LeadFormData) => {
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const response = await fetch(`${API_BASE_URL}/public/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: data.fullName.trim(),
          phone: data.phone.trim(),
          email: data.email ? data.email.trim() : null,
          propertyType: data.propertyType,
          area: data.area ? parseFloat(data.area) : null,
          budgetMin: data.budgetMin ? parseFloat(data.budgetMin) : null,
          message: data.message ? data.message.trim() : null,
        }),
      });

      const resData = await response.json();

      if (!response.ok || !resData.success) {
        throw new Error(resData.message || 'Gửi form tư vấn không thành công.');
      }

      setSubmitSuccess(true);
      reset();
    } catch (err: any) {
      setErrorMessage(err.message || 'Đã có lỗi xảy ra khi gửi yêu cầu tư vấn.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="tu-van" className="py-28 bg-luxury-dark text-white relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-luxury-wood/20 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          {/* Left Column: Direct Contact & Editorial Copy */}
          <ScrollReveal direction="left" delay={0.1} className="lg:col-span-5">
            <div className="space-y-8">
              <div>
                <span className="text-xs uppercase tracking-[0.25em] text-luxury-wood font-semibold flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Consultation & Contact</span>
                </span>
                <h2 className="font-serif text-4xl md:text-6xl text-white font-normal mt-3 leading-tight">
                  Đăng Ký Tư Vấn Không Gian Sống
                </h2>
              </div>

              <p className="text-sm text-white/70 font-light leading-relaxed">
                Hãy chia sẻ với chúng tôi ý tưởng về ngôi nhà mơ ước của bạn. Đội ngũ kiến trúc sư trưởng Atelier Arch sẽ trực tiếp khảo sát và tư vấn giải pháp tối ưu nhất.
              </p>

              <div className="space-y-4 pt-4 border-t border-white/10">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 border border-luxury-wood/50 flex items-center justify-center text-luxury-wood">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-white/50">Hotline tư vấn 24/7</p>
                    <a href={`tel:${contactInfo.hotline.replace(/\s+/g, '')}`} className="font-serif text-lg font-medium text-white hover:text-luxury-wood transition-colors">
                      {contactInfo.hotline}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 border border-luxury-wood/50 flex items-center justify-center text-luxury-wood">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-white/50">Email liên hệ</p>
                    <a href={`mailto:${contactInfo.email}`} className="font-serif text-lg font-medium text-white hover:text-luxury-wood transition-colors">
                      {contactInfo.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 border border-luxury-wood/50 flex items-center justify-center text-luxury-wood">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-white/50">Showroom & Studio</p>
                    <p className="text-sm text-white/90">{contactInfo.address}</p>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Right Column: Interactive Consultation Form */}
          <ScrollReveal direction="right" delay={0.2} className="lg:col-span-7">
            <div className="bg-cream-100 p-8 md:p-12 text-luxury-dark border border-luxury-border shadow-2xl relative">
              {submitSuccess ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-12 text-center space-y-4"
                >
                  <div className="w-16 h-16 bg-luxury-wood text-white rounded-full flex items-center justify-center mx-auto shadow-xl">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="font-serif text-3xl font-normal text-luxury-dark">Gửi Yêu Cầu Thành Công!</h3>
                  <p className="text-xs text-luxury-muted max-w-md mx-auto font-light leading-relaxed">
                    Thông tin yêu cầu tư vấn đã được gửi thành công. Đội ngũ kiến trúc sư trưởng Atelier Arch sẽ liên hệ với bạn trong thời gian sớm nhất.
                  </p>
                  <button
                    onClick={() => setSubmitSuccess(false)}
                    className="mt-6 px-8 py-3 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors"
                  >
                    Gửi Yêu Cầu Khác
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  <h3 className="font-serif text-2xl font-semibold text-luxury-dark mb-6 pb-4 border-b border-luxury-border/60">
                    Thông Tin Yêu Cầu Tư Vấn
                  </h3>

                  {errorMessage && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded">
                      {errorMessage}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Full Name */}
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold text-luxury-dark mb-2">
                        Họ và Tên <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Nguyễn Văn A"
                        {...register('fullName')}
                        className={`w-full px-4 py-3 bg-white border text-xs focus:outline-none focus:border-luxury-wood transition-colors ${
                          errors.fullName ? 'border-red-500' : 'border-luxury-border'
                        }`}
                      />
                      {errors.fullName && (
                        <span className="text-[11px] text-red-500 mt-1 block">{errors.fullName.message}</span>
                      )}
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold text-luxury-dark mb-2">
                        Số Điện Thoại <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        placeholder="0912345678"
                        {...register('phone')}
                        className={`w-full px-4 py-3 bg-white border text-xs focus:outline-none focus:border-luxury-wood transition-colors ${
                          errors.phone ? 'border-red-500' : 'border-luxury-border'
                        }`}
                      />
                      {errors.phone && (
                        <span className="text-[11px] text-red-500 mt-1 block">{errors.phone.message}</span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Email */}
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold text-luxury-dark mb-2">
                        Email
                      </label>
                      <input
                        type="email"
                        placeholder="email@example.com"
                        {...register('email')}
                        className="w-full px-4 py-3 bg-white border border-luxury-border text-xs focus:outline-none focus:border-luxury-wood"
                      />
                      {errors.email && (
                        <span className="text-[11px] text-red-500 mt-1 block">{errors.email.message}</span>
                      )}
                    </div>

                    {/* Property Type */}
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold text-luxury-dark mb-2">
                        Loại Công Trình
                      </label>
                      <select
                        {...register('propertyType')}
                        className="w-full px-4 py-3 bg-white border border-luxury-border text-xs focus:outline-none focus:border-luxury-wood"
                      >
                        {propertyTypes.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Area */}
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold text-luxury-dark mb-2">
                        Diện Tích Dự Kiến (m²)
                      </label>
                      <input
                        type="number"
                        placeholder="Ví dụ: 150"
                        {...register('area')}
                        className="w-full px-4 py-3 bg-white border border-luxury-border text-xs focus:outline-none focus:border-luxury-wood"
                      />
                    </div>

                    {/* Budget */}
                    <div>
                      <label className="block text-xs uppercase tracking-wider font-semibold text-luxury-dark mb-2">
                        Ngân Sách Dự Kiến
                      </label>
                      <select
                        {...register('budgetMin')}
                        className="w-full px-4 py-3 bg-white border border-luxury-border text-xs focus:outline-none focus:border-luxury-wood"
                      >
                        <option value="500000000">Dưới 500 Triệu</option>
                        <option value="1000000000">500 Triệu - 1 Tỷ</option>
                        <option value="2000000000">1 Tỷ - 2 Tỷ</option>
                        <option value="3000000000">Trên 2 Tỷ</option>
                      </select>
                    </div>
                  </div>

                  {/* Message */}
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-semibold text-luxury-dark mb-2">
                      Nội Dung Yêu Cầu / Ý Tưởng
                    </label>
                    <textarea
                      rows={4}
                      placeholder="Mô tả phong cách bạn yêu thích hoặc các yêu cầu đặc biệt..."
                      {...register('message')}
                      className="w-full px-4 py-3 bg-white border border-luxury-border text-xs focus:outline-none focus:border-luxury-wood resize-none"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 bg-luxury-dark text-white text-xs uppercase tracking-[0.2em] font-semibold hover:bg-luxury-wood transition-colors flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <span>Đang Gửi...</span>
                    ) : (
                      <>
                        <span>Gửi Yêu Cầu Tư Vấn</span>
                        <Send className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
