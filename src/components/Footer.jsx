import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShieldCheck, Sparkles } from 'lucide-react';
import { usePhotobooth } from '../context/PhotoboothContext';

export default function Footer() {
  const { setPrivacyOpen } = usePhotobooth();

  return (
    <footer className="no-print relative z-10 mt-16 border-t-2 border-[#493D48]/10 dark:border-[#FFD9E3]/10 bg-[#FFF8F3]/90 dark:bg-[#231B22]/90">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2 font-display text-base font-bold text-[#493D48] dark:text-[#FFF8F3]">
              <Sparkles className="h-4 w-4 text-[#EEA6BA]" />
              MARGAASIH PHOTOBOOTH
            </div>
            <p className="mt-1 text-xs text-[#493D48]/70 dark:text-[#FFF8F3]/65">
              Studio photobooth online bertema kreatif Kota Margaasih, Bandung — bukan situs resmi pemerintah.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-[#493D48]/80 dark:text-[#FFF8F3]/80">
            <Link to="/layout" className="hover:text-[#d46f8e] transition-colors">
              Mulai Foto
            </Link>
            <Link to="/gallery" className="hover:text-[#d46f8e] transition-colors">
              My Gallery
            </Link>
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              className="inline-flex items-center gap-1 hover:text-[#d46f8e] transition-colors cursor-pointer"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Privacy Notice
            </button>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-center gap-1.5 border-t border-[#493D48]/10 dark:border-[#FFD9E3]/10 pt-5 text-xs font-semibold text-[#493D48]/75 dark:text-[#FFD9E3]/80">
          <span>Made with</span>
          <Heart className="h-3.5 w-3.5 fill-[#EEA6BA] text-[#EEA6BA]" />
          <span>in Margaasih, Bandung</span>
        </div>
      </div>
    </footer>
  );
}
