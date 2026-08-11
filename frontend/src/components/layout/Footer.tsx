'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Phone, Mail, MapPin, Share2 } from 'lucide-react';
import QuickContactWidget from '@/components/ui/QuickContactWidget';
import { API_BASE_URL } from '@/lib/api';

interface ServiceFooterItem {
  slug: string;
  name: string;
}

const DEFAULT_FOOTER_SERVICES: ServiceFooterItem[] = [
  { slug: 'thiet-ke-noi-that-cao-cap', name: 'Thiết Kế Nội Thất Cao Cấp' },
  { slug: 'thi-cong-tron-goi', name: 'Thi Công Trọn Gói (Turnkey)' },
  { slug: 'san-xuat-do-go-oc-cho', name: 'Chế Tác Gỗ Óc Chó Độc Bản' },
];

export default function Footer() {
  const [services, setServices] = useState<ServiceFooterItem[]>(DEFAULT_FOOTER_SERVICES);
  const [contact, setContact] = useState({
    address: 'Heritage West Lake, Tây Hồ, Hà Nội',
    hotline: '0988 888 888',
    email: 'contact@atelierarch.vn',
  });

  const [social, setSocial] = useState({
    facebookUrl: 'https://facebook.com/atelierarch.interior',
    instagramUrl: 'https://instagram.com/atelierarch_design',
    zaloUrl: 'https://zalo.me/0988888888',
  });

  useEffect(() => {
    fetchLiveFooterServices();
    fetchLiveContact();
    fetchLiveSocial();
  }, []);

  const fetchLiveFooterServices = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/public/services`);
      const data = await res.json();
      if (data.success && data.data && data.data.length > 0) {
        setServices(data.data.map((s: any) => ({ slug: s.slug, name: s.name })));
      }
    } catch (_err) {
      // Keep fallbacks
    }
  };

  const fetchLiveContact = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/public/settings/contact`);
      const data = await res.json();
      if (data.success && data.data) {
        setContact({
          address: data.data.address || contact.address,
          hotline: data.data.hotline || contact.hotline,
          email: data.data.email || contact.email,
        });
      }
    } catch (_err) {
      // Keep fallbacks
    }
  };

  const fetchLiveSocial = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/public/settings/social`);
      const data = await res.json();
      if (data.success && data.data) {
        setSocial({
          facebookUrl: data.data.facebookUrl || social.facebookUrl,
          instagramUrl: data.data.instagramUrl || social.instagramUrl,
          zaloUrl: data.data.zaloUrl || social.zaloUrl,
        });
      }
    } catch (_err) {
      // Keep fallbacks
    }
  };

  return (
    <footer className="bg-luxury-dark text-white pt-20 pb-20 md:pb-10 border-t border-luxury-wood/20 font-sans relative">
      {/* Floating Quick Contact Buttons (Call, Zalo, Facebook) */}
      <QuickContactWidget />

      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 pb-16 border-b border-white/10">
          {/* Brand Info & Social Media Links */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-auto bg-white/10 p-1 rounded border border-luxury-wood/40 flex items-center justify-center">
                <img
                  src="/imgs/logoIco.png"
                  alt="Trần Hiển Interior Design"
                  className="h-8 w-auto object-contain"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-lg tracking-wider uppercase font-semibold text-white">
                  TRẦN HIỂN
                </span>
                <span className="text-[9px] tracking-[0.2em] uppercase text-luxury-wood font-medium">
                  INTERIOR DESIGN
                </span>
              </div>
            </div>
            <p className="text-xs text-white/60 leading-relaxed pt-2">
              Studio kiến trúc & thiết kế nội thất cao cấp. Định hình không gian sống sang trọng, hiện đại mang đậm dấu ấn cá nhân.
            </p>

            {/* Social Links Section */}
            <div className="pt-2">
              <span className="block text-[11px] uppercase tracking-wider text-luxury-wood font-semibold mb-2 flex items-center gap-1">
                <Share2 className="w-3.5 h-3.5" /> Mạng Xã Hội Truyền Thông
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={social.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 bg-white/10 hover:bg-luxury-wood text-white text-[11px] rounded transition-colors font-medium"
                >
                  Facebook
                </a>
                <a
                  href={social.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 bg-white/10 hover:bg-luxury-wood text-white text-[11px] rounded transition-colors font-medium"
                >
                  Instagram
                </a>
                <a
                  href={social.zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 bg-white/10 hover:bg-luxury-wood text-white text-[11px] rounded transition-colors font-medium"
                >
                  Zalo
                </a>
              </div>
            </div>
          </div>

          {/* Dynamic Services from PostgreSQL DB */}
          <div className="space-y-4">
            <h4 className="font-serif text-sm uppercase tracking-widest text-luxury-wood font-semibold">
              Dịch Vụ Độc Bản
            </h4>
            <ul className="space-y-2 text-xs text-white/70">
              {services.map((srv) => (
                <li key={srv.slug}>
                  <Link href={`/dich-vu/${srv.slug}`} className="hover:text-luxury-wood transition-colors">
                    {srv.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/dich-vu" className="text-luxury-wood hover:underline text-[11px] uppercase tracking-wider font-semibold">
                  + Xem tất cả dịch vụ
                </Link>
              </li>
            </ul>
          </div>

          {/* Dynamic Contact Info from PostgreSQL DB */}
          <div className="space-y-4">
            <h4 className="font-serif text-sm uppercase tracking-widest text-luxury-wood font-semibold">
              Liên Hệ & Showroom
            </h4>
            <ul className="space-y-3 text-xs text-white/70">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-luxury-wood shrink-0 mt-0.5" />
                <span>{contact.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-luxury-wood shrink-0" />
                <a href={`tel:${contact.hotline.replace(/\s+/g, '')}`} className="hover:text-luxury-wood transition-colors font-medium">
                  Hotline: {contact.hotline}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-luxury-wood shrink-0" />
                <a href={`mailto:${contact.email}`} className="hover:text-luxury-wood transition-colors">
                  {contact.email}
                </a>
              </li>
            </ul>
          </div>

          {/* Working Hours & Consultation */}
          <div className="space-y-4">
            <h4 className="font-serif text-sm uppercase tracking-widest text-luxury-wood font-semibold">
              Giờ Làm Việc
            </h4>
            <p className="text-xs text-white/70 leading-relaxed">
              Thứ Hai - Thứ Bảy: 08:30 - 18:00
              <br />
              Chủ Nhật: Theo lịch hẹn riêng
            </p>
            <div className="pt-2">
              <Link
                href="/#tu-van"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-luxury-wood hover:text-white transition-colors"
              >
                <span>Đặt lịch hẹn tư vấn</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-[11px] text-white/40 gap-4">
          <p>© 2026 Atelier Arch Studio. Tất cả các quyền được bảo lưu.</p>
          <div className="flex gap-6">
            <Link href="/admin/login" className="hover:text-white transition-colors">
              Đăng nhập Quản trị Admin
            </Link>
            <span>Quy định bảo mật</span>
            <span>Điều khoản sử dụng</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
