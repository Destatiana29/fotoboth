import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  FlipHorizontal2,
  HelpCircle,
  ImagePlus,
  Maximize2,
  Minimize2,
  RefreshCw,
  RotateCcw,
  Sparkles,
  SwitchCamera,
  Timer,
  Upload,
  Volume2,
  VolumeX,
  Wand2,
} from 'lucide-react';
import PageTransition from '../components/PageTransition';
import SessionStepper from '../components/SessionStepper';
import { useCamera } from '../hooks/useCamera';
import { usePhotobooth } from '../context/PhotoboothContext';
import { getLayoutById } from '../data/layouts';
import { PHOTO_FILTERS } from '../data/filters';
import { buildCssFilterString } from '../utils/filterEngine';
import { soundManager } from '../utils/audio';

export default function CameraSessionPage() {
  const navigate = useNavigate();
  const {
    selectedLayoutId,
    photos,
    setPhotos,
    editorState,
    updateEditor,
    muted,
    setMuted,
    addToast,
  } = usePhotobooth();

  const layout = getLayoutById(selectedLayoutId);
  const totalCount = layout.photoCount;

  const {
    videoRef,
    status,
    errorMessage,
    devices,
    selectedDeviceId,
    isMirrored,
    setIsMirrored,
    startCamera,
    stopCamera,
    switchCameraFacing,
    selectDevice,
    captureFrame,
  } = useCamera();

  const [countdownSec, setCountdownSec] = useState(3);
  const [activeCountdown, setActiveCountdown] = useState(null);
  const [isShootingSequence, setIsShootingSequence] = useState(false);
  const [retakeSlotIndex, setRetakeSlotIndex] = useState(null);
  const [flashActive, setFlashActive] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const boothContainerRef = useRef(null);
  const fileInputRef = useRef(null);
  const singleUploadRef = useRef(null);
  const uploadTargetSlotRef = useRef(0);
  const sequenceCancelRef = useRef(false);

  // Ensure photos array matches layout length cleanly
  const normalizedPhotos = Array.from({ length: totalCount }, (_, i) => photos[i] || null);
  const capturedCount = normalizedPhotos.filter(Boolean).length;
  const allCaptured = capturedCount === totalCount;

  useEffect(() => {
    startCamera();
    return () => {
      sequenceCancelRef.current = true;
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const triggerFlashAndShutter = useCallback(() => {
    soundManager.playShutter(muted);
    setFlashActive(true);
    window.setTimeout(() => setFlashActive(false), 260);
  }, [muted]);

  const runCountdown = useCallback(
    (seconds) =>
      new Promise((resolve) => {
        let remaining = seconds;
        setActiveCountdown(remaining);
        soundManager.playCountdown(muted);

        const interval = window.setInterval(() => {
          if (sequenceCancelRef.current) {
            window.clearInterval(interval);
            setActiveCountdown(null);
            resolve(false);
            return;
          }
          remaining -= 1;
          if (remaining > 0) {
            setActiveCountdown(remaining);
            soundManager.playCountdown(muted);
          } else {
            window.clearInterval(interval);
            setActiveCountdown(null);
            resolve(true);
          }
        }, 1000);
      }),
    [muted]
  );

  // Automatic sequence capture for remaining empty slots (or single slot retake)
  const handleStartCapture = async () => {
    if (status !== 'ready' || isShootingSequence) return;
    sequenceCancelRef.current = false;
    setIsShootingSequence(true);

    let workingPhotos = [...normalizedPhotos];

    if (retakeSlotIndex !== null) {
      const ok = await runCountdown(countdownSec);
      if (ok) {
        const frame = captureFrame();
        if (frame) {
          triggerFlashAndShutter();
          workingPhotos[retakeSlotIndex] = frame;
          setPhotos([...workingPhotos]);
          addToast(`Foto #${retakeSlotIndex + 1} berhasil diambil ulang!`, 'success');
        }
      }
      setRetakeSlotIndex(null);
      setIsShootingSequence(false);
      return;
    }

    // Auto capture all remaining slots sequentially
    for (let i = 0; i < totalCount; i++) {
      if (workingPhotos[i]) continue;
      if (sequenceCancelRef.current) break;

      const ok = await runCountdown(countdownSec);
      if (!ok || sequenceCancelRef.current) break;

      const frame = captureFrame();
      if (frame) {
        triggerFlashAndShutter();
        workingPhotos[i] = frame;
        setPhotos([...workingPhotos]);
      }

      // Brief pause between shots so user can change pose
      const hasMore = workingPhotos.some((p, idx) => idx > i && !p);
      if (hasMore && !sequenceCancelRef.current) {
        await new Promise((r) => window.setTimeout(r, 900));
      }
    }

    setIsShootingSequence(false);
    if (workingPhotos.every(Boolean)) {
      soundManager.playComplete(muted);
      addToast('Semua foto selesai diambil! Silakan review atau lanjut ke Editor.', 'success');
    }
  };

  const handleCancelSequence = () => {
    sequenceCancelRef.current = true;
    setActiveCountdown(null);
    setIsShootingSequence(false);
    setRetakeSlotIndex(null);
  };

  const handleRetakeSingle = (idx) => {
    setRetakeSlotIndex(idx);
    setPhotos((prev) => {
      const next = Array.from({ length: totalCount }, (_, i) => prev[i] || null);
      next[idx] = null;
      return next;
    });
    addToast(`Siap untuk ambil ulang foto #${idx + 1}`, 'info');
  };

  const handleRetakeAll = () => {
    handleCancelSequence();
    setPhotos([]);
    setRetakeSlotIndex(null);
    addToast('Seluruh foto direset. Siap pose ulang!', 'info');
  };

  const readFileAsDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleGalleryBatchUpload = async (e) => {
    const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith('image/'));
    e.target.value = '';
    if (files.length === 0) return;

    const urls = await Promise.all(files.slice(0, totalCount).map(readFileAsDataUrl));
    const next = [...normalizedPhotos];
    let uIdx = 0;
    for (let i = 0; i < totalCount && uIdx < urls.length; i++) {
      if (!next[i]) {
        next[i] = urls[uIdx++];
      }
    }
    // If all were already filled, replace from start
    if (uIdx === 0) {
      urls.forEach((u, idx) => {
        if (idx < totalCount) next[idx] = u;
      });
    }
    setPhotos(next);
    addToast(`${urls.length} foto berhasil diunggah dari galeri!`, 'success');
  };

  const handleSingleSlotUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    const target = uploadTargetSlotRef.current;
    setPhotos((prev) => {
      const next = Array.from({ length: totalCount }, (_, i) => prev[i] || null);
      next[target] = url;
      return next;
    });
    addToast(`Foto #${target + 1} berhasil diganti dari galeri!`, 'success');
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && boothContainerRef.current?.requestFullscreen) {
        await boothContainerRef.current.requestFullscreen();
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      addToast('Mode fullscreen tidak didukung di perangkat ini', 'info');
    }
  };

  const handleGoToEditor = () => {
    if (!allCaptured) {
      addToast(`Lengkapi ${totalCount} foto terlebih dahulu!`, 'error');
      return;
    }
    stopCamera();
    navigate('/editor');
  };

  const liveFilterCss = buildCssFilterString(editorState.filterId, editorState.adjustments);

  return (
    <PageTransition>
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <SessionStepper currentStep="camera" />

        {/* Hidden file inputs for gallery upload */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleGalleryBatchUpload}
        />
        <input
          ref={singleUploadRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleSingleSlotUpload}
        />

        {/* Header */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#493D48] dark:text-[#FFF8F3]">
              Sesi Kamera • {layout.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#493D48]/70 dark:text-[#FFF8F3]/70">
              Ambil {totalCount} foto otomatis dengan countdown atau unggah dari galeri perangkat.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-2xl border-2 border-[#493D48] bg-[#FFD9E3] px-4 py-2 text-xs sm:text-sm font-bold text-[#493D48] shadow-sticker">
            <Camera className="h-4 w-4" />
            <span>
              {capturedCount} / {totalCount} Foto Terambil
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6 h-3 w-full overflow-hidden rounded-full border-2 border-[#493D48]/20 bg-white/80 dark:bg-[#2F242D]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#FFD9E3] via-[#EEA6BA] to-[#B9D9C2] transition-all duration-300"
            style={{ width: `${(capturedCount / totalCount) * 100}%` }}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Camera Booth */}
          <div className="lg:col-span-8">
            <div
              ref={boothContainerRef}
              className="relative overflow-hidden rounded-[2rem] border-2 border-[#493D48] bg-[#231B22] p-3 sm:p-4 shadow-cute"
            >
              {/* Top Camera Toolbar */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#FFF8F3]">
                <div className="flex flex-wrap items-center gap-2">
                  {/* Countdown selector */}
                  <div className="flex items-center gap-1 rounded-xl bg-white/10 p-1">
                    <Timer className="ml-1.5 h-3.5 w-3.5 text-[#FFD9E3]" />
                    {[3, 5, 10].map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        disabled={isShootingSequence}
                        onClick={() => setCountdownSec(sec)}
                        className={`rounded-lg px-2.5 py-1 transition-all cursor-pointer ${
                          countdownSec === sec
                            ? 'bg-[#FFD9E3] text-[#493D48]'
                            : 'text-[#FFF8F3]/80 hover:bg-white/10'
                        }`}
                      >
                        {sec}s
                      </button>
                    ))}
                  </div>

                  {/* Mirror Toggle */}
                  <button
                    type="button"
                    onClick={() => setIsMirrored((m) => !m)}
                    className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 transition-all cursor-pointer ${
                      isMirrored ? 'bg-[#C5D6F5] text-[#493D48]' : 'bg-white/10 text-[#FFF8F3]'
                    }`}
                  >
                    <FlipHorizontal2 className="h-3.5 w-3.5" />
                    <span>Mirror</span>
                  </button>

                  {/* Switch Front/Back Camera */}
                  <button
                    type="button"
                    onClick={switchCameraFacing}
                    disabled={isShootingSequence}
                    className="flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-[#FFF8F3] hover:bg-white/20 transition-all cursor-pointer"
                  >
                    <SwitchCamera className="h-3.5 w-3.5 text-[#B9D9C2]" />
                    <span>Ganti Kamera</span>
                  </button>

                  {/* Specific Camera Device Dropdown when >1 device */}
                  {devices.length > 1 && (
                    <select
                      value={selectedDeviceId}
                      onChange={(e) => selectDevice(e.target.value)}
                      className="max-w-[150px] rounded-xl bg-white/10 px-2.5 py-1.5 text-xs text-[#FFF8F3] outline-none"
                    >
                      {devices.map((d, i) => (
                        <option key={d.deviceId} value={d.deviceId} className="text-[#493D48]">
                          {d.label || `Kamera ${i + 1}`}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMuted(!muted)}
                    title={muted ? 'Aktifkan Suara Shutter' : 'Bisukan Suara Shutter'}
                    className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer"
                  >
                    {muted ? <VolumeX className="h-4 w-4 text-[#EEA6BA]" /> : <Volume2 className="h-4 w-4" />}
                  </button>
                  {document.fullscreenEnabled && (
                    <button
                      type="button"
                      onClick={toggleFullscreen}
                      title="Fullscreen Kamera"
                      className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer"
                    >
                      {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                    </button>
                  )}
                </div>
              </div>

              {/* Camera Viewport */}
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#161115]">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  style={{
                    transform: isMirrored ? 'scaleX(-1)' : 'none',
                    filter: liveFilterCss,
                  }}
                  className={`h-full w-full object-cover transition-opacity duration-300 ${
                    status === 'ready' ? 'opacity-100' : 'opacity-0'
                  }`}
                />

                {/* Cute Viewfinder Frame Overlay */}
                {status === 'ready' && (
                  <div className="pointer-events-none absolute inset-4 rounded-xl border border-dashed border-[#FFF8F3]/35">
                    <span className="absolute left-3 top-2 rounded-full bg-[#493D48]/60 px-2.5 py-0.5 text-[10px] font-bold text-[#FFF8F3]">
                      REC ● MARGAASIH BOOTH
                    </span>
                  </div>
                )}

                {/* Countdown Overlay */}
                <AnimatePresence>
                  {activeCountdown !== null && (
                    <motion.div
                      key={activeCountdown}
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1.1, opacity: 1 }}
                      exit={{ scale: 1.5, opacity: 0 }}
                      transition={{ duration: 0.35 }}
                      className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[#493D48]/25 backdrop-blur-[1px]"
                    >
                      <span className="font-display text-8xl sm:text-9xl font-bold text-[#FFF8F3] drop-shadow-[0_6px_18px_rgba(73,61,72,0.75)]">
                        {activeCountdown}
                      </span>
                      <span className="mt-2 rounded-full bg-[#FFD9E3] px-4 py-1 text-xs font-bold text-[#493D48]">
                        Siap berpose! ♡
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Flash Effect */}
                <AnimatePresence>
                  {flashActive && (
                    <motion.div
                      initial={{ opacity: 0.95 }}
                      animate={{ opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.28 }}
                      className="pointer-events-none absolute inset-0 bg-white z-30"
                    />
                  )}
                </AnimatePresence>

                {/* Permission Guide / Unavailable Fallback */}
                {status !== 'ready' && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-[#FFF8F3]">
                    {status === 'requesting' ? (
                      <>
                        <RefreshCw className="h-10 w-10 animate-spin text-[#FFD9E3]" />
                        <p className="mt-3 font-display text-lg font-bold">
                          Meminta izin kamera...
                        </p>
                        <p className="mt-1 text-xs text-[#FFF8F3]/75 max-w-sm">
                          Klik &ldquo;Allow / Izinkan&rdquo; pada pop-up browser agar kamera bisa tampil.
                        </p>
                      </>
                    ) : (
                      <div className="max-w-md rounded-3xl border border-[#FFD9E3]/30 bg-[#2F242D]/95 p-5 shadow-lg">
                        <HelpCircle className="mx-auto h-9 w-9 text-[#FFD9E3]" />
                        <h3 className="mt-2 font-display text-lg font-bold text-[#FFF8F3]">
                          Kamera Belum Aktif
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#FFF8F3]/80">
                          {errorMessage ||
                            'Izinkan akses kamera pada ikon gembok/kamera di address bar browser Anda, atau unggah foto langsung dari galeri.'}
                        </p>
                        <div className="mt-3 rounded-xl bg-white/5 p-2.5 text-left text-[11px] text-[#FFF8F3]/75 space-y-1">
                          <p>1. Klik ikon kamera/gembok di sebelah URL browser.</p>
                          <p>2. Pilih &ldquo;Allow / Izinkan&rdquo; untuk Camera.</p>
                          <p>3. Klik tombol &ldquo;Coba Kamera Lagi&rdquo; di bawah.</p>
                        </div>
                        <div className="mt-4 flex flex-wrap justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => startCamera()}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFD9E3] px-4 py-2 text-xs font-bold text-[#493D48] hover:bg-[#EEA6BA] cursor-pointer"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            Coba Kamera Lagi
                          </button>
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#B9D9C2] px-4 py-2 text-xs font-bold text-[#493D48] hover:bg-[#a4cdb0] cursor-pointer"
                          >
                            <Upload className="h-3.5 w-3.5" />
                            Upload dari Galeri
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Quick Live Filter Pills under camera */}
              <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
                <span className="shrink-0 text-[11px] font-bold text-[#FFD9E3] mr-1">Filter Live:</span>
                {PHOTO_FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => updateEditor({ filterId: f.id }, false)}
                    className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                      editorState.filterId === f.id
                        ? 'bg-[#FFD9E3] text-[#493D48]'
                        : 'bg-white/10 text-[#FFF8F3]/80 hover:bg-white/20'
                    }`}
                  >
                    {f.name}
                  </button>
                ))}
              </div>

              {/* Main Camera Action Controls */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                {!allCaptured ? (
                  isShootingSequence ? (
                    <button
                      type="button"
                      onClick={handleCancelSequence}
                      className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#FFF8F3] bg-[#EEA6BA] px-6 py-3 font-display text-sm sm:text-base font-bold text-[#493D48] cursor-pointer"
                    >
                      <span>Batalkan Pengambilan</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={status !== 'ready'}
                      onClick={handleStartCapture}
                      className="inline-flex items-center gap-2.5 rounded-2xl border-2 border-[#493D48] bg-[#FFD9E3] px-7 py-3 font-display text-base font-bold text-[#493D48] shadow-sticker transition-all hover:bg-[#EEA6BA] disabled:opacity-50 cursor-pointer"
                    >
                      <Camera className="h-5 w-5" />
                      <span>
                        {retakeSlotIndex !== null
                          ? `Ambil Ulang Foto #${retakeSlotIndex + 1}`
                          : capturedCount === 0
                          ? `Mulai Foto Otomatis (${totalCount}x)`
                          : `Lanjutkan Foto (${totalCount - capturedCount} lagi)`}
                      </span>
                    </button>
                  )
                ) : (
                  <button
                    type="button"
                    onClick={handleGoToEditor}
                    className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#493D48] bg-[#B9D9C2] px-7 py-3 font-display text-base font-bold text-[#493D48] shadow-sticker hover:bg-[#a6ceb2] transition-all cursor-pointer"
                  >
                    <Wand2 className="h-5 w-5" />
                    <span>Lanjut ke Photo Editor</span>
                    <ArrowRight className="h-5 w-5" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isShootingSequence}
                  className="inline-flex items-center gap-2 rounded-2xl border border-[#FFF8F3]/30 bg-white/10 px-4 py-3 text-xs sm:text-sm font-bold text-[#FFF8F3] hover:bg-white/20 cursor-pointer"
                >
                  <ImagePlus className="h-4 w-4 text-[#C5D6F5]" />
                  <span>Upload Galeri</span>
                </button>

                {capturedCount > 0 && (
                  <button
                    type="button"
                    onClick={handleRetakeAll}
                    className="inline-flex items-center gap-2 rounded-2xl border border-[#FFF8F3]/30 bg-white/10 px-4 py-3 text-xs sm:text-sm font-bold text-[#FFD9E3] hover:bg-white/20 cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Retake Semua</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right: Captured Photos Review Strip */}
          <div className="lg:col-span-4">
            <div className="rounded-[2rem] border-2 border-[#493D48] bg-white/90 dark:bg-[#2F242D]/90 p-4 sm:p-5 shadow-cute">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[#493D48] dark:text-[#FFF8F3]">
                  Review Foto ({capturedCount}/{totalCount})
                </h2>
                <Sparkles className="h-4 w-4 text-[#EEA6BA]" />
              </div>
              <p className="mt-1 text-xs text-[#493D48]/65 dark:text-[#FFF8F3]/70">
                Kurang pas? Retake foto tertentu atau ganti dengan foto galeri.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
                {normalizedPhotos.map((photo, idx) => (
                  <div
                    key={idx}
                    className={`group relative overflow-hidden rounded-2xl border-2 ${
                      retakeSlotIndex === idx
                        ? 'border-[#EEA6BA] ring-2 ring-[#EEA6BA]'
                        : 'border-[#493D48]/20 dark:border-[#FFD9E3]/20'
                    } bg-[#FFF8F3] dark:bg-[#231B22]`}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden">
                      {photo ? (
                        <img
                          src={photo}
                          alt={`Hasil pose ${idx + 1}`}
                          style={{ filter: liveFilterCss }}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center text-xs font-bold text-[#493D48]/40 dark:text-[#FFF8F3]/40">
                          <Camera className="h-5 w-5 mb-1" />
                          <span>Pose #{idx + 1}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between px-2 py-1.5 bg-white/90 dark:bg-[#2F242D] text-[10px] font-bold">
                      <span className="text-[#493D48] dark:text-[#FFF8F3]">#{idx + 1}</span>
                      <div className="flex items-center gap-1">
                        {photo && (
                          <button
                            type="button"
                            disabled={isShootingSequence}
                            onClick={() => handleRetakeSingle(idx)}
                            title="Ambil ulang foto ini"
                            className="rounded-lg bg-[#FFD9E3] px-2 py-0.5 text-[#493D48] hover:bg-[#EEA6BA] cursor-pointer"
                          >
                            Retake
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isShootingSequence}
                          onClick={() => {
                            uploadTargetSlotRef.current = idx;
                            singleUploadRef.current?.click();
                          }}
                          title="Unggah foto ke slot ini"
                          className="rounded-lg bg-[#C5D6F5] px-1.5 py-0.5 text-[#493D48] hover:bg-[#aec6f2] cursor-pointer"
                        >
                          <Upload className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="button"
                  disabled={!allCaptured}
                  onClick={handleGoToEditor}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#493D48] bg-[#B9D9C2] py-3 font-display text-sm sm:text-base font-bold text-[#493D48] shadow-sticker transition-all hover:bg-[#a5ceb0] disabled:opacity-45 disabled:shadow-none cursor-pointer"
                >
                  <CheckCircle2 className="h-5 w-5" />
                  <span>Lanjut ke Photo Editor</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    stopCamera();
                    navigate('/layout');
                  }}
                  className="flex w-full items-center justify-center gap-1.5 rounded-2xl border border-[#493D48]/20 py-2 text-xs font-bold text-[#493D48]/75 dark:text-[#FFF8F3]/75 hover:bg-[#FFD9E3]/30 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Ganti Layout</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
