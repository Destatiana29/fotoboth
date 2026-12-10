import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  BookmarkCheck,
  BookmarkPlus,
  Camera,
  Download,
  FileImage,
  Images,
  Printer,
  Share2,
  Sparkles,
  Wand2,
} from 'lucide-react';
import PageTransition from '../components/PageTransition';
import SessionStepper from '../components/SessionStepper';
import LoadingOverlay from '../components/LoadingOverlay';
import { usePhotobooth } from '../context/PhotoboothContext';
import { getLayoutById } from '../data/layouts';
import { getFrameById } from '../data/frames';
import { exportSingleFilteredPhoto, renderPhotostripCanvas } from '../utils/canvasEngine';
import { savePhotostripToGallery } from '../utils/db';

function triggerDownload(dataUrl, filename) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export default function ResultPage() {
  const navigate = useNavigate();
  const {
    selectedLayoutId,
    photos,
    editorState,
    showWatermark,
    resultImages,
    setResultImages,
    startFreshSession,
    addToast,
  } = usePhotobooth();

  const layout = getLayoutById(selectedLayoutId);
  const frame = getFrameById(editorState.frameId);

  const [isPreparing, setIsPreparing] = useState(false);
  const [savedId, setSavedId] = useState(null);
  const [downloadingSingle, setDownloadingSingle] = useState(false);

  // Fire celebratory pastel confetti on mount when result is ready
  useEffect(() => {
    if (resultImages.png) {
      confetti({
        particleCount: 70,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FFD9E3', '#EEA6BA', '#C5D6F5', '#B9D9C2', '#FFF0B8'],
      });
    }
  }, [resultImages.png]);

  // If user arrives at /result without resultImages (e.g. reload) but has photos, re-render automatically
  useEffect(() => {
    if (!photos || photos.length === 0) {
      navigate('/layout');
      return;
    }
    if (!resultImages.png) {
      setIsPreparing(true);
      renderPhotostripCanvas({
        layoutId: selectedLayoutId,
        photos,
        filterId: editorState.filterId,
        adjustments: editorState.adjustments,
        frameId: editorState.frameId,
        frameColor: editorState.frameColor,
        bgColor: editorState.bgColor,
        customText: editorState.customText,
        textFont: editorState.textFont,
        textColor: editorState.textColor,
        showDateTime: editorState.showDateTime,
        showWatermark,
        photoPositions: editorState.photoPositions,
        stickers: editorState.stickers,
        includeStickers: true,
        scale: 1,
      })
        .then((canvas) => {
          setResultImages({
            png: canvas.toDataURL('image/png'),
            jpg: canvas.toDataURL('image/jpeg', 0.95),
          });
        })
        .catch(() => {
          addToast('Gagal memuat hasil photostrip.', 'error');
        })
        .finally(() => setIsPreparing(false));
    }
  }, [
    photos,
    resultImages.png,
    selectedLayoutId,
    editorState,
    showWatermark,
    setResultImages,
    navigate,
    addToast,
  ]);

  const timestampSlug = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');

  const handleDownloadPng = () => {
    if (!resultImages.png) return;
    triggerDownload(resultImages.png, `margaasih-photobooth-${timestampSlug}.png`);
    addToast('PNG resolusi tinggi berhasil diunduh!', 'success');
  };

  const handleDownloadJpg = () => {
    if (!resultImages.jpg) return;
    triggerDownload(resultImages.jpg, `margaasih-photobooth-${timestampSlug}.jpg`);
    addToast('JPG berhasil diunduh!', 'success');
  };

  const handleDownloadSinglePhotos = async () => {
    if (!photos || photos.length === 0 || downloadingSingle) return;
    setDownloadingSingle(true);
    try {
      for (let i = 0; i < photos.length; i++) {
        const filteredUrl = await exportSingleFilteredPhoto(
          photos[i],
          editorState.filterId,
          editorState.adjustments
        );
        triggerDownload(filteredUrl, `margaasih-pose-${i + 1}-${timestampSlug}.png`);
        await new Promise((r) => window.setTimeout(r, 220));
      }
      addToast(`${photos.length} foto satuan berfilter berhasil diunduh!`, 'success');
    } catch {
      addToast('Gagal mengunduh foto satuan.', 'error');
    } finally {
      setDownloadingSingle(false);
    }
  };

  const handleSaveToGallery = async () => {
    if (!resultImages.png || savedId) return;
    try {
      const saved = await savePhotostripToGallery({
        layoutId: layout.id,
        layoutName: layout.name,
        frameId: frame.id,
        frameName: frame.name,
        dataUrl: resultImages.png,
        jpgDataUrl: resultImages.jpg,
        caption: editorState.customText || frame.headerText,
        photoCount: photos.length,
      });
      setSavedId(saved.id);
      addToast('Berhasil disimpan ke My Gallery lokal!', 'success');
    } catch {
      addToast('Gagal menyimpan ke IndexedDB perangkat.', 'error');
    }
  };

  const handleShare = async () => {
    if (!resultImages.png) return;
    if (!navigator.share) {
      addToast('Web Share API tidak didukung browser ini. Silakan unduh PNG/JPG.', 'info');
      return;
    }
    try {
      const res = await fetch(resultImages.png);
      const blob = await res.blob();
      const file = new File([blob], `margaasih-photobooth-${timestampSlug}.png`, {
        type: 'image/png',
      });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'Margaasih Photobooth',
          text: 'Lihat hasil photostrip lucuku dari Margaasih Photobooth, Bandung! ♡',
          files: [file],
        });
      } else {
        await navigator.share({
          title: 'Margaasih Photobooth',
          text: 'Abadikan momen manismu di Margaasih Photobooth!',
          url: window.location.origin,
        });
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        addToast('Gagal membagikan foto. Coba unduh langsung.', 'error');
      }
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleTakeAnother = () => {
    startFreshSession(selectedLayoutId);
    navigate('/layout');
  };

  return (
    <PageTransition>
      {isPreparing && <LoadingOverlay label="Menyiapkan hasil photostrip..." />}

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <SessionStepper currentStep="result" />

        <div className="no-print text-center mb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#493D48]/20 bg-[#B9D9C2] px-3.5 py-1 text-xs font-bold text-[#493D48]">
            <Sparkles className="h-3.5 w-3.5" />
            SELESAI!
          </span>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#493D48] dark:text-[#FFF8F3]">
            Photostrip Kamu Sudah Siap! ♡
          </h1>
          <p className="mt-1 text-sm text-[#493D48]/75 dark:text-[#FFF8F3]/75">
            Unduh dalam resolusi tinggi, cetak, bagikan, atau simpan ke My Gallery lokal.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Preview Column (also visible in print!) */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="rounded-[2rem] border-2 border-[#493D48] bg-white/90 dark:bg-[#2F242D]/90 p-5 sm:p-7 shadow-cute">
              {resultImages.png ? (
                <img
                  src={resultImages.png}
                  alt="Hasil Photostrip Margaasih"
                  className="mx-auto max-h-[640px] w-auto rounded-2xl shadow-lg border border-[#493D48]/15"
                />
              ) : (
                <div className="flex h-96 w-64 items-center justify-center rounded-2xl bg-[#FFF8F3] text-sm font-bold text-[#493D48]/50">
                  Memuat preview...
                </div>
              )}
            </div>
          </div>

          {/* Actions Column */}
          <div className="no-print lg:col-span-6 space-y-4">
            <div className="rounded-[2rem] border-2 border-[#493D48] bg-white/95 dark:bg-[#2F242D]/95 p-5 sm:p-6 shadow-cute space-y-4">
              <h2 className="font-display text-xl font-bold text-[#493D48] dark:text-[#FFF8F3]">
                Simpan &amp; Bagikan
              </h2>

              {/* Primary Downloads */}
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  disabled={!resultImages.png}
                  className="flex items-center justify-center gap-2 rounded-2xl border-2 border-[#493D48] bg-[#EEA6BA] px-4 py-3.5 font-display text-sm sm:text-base font-bold text-[#493D48] shadow-sticker hover:bg-[#FFD9E3] transition-all cursor-pointer"
                >
                  <Download className="h-5 w-5" />
                  <span>Download PNG HD</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadJpg}
                  disabled={!resultImages.jpg}
                  className="flex items-center justify-center gap-2 rounded-2xl border-2 border-[#493D48] bg-[#C5D6F5] px-4 py-3.5 font-display text-sm sm:text-base font-bold text-[#493D48] shadow-sticker hover:bg-[#d7e3f9] transition-all cursor-pointer"
                >
                  <FileImage className="h-5 w-5" />
                  <span>Download JPG</span>
                </button>
              </div>

              {/* Save to Local Gallery */}
              <button
                type="button"
                onClick={handleSaveToGallery}
                disabled={!resultImages.png || Boolean(savedId)}
                className={`flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#493D48] py-3.5 font-display text-base font-bold transition-all cursor-pointer ${
                  savedId
                    ? 'bg-[#B9D9C2] text-[#493D48]'
                    : 'bg-[#FFF0B8] text-[#493D48] shadow-sticker hover:bg-[#ffe794]'
                }`}
              >
                {savedId ? (
                  <>
                    <BookmarkCheck className="h-5 w-5" />
                    <span>Tersimpan di My Gallery!</span>
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="h-5 w-5" />
                    <span>Save to Gallery (Lokal)</span>
                  </>
                )}
              </button>

              {savedId && (
                <Link
                  to="/gallery"
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#493D48]/25 bg-[#FFF8F3] dark:bg-[#231B22] py-2.5 text-xs font-bold text-[#493D48] dark:text-[#FFF8F3] hover:bg-[#FFD9E3]/40"
                >
                  <Images className="h-4 w-4" />
                  <span>Buka My Gallery</span>
                </Link>
              )}

              {/* Secondary Tools */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 pt-2 border-t border-[#493D48]/10">
                <button
                  type="button"
                  onClick={handleDownloadSinglePhotos}
                  disabled={downloadingSingle}
                  className="flex items-center justify-center gap-1.5 rounded-2xl border-2 border-[#493D48]/20 bg-[#FFF8F3] dark:bg-[#231B22] px-3 py-2.5 text-xs font-bold text-[#493D48] dark:text-[#FFF8F3] hover:border-[#EEA6BA] cursor-pointer"
                >
                  <Download className="h-4 w-4 text-[#EEA6BA]" />
                  <span>{downloadingSingle ? 'Mengunduh...' : 'Foto Satuan'}</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="flex items-center justify-center gap-1.5 rounded-2xl border-2 border-[#493D48]/20 bg-[#FFF8F3] dark:bg-[#231B22] px-3 py-2.5 text-xs font-bold text-[#493D48] dark:text-[#FFF8F3] hover:border-[#EEA6BA] cursor-pointer"
                >
                  <Printer className="h-4 w-4 text-[#8FB0EC]" />
                  <span>Print Strip</span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="flex items-center justify-center gap-1.5 rounded-2xl border-2 border-[#493D48]/20 bg-[#FFF8F3] dark:bg-[#231B22] px-3 py-2.5 text-xs font-bold text-[#493D48] dark:text-[#FFF8F3] hover:border-[#EEA6BA] cursor-pointer"
                >
                  <Share2 className="h-4 w-4 text-[#7CB78F]" />
                  <span>Share</span>
                </button>
              </div>
            </div>

            {/* Navigation actions */}
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/editor')}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-[#493D48] bg-white dark:bg-[#2F242D] px-4 py-3 font-display text-sm font-bold text-[#493D48] dark:text-[#FFF8F3] hover:bg-[#FFD9E3]/40 cursor-pointer"
              >
                <Wand2 className="h-4 w-4" />
                <span>Edit Again</span>
              </button>

              <button
                type="button"
                onClick={handleTakeAnother}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-[#493D48] bg-[#FFD9E3] px-4 py-3 font-display text-sm font-bold text-[#493D48] shadow-sticker hover:bg-[#EEA6BA] cursor-pointer"
              >
                <Camera className="h-4 w-4" />
                <span>Take Another Photo</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
