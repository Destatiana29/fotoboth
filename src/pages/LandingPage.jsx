import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Camera,
  Heart,
  Images,
  LayoutGrid,
  MapPin,
  Palette,
  Sparkles,
  Download,
  Wand2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import PageTransition from '../components/PageTransition';
import { CuteCameraIllustration } from '../components/Doodles';
import { FRAME_TEMPLATES } from '../data/frames';
import { usePhotobooth } from '../context/PhotoboothContext';
import { assetUrl } from '../utils/assetUrl';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Pilih Layout',
    desc: 'Pilih dari 8 gaya strip Korea, Polaroid, hingga grid aesthetic.',
    icon: LayoutGrid,
    bg: 'bg-[#FFD9E3]',
  },
  {
    step: '02',
    title: 'Pose & Jepret',
    desc: 'Gunakan webcam/kamera HP dengan countdown otomatis atau unggah foto.',
    icon: Camera,
    bg: 'bg-[#C5D6F5]',
  },
  {
    step: '03',
    title: 'Hias & Filter',
    desc: 'Pilih 12 filter pastel, 15 template frame, teks, dan 49 stiker lucu.',
    icon: Wand2,
    bg: 'bg-[#B9D9C2]',
  },
  {
    step: '04',
    title: 'Simpan & Bagikan',
    desc: 'Unduh PNG/JPG resolusi tinggi atau simpan aman ke My Gallery lokal.',
    icon: Download,
    bg: 'bg-[#FFF0B8]',
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { startFreshSession, applyFrameTemplate, setPrivacyOpen } = usePhotobooth();

  const handleStart = () => {
    startFreshSession('newspaper');
    navigate('/layout');
  };

  const handleStartNewspaperDirect = () => {
    startFreshSession('newspaper');
    navigate('/camera');
  };

  const handleSelectFrameFromPreview = (frameId) => {
    startFreshSession(frameId === 'vintage-newspaper' ? 'newspaper' : '4-cuts');
    applyFrameTemplate(frameId);
    navigate('/layout');
  };

  return (
    <PageTransition>
      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-6 pb-10 sm:px-6 lg:pt-10">
        {/* Hero Section */}
        <section className="relative overflow-hidden rounded-[2rem] border-2 border-[#493D48] bg-[#FFF8F3]/95 dark:bg-[#2F242D]/95 p-6 sm:p-10 lg:p-12 shadow-cute">
          {/* Decorative corner washi tape */}
          <div className="washi-tape pointer-events-none absolute -left-8 top-6 h-7 w-36 -rotate-12 border border-[#493D48]/15" />
          <div className="washi-tape pointer-events-none absolute -right-8 bottom-8 h-7 w-36 -rotate-12 border border-[#493D48]/15" />

          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-7 text-center lg:text-left">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#493D48] bg-[#FFD9E3] px-4 py-1.5 text-xs font-bold text-[#493D48] shadow-sticker"
              >
                <MapPin className="h-3.5 w-3.5 text-[#493D48]" />
                <span>Kota Margaasih, Bandung • Korean Scrapbook Studio</span>
                <Sparkles className="h-3.5 w-3.5 text-[#493D48]" />
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 }}
                className="mt-5 font-display text-4xl font-bold leading-[1.12] tracking-tight text-[#493D48] dark:text-[#FFF8F3] sm:text-5xl lg:text-6xl"
              >
                Capture Your{' '}
                <span className="relative inline-block">
                  <span className="relative z-10 text-[#d46f8e]">Little Moments</span>
                  <span className="absolute bottom-1 left-0 right-0 h-3 -rotate-1 rounded-full bg-[#FFD9E3]/80 dark:bg-[#EEA6BA]/30 z-0" />
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18 }}
                className="mt-4 font-poppins text-base sm:text-lg font-medium text-[#493D48]/80 dark:text-[#FFF8F3]/80 max-w-xl mx-auto lg:mx-0"
              >
                Make memories, one picture at a time. Abadikan senyum manismu dengan konsep Korean Photobooth retro-pastel langsung dari browser, gratis &amp; 100% privat.
              </motion.p>

              {/* CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.24 }}
                className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3.5"
              >
                <button
                  type="button"
                  onClick={handleStart}
                  className="group inline-flex items-center gap-2.5 rounded-2xl border-2 border-[#493D48] bg-[#EEA6BA] px-7 py-3.5 font-display text-base sm:text-lg font-bold text-[#493D48] shadow-sticker transition-all hover:-translate-y-0.5 hover:bg-[#FFD9E3] active:translate-y-0 cursor-pointer"
                >
                  <Camera className="h-5 w-5 transition-transform group-hover:rotate-12" />
                  <span>Start Photobooth</span>
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </button>

                <button
                  type="button"
                  onClick={handleStartNewspaperDirect}
                  className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#493D48] bg-[#EFE8DA] px-5 py-3.5 font-display text-base font-bold text-[#1E1B18] shadow-sticker transition-all hover:-translate-y-0.5 hover:bg-[#e5dbc7] cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Foto Koran</span>
                </button>

                <Link
                  to="/gallery"
                  className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#493D48] bg-[#C5D6F5] px-5 py-3.5 font-display text-base font-bold text-[#493D48] shadow-sticker transition-all hover:-translate-y-0.5 hover:bg-[#d7e3f9]"
                >
                  <Images className="h-5 w-5" />
                  <span>My Gallery</span>
                </Link>
              </motion.div>

              {/* Trust / Privacy pill */}
              <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs font-semibold text-[#493D48]/70 dark:text-[#FFF8F3]/70">
                <button
                  type="button"
                  onClick={() => setPrivacyOpen(true)}
                  className="inline-flex items-center gap-1.5 hover:text-[#d46f8e] cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4 text-[#7CB78F]" />
                  <span>Tanpa Server • Foto Tersimpan Lokal</span>
                </button>
                <span className="inline-flex items-center gap-1.5">
                  <Heart className="h-4 w-4 fill-[#EEA6BA] text-[#EEA6BA]" />
                  <span>Tema Kreatif Margaasih, Bandung</span>
                </span>
              </div>
            </div>

            {/* Right Visual: Newspaper Photobox Preview (MARGAASIH KAB BANDUNG) */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <div className="relative flex items-center justify-center">
                {/* Floating Camera */}
                <motion.div
                  animate={{ y: [0, -10, 0], rotate: [-4, 2, -4] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -left-10 -bottom-5 z-20 hidden sm:block"
                >
                  <CuteCameraIllustration className="w-24 h-20 drop-shadow-md" />
                </motion.div>

                {/* Cute Ribbon Bow on top-left corner like newspaper photobox */}
                <motion.img
                  src={assetUrl('/stickers/ribbon-pink.svg')}
                  alt="Ribbon sticker"
                  animate={{ rotate: [-14, -8, -14], scale: [1, 1.05, 1] }}
                  transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -left-5 -top-6 z-20 w-16 h-16 drop-shadow"
                />
                <motion.img
                  src={assetUrl('/stickers/bdg-margaasih.svg')}
                  alt="Margaasih sticker"
                  animate={{ rotate: [6, 12, 6], y: [0, 5, 0] }}
                  transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -right-7 -bottom-4 z-20 w-22 h-22 drop-shadow"
                />

                {/* Back Stacked Newspaper Sheet */}
                <div className="absolute -left-3 top-3 h-full w-72 sm:w-80 -rotate-3 rounded-xl border border-[#1E1B18]/40 bg-[#E4DAC6] shadow-md" />

                {/* Interactive Newspaper Photobox Card */}
                <motion.div
                  onClick={handleStartNewspaperDirect}
                  initial={{ rotate: 1.5, scale: 0.97 }}
                  whileHover={{ rotate: 0, scale: 1.02 }}
                  transition={{ type: 'spring', stiffness: 240, damping: 18 }}
                  title="Klik untuk langsung buat Foto Koran MARGAASIH KAB BANDUNG"
                  className="relative z-10 w-72 sm:w-80 cursor-pointer rounded-xl border-2 border-[#1E1B18] bg-[#EFE8DA] p-3 text-[#1E1B18] shadow-cute"
                >
                  {/* Top Masthead Header */}
                  <div className="relative border-t border-b-2 border-[#1E1B18] py-1 text-center">
                    <span className="font-serif text-[9px] font-bold tracking-wider uppercase">
                      Margaasih Photobooth
                    </span>
                    <span className="absolute right-0 -top-1 rounded-full bg-[#1E1B18] px-2 py-0.5 font-hand text-[9px] font-bold text-[#EFE8DA] -rotate-6">
                      Special Edition
                    </span>
                  </div>

                  {/* Giant Headline */}
                  <div className="mt-1 text-center">
                    <h2 className="font-serif text-[19px] sm:text-[21px] font-bold leading-none tracking-tight text-[#1E1B18]">
                      MARGAASIH KAB BANDUNG
                    </h2>
                    <p className="font-hand text-xs font-bold text-[#1E1B18]/75 -mt-0.5">
                      Memories in Black &amp; White
                    </p>
                  </div>

                  {/* Hero Monochrome Photo */}
                  <div className="mt-1.5 relative aspect-[4/3] w-full overflow-hidden border border-[#1E1B18] bg-gradient-to-br from-[#e2dcd0] via-[#cfc8ba] to-[#b5aea0]">
                    <div className="flex h-full w-full items-center justify-center gap-3 grayscale contrast-125">
                      <img src={assetUrl('/stickers/animal-bunny.svg')} alt="Pose 1" className="h-20 w-20 object-contain drop-shadow" />
                      <img src={assetUrl('/stickers/emoji-cool.svg')} alt="Pose 2" className="h-18 w-18 object-contain drop-shadow" />
                    </div>
                    <span className="absolute bottom-1.5 right-1.5 bg-[#1E1B18]/80 px-2 py-0.5 text-[8px] font-bold tracking-wider text-[#EFE8DA]">
                      TAP TO SNAP ●
                    </span>
                  </div>

                  {/* Black Ticker Bar */}
                  <div className="mt-1.5 flex items-center justify-between bg-[#1E1B18] px-2 py-1 text-[8px] font-bold tracking-wider text-[#EFE8DA]">
                    <span>PAGE NO. 1</span>
                    <span>↘ ABOUT LIFE ↙</span>
                    <span>KAB. BANDUNG</span>
                  </div>

                  {/* Lower 2-Column Editorial Grid */}
                  <div className="mt-2 grid grid-cols-2 gap-2 text-left">
                    {/* Left Col */}
                    <div className="border-r border-[#1E1B18]/40 pr-2">
                      <p className="font-serif text-[8px] font-bold leading-tight">
                        The Little Moments: Stories of Margaasih
                      </p>
                      <div className="mt-1 aspect-[4/3] w-full border border-[#1E1B18] bg-[#d6cfc1] flex items-center justify-center grayscale">
                        <img src={assetUrl('/stickers/friend-peace.svg')} alt="Pose 2" className="h-11 w-11 object-contain" />
                      </div>
                      <p className="mt-1 font-hand text-[11px] font-bold leading-none text-[#1E1B18]">
                        Margaasih Kab Bandung
                      </p>
                    </div>

                    {/* Right Col */}
                    <div className="flex flex-col justify-between">
                      <div>
                        <div className="border border-[#1E1B18] px-1 py-0.5 text-center text-[6.5px] font-bold tracking-tight">
                          DON&apos;T MISS OUT &amp; STAY UPDATE
                        </div>
                        <p className="mt-1 font-serif text-[9px] font-bold leading-tight">
                          VINTAGE SOUL, MODERN GOALS
                        </p>
                        <p className="mt-0.5 text-[6px] leading-snug text-[#1E1B18]/80">
                          Abadikan momen spesial di Margaasih Kab. Bandung dalam gaya koran retro klasik.
                        </p>
                      </div>
                      <div className="mt-1 border-t border-[#1E1B18]/40 pt-1">
                        <p className="font-serif text-[7px] font-bold uppercase tracking-tight">
                          Stories Worth Keeping
                        </p>
                        <p className="mt-0.5 text-[5.5px] leading-snug text-[#1E1B18]/75">
                          Setiap senyum kecil hari ini menjadi cerita paling hangat di masa depan.
                        </p>
                        <div className="mt-1 border border-[#1E1B18] px-1 py-0.5 text-center font-serif text-[6px] italic font-semibold">
                          “Capture Your Little Moments”
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="mt-14">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C5D6F5]/70 px-3.5 py-1 text-xs font-bold text-[#493D48]">
              <Sparkles className="h-3.5 w-3.5" />
              CARA KERJA
            </span>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#493D48] dark:text-[#FFF8F3]">
              4 Langkah Mudah Bikin Photostrip Lucu
            </h2>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.06 }}
                  className="group relative rounded-3xl border-2 border-[#493D48] bg-white/90 dark:bg-[#2F242D]/90 p-5 shadow-cute transition-transform hover:-translate-y-1"
                >
                  <div className="flex items-center justify-between">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#493D48] ${item.bg}`}>
                      <Icon className="h-6 w-6 text-[#493D48]" />
                    </div>
                    <span className="font-display text-2xl font-bold text-[#493D48]/20 dark:text-[#FFD9E3]/25">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-[#493D48] dark:text-[#FFF8F3]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#493D48]/75 dark:text-[#FFF8F3]/75">
                    {item.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Frame Collection Preview */}
        <section className="mt-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B9D9C2]/80 px-3.5 py-1 text-xs font-bold text-[#493D48]">
                <Palette className="h-3.5 w-3.5" />
                KOLEKSI FRAME
              </span>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#493D48] dark:text-[#FFF8F3]">
                15 Template Frame Aesthetic
              </h2>
              <p className="mt-1 text-sm text-[#493D48]/75 dark:text-[#FFF8F3]/75">
                Dari Margaasih Edition hingga Vintage Newspaper — pilih dan kustomisasi warna sesukamu!
              </p>
            </div>
            <button
              type="button"
              onClick={handleStart}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-xl border-2 border-[#493D48] bg-[#FFD9E3] px-4 py-2 text-xs font-bold text-[#493D48] shadow-sticker hover:bg-[#EEA6BA] transition-colors cursor-pointer"
            >
              <span>Coba Semua Frame</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
            {FRAME_TEMPLATES.slice(0, 10).map((frame) => (
              <button
                key={frame.id}
                type="button"
                onClick={() => handleSelectFrameFromPreview(frame.id)}
                className="group flex flex-col items-center rounded-3xl border-2 border-[#493D48]/80 bg-white/90 dark:bg-[#2F242D]/90 p-3.5 text-center shadow-sm transition-all hover:-translate-y-1 hover:shadow-sticker cursor-pointer"
              >
                <div
                  className="flex w-full aspect-[3/4] flex-col justify-between rounded-2xl border-2 border-[#493D48]/25 p-2.5"
                  style={{ backgroundColor: frame.defaultFrameColor }}
                >
                  <span
                    className="truncate text-[9px] font-bold tracking-wide"
                    style={{ color: frame.defaultTextColor }}
                  >
                    {frame.headerText}
                  </span>
                  <div className="my-1.5 grid flex-1 gap-1.5">
                    <div className="rounded-lg bg-white/80 border border-[#493D48]/15" />
                    <div className="rounded-lg bg-white/80 border border-[#493D48]/15" />
                  </div>
                  <span
                    className="truncate text-[8px] font-semibold opacity-80"
                    style={{ color: frame.defaultTextColor }}
                  >
                    {frame.footerText}
                  </span>
                </div>
                <span className="mt-2.5 font-display text-xs sm:text-sm font-bold text-[#493D48] dark:text-[#FFF8F3] group-hover:text-[#d46f8e]">
                  {frame.name}
                </span>
                <span className="mt-0.5 rounded-full bg-[#FFD9E3]/60 px-2 py-0.5 text-[10px] font-semibold text-[#493D48]">
                  {frame.badge}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
