'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Trang chủ', href: '/' },
    { name: 'Giới thiệu', href: '/gioi-thieu' },
    { name: 'Dự án', href: '/du-an' },
    { name: 'Dịch vụ', href: '/dich-vu' },
    { name: 'Quy trình', href: '/#quy-trinh' },
    { name: 'Bảng giá', href: '/#bang-gia' },
    { name: 'Bài viết', href: '/bai-viet' },
    { name: 'Liên hệ', href: '/lien-he' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled
          ? 'bg-cream-100/90 backdrop-blur-md py-4 border-b border-luxury-border/50 shadow-sm'
          : 'bg-transparent py-7'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
        {/* Logo Brand */}
        <Link href="/" className="group flex items-center gap-3">
          <div className="h-10 w-auto overflow-hidden flex items-center justify-center">
            <img
              src="/imgs/logoIco.png"
              alt="Trần Hiển Interior Design"
              className="h-10 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-serif text-xl tracking-wider uppercase font-semibold text-luxury-dark">
              TRẦN HIỂN
            </span>
            <span className="text-[10px] tracking-[0.2em] uppercase text-luxury-muted -mt-1 font-medium">
              INTERIOR DESIGN
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-7">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-xs uppercase tracking-[0.16em] font-medium text-luxury-dark hover:text-luxury-wood transition-colors duration-200"
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Call to Action Button */}
        <div className="hidden md:flex items-center gap-4">
          <Link
            href="/lien-he"
            className="group relative inline-flex items-center gap-2 px-5 py-2.5 border border-luxury-dark text-xs uppercase tracking-widest font-semibold text-luxury-dark overflow-hidden transition-all duration-300 hover:text-white hover:border-luxury-wood"
          >
            <span className="absolute inset-0 bg-luxury-wood translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out -z-10" />
            <span>Tư vấn ngay</span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
          <Link
            href="/admin/login"
            className="text-[11px] uppercase tracking-widest text-luxury-muted hover:text-luxury-dark transition-colors font-mono font-semibold"
          >
            Admin
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 text-luxury-dark hover:text-luxury-wood focus:outline-none"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-cream-100 border-b border-luxury-border px-6 py-6"
          >
            <div className="flex flex-col gap-3">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm uppercase tracking-wider font-medium text-luxury-dark hover:text-luxury-wood py-2 border-b border-luxury-border/30"
                >
                  {link.name}
                </Link>
              ))}
              <Link
                href="/lien-he"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-2 text-center py-3 bg-luxury-wood text-white text-xs uppercase tracking-widest font-semibold"
              >
                Nhận Báo Giá & Tư Vấn
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
