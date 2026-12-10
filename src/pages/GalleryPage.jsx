import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Calendar,
  Camera,
  Download,
  Eye,
  Images,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import PageTransition from '../components/PageTransition';
import { CuteCameraIllustration } from '../components/Doodles';
import { deleteGalleryItem, getAllGalleryItems } from '../utils/db';
import { usePhotobooth } from '../context/PhotoboothContext';

function formatDateId(iso) {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function GalleryPage() {
  const { addToast, setPrivacyOpen } = usePhotobooth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [previewItem, setPreviewItem] = useState(null);

  const loadItems = async () => {
    setLoading(true);
    try {
      const list = await getAllGalleryItems();
      setItems(list);
    } catch {
      addToast('Gagal membaca galeri lokal.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDownload = (item, format = 'png') => {
    const src = format === 'jpg' && item.jpgDataUrl ? item.jpgDataUrl : item.dataUrl;
    const a = document.createElement('a');
    a.href = src;
    a.download = `margaasih-gallery-${item.id}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    addToast(`Photostrip (${format.toUpperCase()}) diunduh ulang!`, 'success');
  };

  const handleDelete = async (id) => {
    try {
      await deleteGalleryItem(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      if (previewItem?.id === id) setPreviewItem(null);
      addToast('Photostrip dihapus dari galeri lokal.', 'info');
    } catch {
      addToast('Gagal menghapus foto.', 'error');
    }
  };

  return (
    <PageTransition>
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#493D48]/20 bg-[#C5D6F5] px-3.5 py-1 text-xs font-bold text-[#493D48]">
              <Images className="h-3.5 w-3.5" />
              PENYIMPANAN LOKAL (INDEXEDDB)
            </span>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#493D48] dark:text-[#FFF8F3]">
              My Gallery
            </h1>
            <p className="mt-1 text-sm text-[#493D48]/75 dark:text-[#FFF8F3]/75">
              Semua kenangan photostrip tersimpan aman langsung di perangkatmu tanpa server.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-[#493D48]/25 bg-white/80 dark:bg-[#2F242D] px-3.5 py-2.5 text-xs font-bold text-[#493D48] dark:text-[#FFF8F3] cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4 text-[#7CB78F]" />
              <span>Info Privasi</span>
            </button>
            <Link
              to="/layout"
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#493D48] bg-[#FFD9E3] px-4 py-2.5 font-display text-sm font-bold text-[#493D48] shadow-sticker hover:bg-[#EEA6BA]"
            >
              <Camera className="h-4 w-4" />
              <span>Buat Photostrip Baru</span>
            </Link>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="mt-16 text-center text-sm font-bold text-[#493D48]/60 dark:text-[#FFF8F3]/60">
            Memuat galeri lokal...
          </div>
        ) : items.length === 0 ? (
          /* Aesthetic Empty State */
          <div className="mt-10 rounded-[2rem] border-2 border-dashed border-[#493D48]/30 bg-white/85 dark:bg-[#2F242D]/85 p-10 text-center shadow-cute">
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              className="mx-auto flex justify-center"
            >
              <CuteCameraIllustration className="w-32 h-28" />
            </motion.div>
            <h2 className="mt-4 font-display text-2xl font-bold text-[#493D48] dark:text-[#FFF8F3]">
              Belum Ada Kenangan Tersimpan
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#493D48]/70 dark:text-[#FFF8F3]/75">
              Mulai sesi foto pertamamu di Margaasih Photobooth, hias dengan stiker lucu, lalu klik &ldquo;Save to Gallery&rdquo; untuk menyimpannya di sini!
            </p>
            <Link
              to="/layout"
              className="mt-6 inline-flex items-center gap-2 rounded-2xl border-2 border-[#493D48] bg-[#EEA6BA] px-6 py-3 font-display text-base font-bold text-[#493D48] shadow-sticker hover:bg-[#FFD9E3]"
            >
              <Sparkles className="h-5 w-5" />
              <span>Start Photobooth Sekarang</span>
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="group flex flex-col justify-between rounded-3xl border-2 border-[#493D48] bg-white/95 dark:bg-[#2F242D]/95 p-4 shadow-cute"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    className="relative block w-full overflow-hidden rounded-2xl bg-[#FFF8F3] dark:bg-[#231B22] border border-[#493D48]/15 cursor-pointer"
                  >
                    <img
                      src={item.dataUrl}
                      alt={item.caption || 'Photostrip'}
                      className="mx-auto h-64 w-full object-contain p-2 transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-[#493D48]/80 px-2.5 py-1 text-[10px] font-bold text-[#FFF8F3] opacity-0 group-hover:opacity-100 transition-opacity">
                      <Eye className="h-3 w-3" /> Perbesar
                    </span>
                  </button>

                  <div className="mt-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate font-display text-base font-bold text-[#493D48] dark:text-[#FFF8F3]">
                        {item.caption || item.frameName || 'Margaasih Memories'}
                      </h3>
                      <span className="shrink-0 rounded-full bg-[#FFD9E3] px-2.5 py-0.5 text-[10px] font-bold text-[#493D48]">
                        {item.layoutName}
                      </span>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-[#493D48]/65 dark:text-[#FFF8F3]/70">
                      <Calendar className="h-3.5 w-3.5 text-[#EEA6BA]" />
                      <span>{formatDateId(item.createdAt)}</span>
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-[#493D48]/10 pt-3">
                  <button
                    type="button"
                    onClick={() => handleDownload(item, 'png')}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#493D48]/25 bg-[#C5D6F5] py-2 text-xs font-bold text-[#493D48] hover:bg-[#b2c9f2] cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>PNG</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload(item, 'jpg')}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#493D48]/25 bg-[#B9D9C2] py-2 text-xs font-bold text-[#493D48] hover:bg-[#a6ceb2] cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>JPG</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    title="Hapus foto"
                    className="flex items-center justify-center rounded-xl border border-[#493D48]/20 bg-[#FFD9E3] px-3 py-2 text-[#493D48] hover:bg-[#EEA6BA] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Preview Lightbox Modal */}
      <AnimatePresence>
        {previewItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#493D48]/65 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border-2 border-[#493D48] bg-[#FFF8F3] dark:bg-[#2F242D] p-5 shadow-cute"
            >
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="absolute right-4 top-4 rounded-xl p-1.5 text-[#493D48] dark:text-[#FFF8F3] hover:bg-[#FFD9E3]/50 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <img
                src={previewItem.dataUrl}
                alt={previewItem.caption}
                className="mx-auto max-h-[65vh] w-auto rounded-2xl shadow-md"
              />

              <div className="mt-4 text-center">
                <p className="font-display text-lg font-bold text-[#493D48] dark:text-[#FFF8F3]">
                  {previewItem.caption || previewItem.frameName}
                </p>
                <p className="text-xs text-[#493D48]/70 dark:text-[#FFF8F3]/70">
                  {previewItem.layoutName} • {formatDateId(previewItem.createdAt)}
                </p>
              </div>

              <div className="mt-4 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => handleDownload(previewItem, 'png')}
                  className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#493D48] bg-[#FFD9E3] px-5 py-2 text-xs font-bold text-[#493D48] shadow-sticker cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>Download PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(previewItem.id)}
                  className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#493D48]/25 bg-white dark:bg-[#231B22] px-4 py-2 text-xs font-bold text-[#d46f8e] cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Hapus</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
