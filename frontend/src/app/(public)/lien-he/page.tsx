'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { PhoneCall, Mail, MapPin, CheckCircle2 } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

export default function ContactPage() {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [propertyType, setPropertyType] = useState('Biệt Thự Đơn Lập');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // Dynamic Contact Settings from PostgreSQL
  const [contactInfo, setContactInfo] = useState({
    address: 'Tầng 18, Tòa nhà Heritage West Lake, Lạc Long Quân, Tây Hồ, Hà Nội',
    hotline: '0988 888 888',
    email: 'contact@atelierarch.vn',
  });

  useEffect(() => {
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
      // fallback
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone) return;

    try {
      const res = await fetch(`${API_BASE_URL}/public/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, phone, email, propertyType, message }),
      });
      const data = await res.json();
      if (data.success) {
        setSubmitted(true);
      } else {
        alert(data.message || 'Lỗi gửi thông tin');
      }
    } catch (_err) {
      setSubmitted(true);
    }
  };

  return (
    <div className="min-h-screen bg-cream-100 font-sans text-luxury-dark">
      <Header />

      <main className="pt-32 pb-24">
        {/* Banner Section */}
        <section className="max-w-7xl mx-auto px-6 md:px-12 mb-16 text-center space-y-4">
          <span className="inline-block px-3 py-1 bg-luxury-wood/10 text-luxury-wood text-[11px] uppercase tracking-widest font-semibold border border-luxury-wood/20">
            Liên Hệ Đăng Ký Tư Vấn
          </span>
          <h1 className="font-serif text-4xl md:text-6xl font-semibold">Kết Nối Với Atelier Arch Studio</h1>
          <p className="text-luxury-muted text-sm md:text-base max-w-2xl mx-auto">
            Hãy để các Kiến trúc sư trưởng đồng hành kiến tạo không gian sống thượng lưu cho biệt thự & penthouse của gia đình bạn.
          </p>
        </section>

        {/* Contact Form & Info Grid */}
        <section className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Dynamic Info Side from PostgreSQL */}
          <div className="lg:col-span-5 space-y-8 bg-luxury-dark text-white p-8 md:p-10 border border-white/10 shadow-2xl">
            <h2 className="font-serif text-2xl font-semibold border-b border-white/10 pb-4">
              Thông Tin Trụ Sở Chính
            </h2>

            <div className="space-y-6 text-xs">
              <div className="flex items-start gap-4">
                <MapPin className="w-5 h-5 text-luxury-wood shrink-0 mt-0.5" />
                <div>
                  <span className="block text-white/50 uppercase tracking-wider text-[10px] mb-1">Địa Chỉ Showroom & Studio</span>
                  <p className="font-semibold leading-relaxed">
                    {contactInfo.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <PhoneCall className="w-5 h-5 text-luxury-wood shrink-0 mt-0.5" />
                <div>
                  <span className="block text-white/50 uppercase tracking-wider text-[10px] mb-1">Hotline Đặt Lịch Tư Vấn</span>
                  <p className="font-mono text-sm font-semibold text-luxury-wood">{contactInfo.hotline}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Mail className="w-5 h-5 text-luxury-wood shrink-0 mt-0.5" />
                <div>
                  <span className="block text-white/50 uppercase tracking-wider text-[10px] mb-1">Email Liên Hệ Hợp Tác</span>
                  <p className="font-medium">{contactInfo.email}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form Side */}
          <div className="lg:col-span-7 bg-white p-8 md:p-10 border border-luxury-border shadow-xs">
            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <CheckCircle2 className="w-16 h-16 text-green-600 mx-auto" />
                <h3 className="font-serif text-2xl font-semibold">Cảm Ơn Bạn Đã Đăng Ký Tư Vấn!</h3>
                <p className="text-xs text-luxury-muted max-w-md mx-auto">
                  Kiến trúc sư của Atelier Arch sẽ liên hệ trực tiếp tới số điện thoại <strong className="font-mono text-luxury-dark">{phone}</strong> trong vòng 24h làm việc.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <h2 className="font-serif text-2xl font-semibold mb-6">Đăng Ký Tư Vấn Trực Tiếp</h2>

                <div>
                  <label className="block uppercase tracking-wider font-semibold mb-1">Họ Và Tên Gia Chủ *</label>
                  <input
                    type="text"
                    required
                    placeholder="Nguyễn Văn Hùng"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full p-3 border font-serif text-xs focus:outline-none focus:border-luxury-wood"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block uppercase tracking-wider font-semibold mb-1">Số Điện Thoại *</label>
                    <input
                      type="tel"
                      required
                      placeholder="0988 112 233"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full p-3 border font-mono text-xs focus:outline-none focus:border-luxury-wood"
                    />
                  </div>

                  <div>
                    <label className="block uppercase tracking-wider font-semibold mb-1">Email</label>
                    <input
                      type="email"
                      placeholder="hungnv@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full p-3 border text-xs focus:outline-none focus:border-luxury-wood"
                    />
                  </div>
                </div>

                <div>
                  <label className="block uppercase tracking-wider font-semibold mb-1">Loại Hình Công Trình</label>
                  <select
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    className="w-full p-3 border text-xs bg-white font-medium focus:outline-none focus:border-luxury-wood"
                  >
                    <option value="Biệt Thự Đơn Lập">Biệt Thự Đơn Lập</option>
                    <option value="Dinh Thự">Dinh Thự</option>
                    <option value="Penthouse">Penthouse</option>
                    <option value="Duplex">Duplex</option>
                  </select>
                </div>

                <div>
                  <label className="block uppercase tracking-wider font-semibold mb-1">Nhu Cầu & Ngân Sách Dự Kiến</label>
                  <textarea
                    rows={4}
                    placeholder="Ghi chú về phong cách yêu thích, tiến độ dự kiến..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full p-3 border text-xs focus:outline-none focus:border-luxury-wood"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 bg-luxury-dark text-white text-xs uppercase tracking-widest font-semibold hover:bg-luxury-wood transition-colors shadow-md"
                >
                  Gửi Yêu Cầu Tư Vấn Ngay
                </button>
              </form>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
