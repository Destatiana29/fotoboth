import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpDown,
  CalendarClock,
  Check,
  Frame,
  Move,
  Palette,
  Redo2,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Sparkles,
  Stamp,
  Sticker,
  Trash2,
  Type,
  Undo2,
  ZoomIn,
} from 'lucide-react';
import PageTransition from '../components/PageTransition';
import SessionStepper from '../components/SessionStepper';
import LoadingOverlay from '../components/LoadingOverlay';
import { usePhotobooth } from '../context/PhotoboothContext';
import { getLayoutById } from '../data/layouts';
import { DEFAULT_ADJUSTMENTS, PHOTO_FILTERS } from '../data/filters';
import { EDITOR_FONTS, FRAME_COLOR_PRESETS, FRAME_TEMPLATES } from '../data/frames';
import { STICKERS, STICKER_CATEGORIES } from '../data/stickers';
import { renderPhotostripCanvas } from '../utils/canvasEngine';
import { soundManager } from '../utils/audio';

const TABS = [
  { id: 'frame', label: 'Frame', icon: Frame },
  { id: 'filter', label: 'Filter', icon: SlidersHorizontal },
  { id: 'text', label: 'Teks', icon: Type },
  { id: 'stickers', label: 'Stiker', icon: Sticker },
  { id: 'position', label: 'Posisi', icon: Move },
];

export default function PhotoEditorPage() {
  const navigate = useNavigate();
  const {
    selectedLayoutId,
    photos,
    setPhotos,
    editorState,
    updateEditor,
    applyFrameTemplate,
    undoEditor,
    redoEditor,
    canUndo,
    canRedo,
    resetEditor,
    showWatermark,
    setShowWatermark,
    setResultImages,
    muted,
    addToast,
  } = usePhotobooth();

  const layout = getLayoutById(selectedLayoutId);
  const [activeTab, setActiveTab] = useState('frame');
  const [activeStickerCat, setActiveStickerCat] = useState('hearts');
  const [selectedStickerId, setSelectedStickerId] = useState(null);
  const [activeSlotIdx, setActiveSlotIdx] = useState(0);
  const [isExporting, setIsExporting] = useState(false);

  const previewCanvasRef = useRef(null);
  const stageRef = useRef(null);
  const dragInfoRef = useRef(null);

  // Guard: if user opened /editor without photos, send back to /camera
  useEffect(() => {
    if (!photos || photos.length === 0) {
      addToast('Ambil atau unggah foto terlebih dahulu!', 'info');
      navigate('/camera');
    }
  }, [photos, navigate, addToast]);

  // Real-time preview render (base canvas without stickers; stickers rendered interactively above)
  useEffect(() => {
    let cancelled = false;
    if (!photos || photos.length === 0) return;

    const timer = window.setTimeout(async () => {
      try {
        const rendered = await renderPhotostripCanvas({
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
          stickers: [],
          includeStickers: false,
          scale: 0.55,
        });

        if (cancelled || !previewCanvasRef.current) return;
        const target = previewCanvasRef.current;
        target.width = rendered.width;
        target.height = rendered.height;
        const tctx = target.getContext('2d');
        tctx.clearRect(0, 0, target.width, target.height);
        tctx.drawImage(rendered, 0, 0);
      } catch (err) {
        console.error('Preview render failed:', err);
      }
    }, 60);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    selectedLayoutId,
    photos,
    editorState.filterId,
    editorState.adjustments,
    editorState.frameId,
    editorState.frameColor,
    editorState.bgColor,
    editorState.customText,
    editorState.textFont,
    editorState.textColor,
    editorState.showDateTime,
    editorState.photoPositions,
    showWatermark,
  ]);

  const addStickerToStage = (sticker, x = 50, y = 45) => {
    const newId = `stk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const newItem = {
      id: newId,
      stickerId: sticker.id,
      src: sticker.src,
      name: sticker.name,
      x,
      y,
      size: layout.cols === 1 && layout.rows >= 3 ? 20 : 14,
      rotation: 0,
    };
    updateEditor((prev) => ({
      ...prev,
      stickers: [...prev.stickers, newItem],
    }));
    setSelectedStickerId(newId);
  };

  const updateSticker = (id, patch, recordHistory = false) => {
    updateEditor(
      (prev) => ({
        ...prev,
        stickers: prev.stickers.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      }),
      recordHistory
    );
  };

  const removeSticker = (id) => {
    updateEditor((prev) => ({
      ...prev,
      stickers: prev.stickers.filter((s) => s.id !== id),
    }));
    if (selectedStickerId === id) setSelectedStickerId(null);
  };

  // Pointer drag for stickers inside stage
  const handleStickerPointerDown = (e, sticker) => {
    e.stopPropagation();
    e.preventDefault();
    setSelectedStickerId(sticker.id);

    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;

    dragInfoRef.current = {
      id: sticker.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: sticker.x,
      origY: sticker.y,
      rectW: rect.width,
      rectH: rect.height,
      snapshot: editorState,
    };

    const onMove = (moveEvt) => {
      if (!dragInfoRef.current) return;
      const d = dragInfoRef.current;
      const dxPct = ((moveEvt.clientX - d.startX) / d.rectW) * 100;
      const dyPct = ((moveEvt.clientY - d.startY) / d.rectH) * 100;
      const nx = Math.max(4, Math.min(96, d.origX + dxPct));
      const ny = Math.max(4, Math.min(96, d.origY + dyPct));
      updateSticker(d.id, { x: nx, y: ny }, false);
    };

    const onUp = () => {
      dragInfoRef.current = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Drag & Drop from sticker palette directly onto stage
  const handleStageDrop = (e) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData('application/x-sticker');
    if (!raw || !stageRef.current) return;
    try {
      const sticker = JSON.parse(raw);
      const rect = stageRef.current.getBoundingClientRect();
      const x = Math.max(6, Math.min(94, ((e.clientX - rect.left) / rect.width) * 100));
      const y = Math.max(6, Math.min(94, ((e.clientY - rect.top) / rect.height) * 100));
      addStickerToStage(sticker, x, y);
    } catch {
      // ignore
    }
  };

  const selectedSticker = editorState.stickers.find((s) => s.id === selectedStickerId) || null;
  const currentSlotPos = editorState.photoPositions[activeSlotIdx] || {
    offsetX: 0,
    offsetY: 0,
    zoom: 1,
  };

  const updateSlotPos = (patch) => {
    updateEditor((prev) => {
      const nextPos = [...(prev.photoPositions || [])];
      nextPos[activeSlotIdx] = {
        offsetX: 0,
        offsetY: 0,
        zoom: 1,
        ...nextPos[activeSlotIdx],
        ...patch,
      };
      return { ...prev, photoPositions: nextPos };
    }, false);
  };

  const swapPhotoSlot = (fromIdx, toIdx) => {
    if (toIdx < 0 || toIdx >= photos.length) return;
    const nextPhotos = [...photos];
    const tmp = nextPhotos[fromIdx];
    nextPhotos[fromIdx] = nextPhotos[toIdx];
    nextPhotos[toIdx] = tmp;
    setPhotos(nextPhotos);
    setActiveSlotIdx(toIdx);
    addToast(`Foto #${fromIdx + 1} ditukar dengan #${toIdx + 1}`, 'info');
  };

  const handleFinishEditing = async () => {
    setIsExporting(true);
    try {
      const hiResCanvas = await renderPhotostripCanvas({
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
      });

      const png = hiResCanvas.toDataURL('image/png');
      const jpg = hiResCanvas.toDataURL('image/jpeg', 0.95);
      setResultImages({ png, jpg });
      soundManager.playComplete(muted);
      navigate('/result');
    } catch (err) {
      console.error(err);
      addToast('Gagal merender photostrip. Silakan coba lagi.', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const filteredStickers = STICKERS.filter((s) => s.category === activeStickerCat);

  return (
    <PageTransition>
      {isExporting && <LoadingOverlay label="Merender photostrip resolusi tinggi..." />}

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <SessionStepper currentStep="editor" />

        {/* Top Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#493D48] dark:text-[#FFF8F3]">
              Photo Editor Studio
            </h1>
            <p className="text-xs sm:text-sm text-[#493D48]/70 dark:text-[#FFF8F3]/70">
              Kustomisasi frame, filter, teks, dan seret stiker langsung di atas photostrip!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!canUndo}
              onClick={undoEditor}
              title="Undo"
              className="inline-flex items-center gap-1 rounded-xl border-2 border-[#493D48]/20 bg-white dark:bg-[#2F242D] px-3 py-2 text-xs font-bold text-[#493D48] dark:text-[#FFF8F3] disabled:opacity-40 cursor-pointer"
            >
              <Undo2 className="h-4 w-4" />
              <span className="hidden sm:inline">Undo</span>
            </button>
            <button
              type="button"
              disabled={!canRedo}
              onClick={redoEditor}
              title="Redo"
              className="inline-flex items-center gap-1 rounded-xl border-2 border-[#493D48]/20 bg-white dark:bg-[#2F242D] px-3 py-2 text-xs font-bold text-[#493D48] dark:text-[#FFF8F3] disabled:opacity-40 cursor-pointer"
            >
              <Redo2 className="h-4 w-4" />
              <span className="hidden sm:inline">Redo</span>
            </button>
            <button
              type="button"
              onClick={resetEditor}
              className="inline-flex items-center gap-1 rounded-xl border-2 border-[#493D48]/20 bg-[#FFF8F3] dark:bg-[#2F242D] px-3 py-2 text-xs font-bold text-[#d46f8e] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset Desain</span>
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Left: Live Interactive Photostrip Canvas */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full rounded-[2rem] border-2 border-[#493D48] bg-white/75 dark:bg-[#2F242D]/85 p-4 sm:p-6 shadow-cute flex flex-col items-center">
              <div
                ref={stageRef}
                onClick={() => setSelectedStickerId(null)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleStageDrop}
                style={{
                  aspectRatio: `${layout.canvasWidth} / ${layout.canvasHeight}`,
                }}
                className="relative w-full max-w-[330px] select-none overflow-hidden rounded-2xl shadow-lg border border-[#493D48]/15"
              >
                <canvas ref={previewCanvasRef} className="h-full w-full block" />

                {/* Interactive Sticker Overlay */}
                {editorState.stickers.map((stk) => {
                  const isSel = stk.id === selectedStickerId;
                  return (
                    <div
                      key={stk.id}
                      onPointerDown={(e) => handleStickerPointerDown(e, stk)}
                      style={{
                        left: `${stk.x}%`,
                        top: `${stk.y}%`,
                        width: `${stk.size}%`,
                        transform: `translate(-50%, -50%) rotate(${stk.rotation}deg)`,
                      }}
                      className={`absolute touch-none cursor-grab active:cursor-grabbing transition-shadow ${
                        isSel ? 'ring-2 ring-[#493D48] ring-dashed rounded-xl bg-white/25' : ''
                      }`}
                    >
                      <img
                        src={stk.src}
                        alt={stk.name}
                        draggable={false}
                        className="pointer-events-none h-auto w-full drop-shadow-sm"
                      />
                    </div>
                  );
                })}
              </div>

              <p className="mt-3 text-[11px] font-semibold text-[#493D48]/65 dark:text-[#FFF8F3]/65 text-center">
                Tips: Klik &amp; geser stiker di atas preview untuk memindahkan posisi.
              </p>

              {/* Selected Sticker Controls */}
              {selectedSticker && (
                <div className="mt-3 w-full rounded-2xl border-2 border-[#493D48] bg-[#FFF8F3] dark:bg-[#231B22] p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#493D48] dark:text-[#FFF8F3]">
                      Stiker: {selectedSticker.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeSticker(selectedSticker.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#FFD9E3] px-2.5 py-1 text-[11px] font-bold text-[#493D48] hover:bg-[#EEA6BA] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-[11px] font-bold">
                    <label className="flex flex-col gap-1">
                      <span className="flex items-center gap-1">
                        <ZoomIn className="h-3 w-3" /> Ukuran ({Math.round(selectedSticker.size)}%)
                      </span>
                      <input
                        type="range"
                        min={6}
                        max={42}
                        value={selectedSticker.size}
                        onChange={(e) =>
                          updateSticker(selectedSticker.id, { size: Number(e.target.value) })
                        }
                        className="accent-[#EEA6BA]"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="flex items-center gap-1">
                        <RotateCw className="h-3 w-3" /> Putar ({selectedSticker.rotation}°)
                      </span>
                      <input
                        type="range"
                        min={-180}
                        max={180}
                        value={selectedSticker.rotation}
                        onChange={(e) =>
                          updateSticker(selectedSticker.id, { rotation: Number(e.target.value) })
                        }
                        className="accent-[#C5D6F5]"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Studio Controls Panel */}
          <div className="lg:col-span-7">
            <div className="rounded-[2rem] border-2 border-[#493D48] bg-white/95 dark:bg-[#2F242D]/95 p-4 sm:p-6 shadow-cute">
              {/* Tab Bar */}
              <div className="flex flex-wrap gap-1.5 rounded-2xl bg-[#FFF8F3] dark:bg-[#231B22] p-1.5 border border-[#493D48]/15">
                {TABS.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={`flex flex-1 min-w-[72px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
                      activeTab === id
                        ? 'bg-[#FFD9E3] text-[#493D48] border border-[#493D48]/30 shadow-sm'
                        : 'text-[#493D48]/70 dark:text-[#FFF8F3]/75 hover:bg-[#FFD9E3]/30'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="mt-5 min-h-[370px]">
                {/* TAB 1: FRAME & COLORS */}
                {activeTab === 'frame' && (
                  <div className="space-y-5">
                    <div>
                      <h3 className="font-display text-sm font-bold text-[#493D48] dark:text-[#FFF8F3]">
                        Pilih Template Frame (15 Koleksi)
                      </h3>
                      <div className="mt-2.5 grid max-h-56 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
                        {FRAME_TEMPLATES.map((tpl) => {
                          const active = editorState.frameId === tpl.id;
                          return (
                            <button
                              key={tpl.id}
                              type="button"
                              onClick={() => applyFrameTemplate(tpl.id)}
                              className={`flex items-center gap-2 rounded-2xl border-2 p-2 text-left transition-all cursor-pointer ${
                                active
                                  ? 'border-[#493D48] bg-[#FFD9E3]/60 dark:bg-[#4c3442]'
                                  : 'border-[#493D48]/15 bg-[#FFF8F3]/80 dark:bg-[#231B22] hover:border-[#EEA6BA]'
                              }`}
                            >
                              <span
                                className="h-8 w-8 shrink-0 rounded-xl border border-[#493D48]/30"
                                style={{ backgroundColor: tpl.defaultFrameColor }}
                              />
                              <div className="min-w-0">
                                <p className="truncate text-xs font-bold text-[#493D48] dark:text-[#FFF8F3]">
                                  {tpl.name}
                                </p>
                                <p className="text-[10px] text-[#493D48]/65 dark:text-[#FFD9E3]/70">
                                  {tpl.badge}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="flex items-center gap-1.5 text-xs font-bold text-[#493D48] dark:text-[#FFF8F3]">
                          <Palette className="h-3.5 w-3.5" /> Warna Frame
                        </label>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          {FRAME_COLOR_PRESETS.map((c) => (
                            <button
                              key={c.value}
                              type="button"
                              title={c.name}
                              onClick={() => updateEditor({ frameColor: c.value })}
                              className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 cursor-pointer ${
                                editorState.frameColor === c.value
                                  ? 'border-[#493D48] ring-2 ring-[#EEA6BA]'
                                  : 'border-[#493D48]/25'
                              }`}
                              style={{ backgroundColor: c.value }}
                            />
                          ))}
                          <input
                            type="color"
                            value={editorState.frameColor}
                            onChange={(e) => updateEditor({ frameColor: e.target.value })}
                            className="h-7 w-8 cursor-pointer rounded-lg border border-[#493D48]/30 bg-transparent"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="flex items-center gap-1.5 text-xs font-bold text-[#493D48] dark:text-[#FFF8F3]">
                          <Palette className="h-3.5 w-3.5" /> Warna Background Luar
                        </label>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          {FRAME_COLOR_PRESETS.map((c) => (
                            <button
                              key={c.value}
                              type="button"
                              title={c.name}
                              onClick={() => updateEditor({ bgColor: c.value })}
                              className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 cursor-pointer ${
                                editorState.bgColor === c.value
                                  ? 'border-[#493D48] ring-2 ring-[#C5D6F5]'
                                  : 'border-[#493D48]/25'
                              }`}
                              style={{ backgroundColor: c.value }}
                            />
                          ))}
                          <input
                            type="color"
                            value={editorState.bgColor}
                            onChange={(e) => updateEditor({ bgColor: e.target.value })}
                            className="h-7 w-8 cursor-pointer rounded-lg border border-[#493D48]/30 bg-transparent"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between rounded-2xl border border-[#493D48]/15 bg-[#FFF8F3] dark:bg-[#231B22] px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Stamp className="h-4 w-4 text-[#EEA6BA]" />
                        <span className="text-xs font-bold">Tampilkan Watermark Margaasih</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowWatermark(!showWatermark)}
                        className={`rounded-full px-3.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                          showWatermark ? 'bg-[#B9D9C2] text-[#493D48]' : 'bg-[#493D48]/15 text-[#493D48]/70 dark:text-[#FFF8F3]/70'
                        }`}
                      >
                        {showWatermark ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </div>
                  </div>
                )}

                {/* TAB 2: FILTERS & ADJUSTMENTS */}
                {activeTab === 'filter' && (
                  <div className="space-y-5">
                    <div>
                      <h3 className="font-display text-sm font-bold text-[#493D48] dark:text-[#FFF8F3]">
                        Pilih Filter Foto (12 Preset)
                      </h3>
                      <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-4">
                        {PHOTO_FILTERS.map((f) => {
                          const active = editorState.filterId === f.id;
                          return (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => updateEditor({ filterId: f.id })}
                              className={`flex flex-col items-center rounded-2xl border-2 p-2 transition-all cursor-pointer ${
                                active
                                  ? 'border-[#493D48] bg-[#FFD9E3]/70 dark:bg-[#4c3442]'
                                  : 'border-[#493D48]/15 bg-[#FFF8F3]/80 dark:bg-[#231B22] hover:border-[#EEA6BA]'
                              }`}
                            >
                              <div
                                className="h-8 w-full rounded-xl border border-[#493D48]/20"
                                style={{ background: f.swatch }}
                              />
                              <span className="mt-1.5 text-[11px] font-bold text-[#493D48] dark:text-[#FFF8F3] text-center leading-tight">
                                {f.name}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[#493D48]/15 bg-[#FFF8F3] dark:bg-[#231B22] p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold">Penyesuaian Manual</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateEditor({ adjustments: { ...DEFAULT_ADJUSTMENTS } })
                          }
                          className="text-[11px] font-bold text-[#d46f8e] hover:underline cursor-pointer"
                        >
                          Reset Slider
                        </button>
                      </div>

                      {[
                        { key: 'brightness', label: 'Brightness' },
                        { key: 'contrast', label: 'Contrast' },
                        { key: 'saturation', label: 'Saturation' },
                        { key: 'exposure', label: 'Exposure' },
                      ].map(({ key, label }) => (
                        <label key={key} className="grid grid-cols-12 items-center gap-2 text-xs font-semibold">
                          <span className="col-span-3">{label}</span>
                          <input
                            type="range"
                            min={-50}
                            max={50}
                            value={editorState.adjustments[key] ?? 0}
                            onChange={(e) =>
                              updateEditor(
                                {
                                  adjustments: {
                                    ...editorState.adjustments,
                                    [key]: Number(e.target.value),
                                  },
                                },
                                false
                              )
                            }
                            className="col-span-7 accent-[#EEA6BA]"
                          />
                          <span className="col-span-2 text-right font-bold">
                            {editorState.adjustments[key] ?? 0}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* TAB 3: TEXT & DATE */}
                {activeTab === 'text' && (
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-bold text-[#493D48] dark:text-[#FFF8F3]">
                        Teks Custom di Photostrip
                      </label>
                      <input
                        type="text"
                        maxLength={44}
                        value={editorState.customText}
                        onChange={(e) => updateEditor({ customText: e.target.value }, false)}
                        placeholder="Contoh: Best Day in Margaasih ♡"
                        className="mt-1.5 w-full rounded-2xl border-2 border-[#493D48]/25 bg-[#FFF8F3] dark:bg-[#231B22] px-4 py-2.5 text-sm font-semibold text-[#493D48] dark:text-[#FFF8F3] outline-none focus:border-[#EEA6BA]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#493D48] dark:text-[#FFF8F3]">
                        Pilih Gaya Font
                      </label>
                      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {EDITOR_FONTS.map((font) => (
                          <button
                            key={font.id}
                            type="button"
                            onClick={() => updateEditor({ textFont: font.id })}
                            style={{ fontFamily: font.id }}
                            className={`rounded-2xl border-2 px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
                              editorState.textFont === font.id
                                ? 'border-[#493D48] bg-[#C5D6F5] text-[#493D48]'
                                : 'border-[#493D48]/15 bg-[#FFF8F3] dark:bg-[#231B22]'
                            }`}
                          >
                            {font.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#493D48] dark:text-[#FFF8F3]">
                        Warna Tulisan
                      </label>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {['#493D48', '#FFF8F3', '#d46f8e', '#5B7DB1', '#4E7A5D', '#000000'].map(
                          (col) => (
                            <button
                              key={col}
                              type="button"
                              onClick={() => updateEditor({ textColor: col })}
                              className={`h-8 w-8 rounded-full border-2 cursor-pointer ${
                                editorState.textColor === col
                                  ? 'border-[#493D48] ring-2 ring-[#EEA6BA]'
                                  : 'border-[#493D48]/30'
                              }`}
                              style={{ backgroundColor: col }}
                            />
                          )
                        )}
                        <input
                          type="color"
                          value={editorState.textColor}
                          onChange={(e) => updateEditor({ textColor: e.target.value })}
                          className="h-8 w-9 rounded-lg border border-[#493D48]/30 cursor-pointer"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between rounded-2xl border border-[#493D48]/15 bg-[#FFF8F3] dark:bg-[#231B22] px-4 py-3">
                      <div className="flex items-center gap-2">
                        <CalendarClock className="h-4 w-4 text-[#EEA6BA]" />
                        <span className="text-xs font-bold">Tambahkan Tanggal &amp; Waktu Otomatis</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateEditor({ showDateTime: !editorState.showDateTime })}
                        className={`rounded-full px-3.5 py-1 text-xs font-bold cursor-pointer ${
                          editorState.showDateTime
                            ? 'bg-[#B9D9C2] text-[#493D48]'
                            : 'bg-[#493D48]/15 text-[#493D48]/70 dark:text-[#FFF8F3]/70'
                        }`}
                      >
                        {editorState.showDateTime ? 'Tampil' : 'Sembunyi'}
                      </button>
                    </div>
                  </div>
                )}

                {/* TAB 4: STICKERS */}
                {activeTab === 'stickers' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-1.5">
                      {STICKER_CATEGORIES.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setActiveStickerCat(cat.id)}
                          className={`rounded-full px-3 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                            activeStickerCat === cat.id
                              ? 'bg-[#493D48] text-[#FFF8F3]'
                              : 'bg-[#FFF8F3] dark:bg-[#231B22] border border-[#493D48]/20 text-[#493D48] dark:text-[#FFF8F3] hover:bg-[#FFD9E3]/60'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-5">
                      {filteredStickers.map((stk) => (
                        <button
                          key={stk.id}
                          type="button"
                          draggable
                          onDragStart={(e) =>
                            e.dataTransfer.setData('application/x-sticker', JSON.stringify(stk))
                          }
                          onClick={() => addStickerToStage(stk)}
                          title={`Klik atau seret ${stk.name}`}
                          className="group flex flex-col items-center rounded-2xl border-2 border-[#493D48]/15 bg-[#FFF8F3] dark:bg-[#231B22] p-2.5 hover:border-[#EEA6BA] hover:-translate-y-0.5 transition-all cursor-pointer"
                        >
                          <img src={stk.src} alt={stk.name} className="h-12 w-12 object-contain" />
                          <span className="mt-1 truncate w-full text-center text-[10px] font-semibold opacity-80">
                            {stk.name}
                          </span>
                        </button>
                      ))}
                    </div>

                    {editorState.stickers.length > 0 && (
                      <div className="flex items-center justify-between rounded-2xl bg-[#FFF8F3] dark:bg-[#231B22] px-3.5 py-2 text-xs">
                        <span className="font-bold">
                          {editorState.stickers.length} stiker terpasang
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            updateEditor({ stickers: [] });
                            setSelectedStickerId(null);
                          }}
                          className="font-bold text-[#d46f8e] hover:underline cursor-pointer"
                        >
                          Hapus Semua Stiker
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 5: PHOTO POSITION */}
                {activeTab === 'position' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-display text-sm font-bold text-[#493D48] dark:text-[#FFF8F3]">
                        Pilih Slot Foto untuk Diatur
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {photos.map((p, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setActiveSlotIdx(idx)}
                            className={`flex items-center gap-2 rounded-2xl border-2 p-1.5 pr-3 transition-all cursor-pointer ${
                              activeSlotIdx === idx
                                ? 'border-[#493D48] bg-[#FFD9E3]'
                                : 'border-[#493D48]/15 bg-[#FFF8F3] dark:bg-[#231B22]'
                            }`}
                          >
                            <img
                              src={p}
                              alt={`Slot ${idx + 1}`}
                              className="h-10 w-12 rounded-xl object-cover"
                            />
                            <span className="text-xs font-bold text-[#493D48] dark:text-[#FFF8F3]">
                              Foto #{idx + 1}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[#493D48]/15 bg-[#FFF8F3] dark:bg-[#231B22] p-4 space-y-3">
                      <label className="grid grid-cols-12 items-center gap-2 text-xs font-bold">
                        <span className="col-span-4">Geser Horizontal</span>
                        <input
                          type="range"
                          min={-50}
                          max={50}
                          value={currentSlotPos.offsetX}
                          onChange={(e) => updateSlotPos({ offsetX: Number(e.target.value) })}
                          className="col-span-6 accent-[#EEA6BA]"
                        />
                        <span className="col-span-2 text-right">{currentSlotPos.offsetX}</span>
                      </label>

                      <label className="grid grid-cols-12 items-center gap-2 text-xs font-bold">
                        <span className="col-span-4">Geser Vertikal</span>
                        <input
                          type="range"
                          min={-50}
                          max={50}
                          value={currentSlotPos.offsetY}
                          onChange={(e) => updateSlotPos({ offsetY: Number(e.target.value) })}
                          className="col-span-6 accent-[#EEA6BA]"
                        />
                        <span className="col-span-2 text-right">{currentSlotPos.offsetY}</span>
                      </label>

                      <label className="grid grid-cols-12 items-center gap-2 text-xs font-bold">
                        <span className="col-span-4">Zoom Foto</span>
                        <input
                          type="range"
                          min={100}
                          max={180}
                          value={Math.round((currentSlotPos.zoom || 1) * 100)}
                          onChange={(e) => updateSlotPos({ zoom: Number(e.target.value) / 100 })}
                          className="col-span-6 accent-[#C5D6F5]"
                        />
                        <span className="col-span-2 text-right">
                          {Math.round((currentSlotPos.zoom || 1) * 100)}%
                        </span>
                      </label>

                      {photos.length > 1 && (
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#493D48]/10">
                          <span className="text-xs font-bold flex items-center gap-1">
                            <ArrowUpDown className="h-3.5 w-3.5" /> Urutan Slot:
                          </span>
                          <button
                            type="button"
                            disabled={activeSlotIdx === 0}
                            onClick={() => swapPhotoSlot(activeSlotIdx, activeSlotIdx - 1)}
                            className="rounded-xl bg-[#C5D6F5] px-3 py-1 text-xs font-bold text-[#493D48] disabled:opacity-40 cursor-pointer"
                          >
                            Tukar Sebelumnya
                          </button>
                          <button
                            type="button"
                            disabled={activeSlotIdx >= photos.length - 1}
                            onClick={() => swapPhotoSlot(activeSlotIdx, activeSlotIdx + 1)}
                            className="rounded-xl bg-[#C5D6F5] px-3 py-1 text-xs font-bold text-[#493D48] disabled:opacity-40 cursor-pointer"
                          >
                            Tukar Berikutnya
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom CTA Row */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#493D48]/10 pt-4">
                <button
                  type="button"
                  onClick={() => navigate('/camera')}
                  className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#493D48]/25 bg-[#FFF8F3] dark:bg-[#231B22] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#493D48] dark:text-[#FFF8F3] cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Kembali ke Kamera</span>
                </button>

                <button
                  type="button"
                  onClick={handleFinishEditing}
                  className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#493D48] bg-[#B9D9C2] px-6 py-3 font-display text-sm sm:text-base font-bold text-[#493D48] shadow-sticker hover:bg-[#a6ceb2] transition-all cursor-pointer"
                >
                  <Check className="h-5 w-5" />
                  <span>Selesai &amp; Export Photostrip</span>
                  <Sparkles className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
