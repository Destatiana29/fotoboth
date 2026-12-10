import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import SessionStepper from '../components/SessionStepper';
import LayoutPreviewThumb from '../components/LayoutPreviewThumb';
import { PHOTO_LAYOUTS } from '../data/layouts';
import { usePhotobooth } from '../context/PhotoboothContext';

export default function SelectLayoutPage() {
  const navigate = useNavigate();
  const {
    selectedLayoutId,
    setSelectedLayoutId,
    setPhotos,
    applyFrameTemplate,
    updateEditor,
    addToast,
  } = usePhotobooth();

  const handleChoose = (layoutId) => {
    setSelectedLayoutId(layoutId);
    setPhotos([]);
    if (layoutId === 'newspaper') {
      applyFrameTemplate('vintage-newspaper');
      updateEditor({ filterId: 'bw', textFont: 'Caveat' }, false);
    }
  };

  const handleContinue = () => {
    const chosen = PHOTO_LAYOUTS.find((l) => l.id === selectedLayoutId) || PHOTO_LAYOUTS[0];
    addToast(`Layout "${chosen.name}" dipilih (${chosen.photoCount} foto)`, 'success');
    navigate('/camera');
  };

  return (
    <PageTransition>
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <SessionStepper currentStep="layout" />

        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#493D48]/20 bg-[#FFD9E3] px-3.5 py-1 text-xs font-bold text-[#493D48]">
            <Sparkles className="h-3.5 w-3.5" />
            LANGKAH 1
          </span>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#493D48] dark:text-[#FFF8F3]">
            Pilih Layout Photostrip Kamu
          </h1>
          <p className="mt-1.5 text-sm text-[#493D48]/75 dark:text-[#FFF8F3]/75">
            Tentukan jumlah pose dan bentuk bingkai sebelum masuk ke bilik kamera.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PHOTO_LAYOUTS.map((layout, idx) => {
            const isSelected = selectedLayoutId === layout.id;
            return (
              <motion.button
                key={layout.id}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                onClick={() => handleChoose(layout.id)}
                onDoubleClick={() => {
                  handleChoose(layout.id);
                  navigate('/camera');
                }}
                className={`group relative flex flex-col justify-between rounded-3xl border-2 p-4 text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#493D48] bg-[#FFD9E3]/70 dark:bg-[#4b3242] shadow-sticker -translate-y-1'
                    : 'border-[#493D48]/20 dark:border-[#FFD9E3]/20 bg-white/90 dark:bg-[#2F242D]/90 hover:border-[#EEA6BA] hover:-translate-y-0.5 shadow-sm'
                }`}
              >
                {/* Top badge & check */}
                <div className="flex w-full items-center justify-between mb-3">
                  <span className="rounded-full border border-[#493D48]/20 bg-[#FFF8F3] px-2.5 py-0.5 text-[10px] font-bold text-[#493D48]">
                    {layout.badge}
                  </span>
                  <div
                    className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all ${
                      isSelected
                        ? 'border-[#493D48] bg-[#B9D9C2] text-[#493D48]'
                        : 'border-[#493D48]/20 bg-transparent text-transparent'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </div>
                </div>

                {/* Visual layout thumb */}
                <LayoutPreviewThumb layout={layout} selected={isSelected} />

                <div className="mt-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-[#493D48] dark:text-[#FFF8F3]">
                      {layout.name}
                    </h2>
                    <span className="rounded-lg bg-[#C5D6F5]/80 px-2 py-0.5 text-[11px] font-bold text-[#493D48]">
                      {layout.photoCount} Foto
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-[#493D48]/70 dark:text-[#FFF8F3]/75 leading-relaxed">
                    {layout.description}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Navigation Footer */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-[#493D48]/15 dark:border-[#FFD9E3]/15 bg-white/85 dark:bg-[#2F242D]/85 p-4 shadow-sm">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#493D48]/25 bg-[#FFF8F3] dark:bg-[#231B22] px-4 py-2.5 text-sm font-bold text-[#493D48] dark:text-[#FFF8F3] hover:border-[#493D48] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali</span>
          </button>

          <button
            type="button"
            onClick={handleContinue}
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#493D48] bg-[#EEA6BA] px-6 py-2.5 font-display text-base font-bold text-[#493D48] shadow-sticker hover:bg-[#FFD9E3] transition-colors cursor-pointer"
          >
            <span>Buka Kamera &amp; Mulai Foto</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </PageTransition>
  );
}
