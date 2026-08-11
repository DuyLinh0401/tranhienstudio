'use client';

import { useState, useEffect } from 'react';
import { Phone, Calculator } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

function FacebookIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

export default function QuickContactWidget() {
  const [contact, setContact] = useState({
    hotline: '0988 888 888',
    facebookUrl: 'https://facebook.com/atelierarch.interior',
    zaloUrl: 'https://zalo.me/0988888888',
  });

  useEffect(() => {
    fetchContactAndSocial();
  }, []);

  const fetchContactAndSocial = async () => {
    try {
      const [resContact, resSocial] = await Promise.all([
        fetch(`${API_BASE_URL}/public/settings/contact`).then((r) => r.json()),
        fetch(`${API_BASE_URL}/public/settings/social`).then((r) => r.json()),
      ]);

      const hotline = resContact?.data?.hotline || '';
      const phoneDigits = hotline.replace(/\s+/g, '');
      const zalo = resSocial?.data?.zaloUrl || (phoneDigits ? `https://zalo.me/${phoneDigits}` : contact.zaloUrl);

      setContact({
        hotline: hotline || contact.hotline,
        facebookUrl: resSocial?.data?.facebookUrl || contact.facebookUrl,
        zaloUrl: zalo,
      });
    } catch (_err) {
      // Fallback defaults
    }
  };

  const phoneCallUrl = `tel:${contact.hotline.replace(/\s+/g, '')}`;

  return (
    <>
      {/* 1. Desktop Floating Buttons (visible on desktop md+ only) */}
      <div className="hidden md:flex fixed bottom-8 right-6 z-50 flex-col items-center gap-3">
        {/* Phone Call Floating Button */}
        <a
          href={phoneCallUrl}
          title={`Gọi điện ngay: ${contact.hotline}`}
          aria-label="Gọi điện trực tiếp"
          className="group relative w-12 h-12 rounded-full bg-luxury-wood text-white shadow-2xl flex items-center justify-center hover:scale-110 transition-transform duration-300 border-2 border-white"
        >
          <span className="absolute -inset-1 rounded-full bg-luxury-wood/40 animate-ping" />
          <Phone className="w-5 h-5 animate-bounce" />
          <span className="absolute right-16 top-2 hidden group-hover:block bg-luxury-dark text-white text-xs px-3 py-1.5 rounded shadow-lg whitespace-nowrap font-medium border border-luxury-wood/30">
            Gọi điện: {contact.hotline}
          </span>
        </a>

        {/* Zalo Floating Button */}
        <a
          href={contact.zaloUrl}
          target="_blank"
          rel="noopener noreferrer"
          title="Chat Zalo Tư Vấn"
          aria-label="Liên hệ Zalo"
          className="group relative w-12 h-12 rounded-full bg-[#0068FF] text-white shadow-2xl flex items-center justify-center hover:scale-110 transition-transform duration-300 border-2 border-white"
        >
          <span className="font-bold text-xs font-sans tracking-tighter text-white">
            Zalo
          </span>
          <span className="absolute right-16 top-2 hidden group-hover:block bg-luxury-dark text-white text-xs px-3 py-1.5 rounded shadow-lg whitespace-nowrap font-medium border border-luxury-wood/30">
            Chat Zalo Tư Vấn Trực Tiếp
          </span>
        </a>

        {/* Facebook Messenger Floating Button */}
        <a
          href={contact.facebookUrl}
          target="_blank"
          rel="noopener noreferrer"
          title="Facebook Fanpage"
          aria-label="Liên hệ Facebook Fanpage"
          className="group relative w-12 h-12 rounded-full bg-[#1877F2] text-white shadow-2xl flex items-center justify-center hover:scale-110 transition-transform duration-300 border-2 border-white"
        >
          <FacebookIcon className="w-5 h-5 fill-current" />
          <span className="absolute right-16 top-2 hidden group-hover:block bg-luxury-dark text-white text-xs px-3 py-1.5 rounded shadow-lg whitespace-nowrap font-medium border border-luxury-wood/30">
            Fanpage Facebook Atelier Arch
          </span>
        </a>
      </div>

      {/* 2. Mobile Sticky Bottom Dock (visible on mobile screens only) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#1C1C1A]/95 backdrop-blur-md border-t border-luxury-wood/40 px-2 py-1.5 shadow-[0_-4px_16px_rgba(0,0,0,0.3)]">
        <div className="grid grid-cols-4 items-center gap-1 max-w-sm mx-auto">
          {/* Hotline Phone Button */}
          <a
            href={phoneCallUrl}
            aria-label="Gọi Điện Hotline"
            className="flex flex-col items-center justify-center py-1 text-white hover:text-luxury-wood transition-colors group"
          >
            <div className="w-8 h-8 rounded-full bg-luxury-wood flex items-center justify-center text-white mb-0.5 shadow-sm group-hover:scale-105 transition-transform">
              <Phone className="w-3.5 h-3.5 animate-pulse" />
            </div>
            <span className="text-[10px] uppercase font-semibold tracking-wider text-cream-100/90">Gọi Điện</span>
          </a>

          {/* Zalo Button */}
          <a
            href={contact.zaloUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat Zalo"
            className="flex flex-col items-center justify-center py-1 text-white hover:text-blue-400 transition-colors group"
          >
            <div className="w-8 h-8 rounded-full bg-[#0068FF] flex items-center justify-center text-white mb-0.5 font-bold text-[11px] shadow-sm group-hover:scale-105 transition-transform">
              Zalo
            </div>
            <span className="text-[10px] uppercase font-semibold tracking-wider text-cream-100/90">Chat Zalo</span>
          </a>

          {/* Facebook Button */}
          <a
            href={contact.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook Fanpage"
            className="flex flex-col items-center justify-center py-1 text-white hover:text-blue-500 transition-colors group"
          >
            <div className="w-8 h-8 rounded-full bg-[#1877F2] flex items-center justify-center text-white mb-0.5 shadow-sm group-hover:scale-105 transition-transform">
              <FacebookIcon className="w-4 h-4 fill-current" />
            </div>
            <span className="text-[10px] uppercase font-semibold tracking-wider text-cream-100/90">Facebook</span>
          </a>

          {/* Cost Estimator / Quote CTA Button */}
          <a
            href="/lien-he"
            aria-label="Nhận Báo Giá"
            className="flex flex-col items-center justify-center py-1 px-1 bg-luxury-wood text-white rounded shadow-sm hover:bg-luxury-wood/90 transition-colors active:scale-95"
          >
            <Calculator className="w-4 h-4 mb-0.5" />
            <span className="text-[9px] uppercase font-bold tracking-wider leading-tight text-center">Báo Giá</span>
          </a>
        </div>
      </div>
    </>
  );
}
