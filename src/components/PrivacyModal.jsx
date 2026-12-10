import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Camera, Database, Lock, ShieldCheck, X } from 'lucide-react';
import { usePhotobooth } from '../context/PhotoboothContext';

export default function PrivacyModal() {
  const { privacyOpen, setPrivacyOpen } = usePhotobooth();

  return (
    <AnimatePresence>
      {privacyOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#493D48]/50 p-4 backdrop-blur-sm"
          onClick={() => setPrivacyOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-3xl border-2 border-[#493D48] bg-[#FFF8F3] dark:bg-[#2F242D] p-6 shadow-cute"
          >
            <button
              type="button"
              onClick={() => setPrivacyOpen(false)}
              className="absolute right-4 top-4 rounded-xl p-1.5 text-[#493D48]/70 hover:bg-[#FFD9E3]/50 dark:text-[#FFF8F3]/70 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#493D48] bg-[#B9D9C2]">
                <ShieldCheck className="h-6 w-6 text-[#493D48]" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#493D48] dark:text-[#FFF8F3]">
                  Privacy Notice
                </h2>
                <p className="text-xs font-medium text-[#493D48]/70 dark:text-[#FFD9E3]/80">
                  Margaasih Photobooth • 100% Client-Side
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-3 text-sm text-[#493D48]/85 dark:text-[#FFF8F3]/85">
              <div className="flex gap-3 rounded-2xl border border-[#493D48]/15 bg-white/75 dark:bg-[#231B22]/70 p-3.5">
                <Camera className="h-5 w-5 shrink-0 text-[#EEA6BA] mt-0.5" />
                <div>
                  <p className="font-bold">Akses Kamera Aman</p>
                  <p className="text-xs mt-0.5 leading-relaxed opacity-85">
                    Video kamera hanya diproses secara real-time di browser Anda menggunakan MediaDevices API dan Canvas API. Kamera otomatis mati saat Anda meninggalkan halaman sesi foto.
                  </p>
                </div>
              </div>

              <div className="flex gap-3 rounded-2xl border border-[#493D48]/15 bg-white/75 dark:bg-[#231B22]/70 p-3.5">
                <Database className="h-5 w-5 shrink-0 text-[#8FB0EC] mt-0.5" />
                <div>
                  <p className="font-bold">Penyimpanan Lokal (IndexedDB)</p>
                  <p className="text-xs mt-0.5 leading-relaxed opacity-85">
                    Hasil photostrip yang Anda simpan ke My Gallery hanya tersimpan di penyimpanan IndexedDB perangkat Anda sendiri.
                  </p>
                </div>
              </div>

              <div className="flex gap-3 rounded-2xl border border-[#493D48]/15 bg-white/75 dark:bg-[#231B22]/70 p-3.5">
                <Lock className="h-5 w-5 shrink-0 text-[#7CB78F] mt-0.5" />
                <div>
                  <p className="font-bold">Tanpa Server & Tanpa Upload</p>
                  <p className="text-xs mt-0.5 leading-relaxed opacity-85">
                    Website ini tidak memiliki backend maupun database server. Foto Anda tidak pernah dikirim atau diunggah ke server eksternal mana pun.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setPrivacyOpen(false)}
                className="rounded-2xl border-2 border-[#493D48] bg-[#FFD9E3] px-5 py-2 text-sm font-bold text-[#493D48] shadow-sticker hover:bg-[#EEA6BA] transition-colors cursor-pointer"
              >
                Mengerti, Lanjutkan!
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
