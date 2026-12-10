import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Camera,
  Home,
  Images,
  Menu,
  Moon,
  Music,
  ShieldCheck,
  Sparkles,
  Stamp,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { usePhotobooth } from '../context/PhotoboothContext';

export default function Navbar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const {
    darkMode,
    setDarkMode,
    muted,
    setMuted,
    bgMusic,
    setBgMusic,
    showWatermark,
    setShowWatermark,
    setPrivacyOpen,
    addToast,
  } = usePhotobooth();

  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/layout', label: 'Photobooth', icon: Camera },
    { to: '/gallery', label: 'My Gallery', icon: Images },
  ];

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    if (path === '/layout') {
      return ['/layout', '/camera', '/editor', '/result'].includes(location.pathname);
    }
    return location.pathname === path;
  };

  const toggleMusic = () => {
    const next = !bgMusic;
    setBgMusic(next);
    if (next && muted) {
      setMuted(false);
    }
    addToast(next ? 'Musik latar pastel diaktifkan ♪' : 'Musik latar dimatikan', 'info');
  };

  const toggleWatermark = () => {
    const next = !showWatermark;
    setShowWatermark(next);
    addToast(
      next ? 'Watermark Margaasih Photobooth aktif' : 'Watermark dinonaktifkan',
      'info'
    );
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b-2 border-[#493D48]/10 dark:border-[#FFD9E3]/15 bg-[#FFF8F3]/85 dark:bg-[#231B22]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand Logo */}
        <Link
          to="/"
          className="group flex items-center gap-2.5 focus:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#493D48] bg-[#FFD9E3] shadow-sticker transition-transform group-hover:-rotate-6">
            <Camera className="h-5 w-5 text-[#493D48]" />
            <Sparkles className="absolute -right-1.5 -top-1.5 h-4 w-4 text-[#EEA6BA] fill-[#FFF0B8]" />
          </div>
          <div className="leading-tight">
            <span className="font-display block text-base sm:text-lg font-bold tracking-tight text-[#493D48] dark:text-[#FFF8F3]">
              MARGAASIH <span className="text-[#d46f8e]">PHOTOBOOTH</span>
            </span>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#493D48]/65 dark:text-[#FFD9E3]/75">
              Kota Margaasih • Bandung
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1.5 rounded-full border-2 border-[#493D48]/15 dark:border-[#FFD9E3]/20 bg-white/75 dark:bg-[#2F242D]/80 p-1 shadow-sm">
          {navItems.map(({ to, label, icon: Icon }) => {
            const active = isActive(to);
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold transition-all ${
                  active
                    ? 'bg-[#FFD9E3] text-[#493D48] border border-[#493D48]/25 shadow-sm'
                    : 'text-[#493D48]/75 dark:text-[#FFF8F3]/80 hover:bg-[#FFD9E3]/40 dark:hover:bg-[#FFD9E3]/15'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={toggleMusic}
            title={bgMusic ? 'Matikan Musik Latar' : 'Nyalakan Musik Latar'}
            className={`hidden sm:flex h-9 w-9 items-center justify-center rounded-xl border-2 transition-all cursor-pointer ${
              bgMusic
                ? 'border-[#493D48] bg-[#B9D9C2] text-[#493D48]'
                : 'border-[#493D48]/15 dark:border-[#FFD9E3]/20 bg-white/80 dark:bg-[#2F242D] text-[#493D48] dark:text-[#FFF8F3] hover:border-[#EEA6BA]'
            }`}
          >
            <Music className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setMuted(!muted);
              addToast(!muted ? 'Suara kamera dibisukan' : 'Suara kamera aktif', 'info');
            }}
            title={muted ? 'Aktifkan Suara' : 'Bisukan Suara'}
            className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#493D48]/15 dark:border-[#FFD9E3]/20 bg-white/80 dark:bg-[#2F242D] text-[#493D48] dark:text-[#FFF8F3] hover:border-[#EEA6BA] transition-all cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4 text-[#d46f8e]" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={toggleWatermark}
            title={showWatermark ? 'Watermark Aktif' : 'Watermark Nonaktif'}
            className={`hidden sm:flex h-9 w-9 items-center justify-center rounded-xl border-2 transition-all cursor-pointer ${
              showWatermark
                ? 'border-[#493D48] bg-[#C5D6F5] text-[#493D48]'
                : 'border-[#493D48]/15 dark:border-[#FFD9E3]/20 bg-white/80 dark:bg-[#2F242D] text-[#493D48]/60 dark:text-[#FFF8F3]/60'
            }`}
          >
            <Stamp className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setDarkMode(!darkMode)}
            title={darkMode ? 'Mode Terang' : 'Mode Gelap'}
            className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#493D48]/15 dark:border-[#FFD9E3]/20 bg-white/80 dark:bg-[#2F242D] text-[#493D48] dark:text-[#FFF0B8] hover:border-[#EEA6BA] transition-all cursor-pointer"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setPrivacyOpen(true)}
            title="Kebijakan Privasi Kamera & Data Lokal"
            className="hidden sm:flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#493D48]/15 dark:border-[#FFD9E3]/20 bg-white/80 dark:bg-[#2F242D] text-[#493D48] dark:text-[#B9D9C2] hover:border-[#EEA6BA] transition-all cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4" />
          </button>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
            className="flex md:hidden h-9 w-9 items-center justify-center rounded-xl border-2 border-[#493D48]/20 dark:border-[#FFD9E3]/20 bg-[#FFD9E3]/60 dark:bg-[#2F242D] text-[#493D48] dark:text-[#FFF8F3]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#493D48]/10 dark:border-[#FFD9E3]/10 bg-[#FFF8F3] dark:bg-[#231B22] px-4 pb-4 pt-2 space-y-2">
          <div className="flex flex-col gap-1.5">
            {navItems.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold ${
                  isActive(to)
                    ? 'bg-[#FFD9E3] text-[#493D48]'
                    : 'text-[#493D48] dark:text-[#FFF8F3] hover:bg-[#FFD9E3]/30'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 pt-2 border-t border-[#493D48]/10 dark:border-[#FFD9E3]/10">
            <button
              type="button"
              onClick={toggleMusic}
              className="flex items-center gap-1.5 rounded-xl border border-[#493D48]/20 px-3 py-1.5 text-xs font-semibold bg-white/80 dark:bg-[#2F242D]"
            >
              <Music className="h-3.5 w-3.5" />
              {bgMusic ? 'Musik: ON' : 'Musik: OFF'}
            </button>
            <button
              type="button"
              onClick={toggleWatermark}
              className="flex items-center gap-1.5 rounded-xl border border-[#493D48]/20 px-3 py-1.5 text-xs font-semibold bg-white/80 dark:bg-[#2F242D]"
            >
              <Stamp className="h-3.5 w-3.5" />
              {showWatermark ? 'Watermark: ON' : 'Watermark: OFF'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPrivacyOpen(true);
                setMobileOpen(false);
              }}
              className="flex items-center gap-1.5 rounded-xl border border-[#493D48]/20 px-3 py-1.5 text-xs font-semibold bg-white/80 dark:bg-[#2F242D]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Privasi Lokal
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
