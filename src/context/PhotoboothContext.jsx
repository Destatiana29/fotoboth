import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_ADJUSTMENTS } from '../data/filters';
import { getFrameById } from '../data/frames';
import { loadLocalSettings, saveLocalSettings } from '../utils/db';
import { soundManager } from '../utils/audio';

const PhotoboothContext = createContext(null);

const INITIAL_EDITOR_STATE = {
  filterId: 'bw',
  adjustments: { ...DEFAULT_ADJUSTMENTS },
  frameId: 'vintage-newspaper',
  frameColor: '#EFE8DA',
  bgColor: '#E5DAC5',
  customText: '',
  textFont: 'Caveat',
  textColor: '#1E1B18',
  showDateTime: true,
  stickers: [],
  photoPositions: [],
};

export function PhotoboothProvider({ children }) {
  // Preferences persisted in localStorage
  const [darkMode, setDarkMode] = useState(() => loadLocalSettings('mp_dark_mode', false));
  const [muted, setMuted] = useState(() => loadLocalSettings('mp_muted', false));
  const [bgMusic, setBgMusic] = useState(false);
  const [showWatermark, setShowWatermark] = useState(() => loadLocalSettings('mp_watermark', true));
  const [privacyOpen, setPrivacyOpen] = useState(false);

  // Session state
  const [selectedLayoutId, setSelectedLayoutId] = useState(() =>
    loadLocalSettings('mp_session_layout', 'newspaper')
  );
  const [photos, setPhotos] = useState(() => {
    try {
      const saved = sessionStorage.getItem('mp_session_photos');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [editorState, setEditorState] = useState(() => {
    try {
      const saved = sessionStorage.getItem('mp_session_editor');
      return saved ? { ...INITIAL_EDITOR_STATE, ...JSON.parse(saved) } : INITIAL_EDITOR_STATE;
    } catch {
      return INITIAL_EDITOR_STATE;
    }
  });

  const [history, setHistory] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [resultImages, setResultImages] = useState({ png: null, jpg: null });
  const [toasts, setToasts] = useState([]);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    saveLocalSettings('mp_dark_mode', darkMode);
  }, [darkMode]);

  useEffect(() => {
    saveLocalSettings('mp_muted', muted);
  }, [muted]);

  useEffect(() => {
    saveLocalSettings('mp_watermark', showWatermark);
  }, [showWatermark]);

  useEffect(() => {
    saveLocalSettings('mp_session_layout', selectedLayoutId);
  }, [selectedLayoutId]);

  useEffect(() => {
    try {
      sessionStorage.setItem('mp_session_photos', JSON.stringify(photos));
    } catch {
      // Ignore if photos exceed sessionStorage quota on high-res uploads
    }
  }, [photos]);

  useEffect(() => {
    try {
      sessionStorage.setItem('mp_session_editor', JSON.stringify(editorState));
    } catch {
      // Ignore
    }
  }, [editorState]);

  useEffect(() => {
    if (bgMusic && !muted) {
      soundManager.startBackgroundMusic();
    } else {
      soundManager.stopBackgroundMusic();
    }
    return () => soundManager.stopBackgroundMusic();
  }, [bgMusic, muted]);

  const addToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const updateEditor = useCallback((updater, recordHistory = true) => {
    setEditorState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      if (recordHistory) {
        setHistory((h) => [...h.slice(-24), prev]);
        setRedoStack([]);
      }
      return next;
    });
  }, []);

  const applyFrameTemplate = useCallback(
    (frameId) => {
      const tpl = getFrameById(frameId);
      updateEditor((prev) => ({
        ...prev,
        frameId: tpl.id,
        frameColor: tpl.defaultFrameColor,
        bgColor: tpl.defaultBgColor,
        textColor: tpl.defaultTextColor,
      }));
    },
    [updateEditor]
  );

  const undoEditor = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const previous = h[h.length - 1];
      setEditorState((current) => {
        setRedoStack((r) => [...r, current]);
        return previous;
      });
      return h.slice(0, -1);
    });
  }, []);

  const redoEditor = useCallback(() => {
    setRedoStack((r) => {
      if (r.length === 0) return r;
      const next = r[r.length - 1];
      setEditorState((current) => {
        setHistory((h) => [...h, current]);
        return next;
      });
      return r.slice(0, -1);
    });
  }, []);

  const resetEditor = useCallback(() => {
    updateEditor(() => ({ ...INITIAL_EDITOR_STATE }), true);
    addToast('Desain editor berhasil direset ke awal!', 'info');
  }, [updateEditor, addToast]);

  const startFreshSession = useCallback((layoutId = 'newspaper') => {
    if (layoutId) setSelectedLayoutId(layoutId);
    setPhotos([]);
    setResultImages({ png: null, jpg: null });
    setHistory([]);
    setRedoStack([]);
    setEditorState({ ...INITIAL_EDITOR_STATE });
  }, []);

  const value = {
    darkMode,
    setDarkMode,
    muted,
    setMuted,
    bgMusic,
    setBgMusic,
    showWatermark,
    setShowWatermark,
    privacyOpen,
    setPrivacyOpen,
    selectedLayoutId,
    setSelectedLayoutId,
    photos,
    setPhotos,
    editorState,
    updateEditor,
    applyFrameTemplate,
    undoEditor,
    redoEditor,
    canUndo: history.length > 0,
    canRedo: redoStack.length > 0,
    resetEditor,
    resultImages,
    setResultImages,
    toasts,
    addToast,
    dismissToast,
    startFreshSession,
  };

  return <PhotoboothContext.Provider value={value}>{children}</PhotoboothContext.Provider>;
}

export function usePhotobooth() {
  const ctx = useContext(PhotoboothContext);
  if (!ctx) throw new Error('usePhotobooth must be used within PhotoboothProvider');
  return ctx;
}
