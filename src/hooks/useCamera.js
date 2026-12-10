import { useCallback, useEffect, useRef, useState } from 'react';

export function useCamera() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [status, setStatus] = useState('idle'); // idle | requesting | ready | denied | unavailable | error
  const [errorMessage, setErrorMessage] = useState('');
  const [devices, setDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [facingMode, setFacingMode] = useState('user'); // 'user' | 'environment'
  const [isMirrored, setIsMirrored] = useState(true);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // ignore
        }
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const refreshDevices = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return [];
    try {
      const list = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = list.filter((d) => d.kind === 'videoinput');
      setDevices(videoInputs);
      return videoInputs;
    } catch {
      return [];
    }
  }, []);

  const startCamera = useCallback(
    async (opts = {}) => {
      const targetDeviceId = opts.deviceId ?? selectedDeviceId;
      const targetFacing = opts.facingMode ?? facingMode;

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setStatus('unavailable');
        setErrorMessage(
          'Browser atau koneksi tidak mendukung akses kamera. Gunakan HTTPS atau localhost, atau unggah foto dari galeri.'
        );
        return false;
      }

      stopCamera();
      setStatus('requesting');
      setErrorMessage('');

      const constraints = {
        audio: false,
        video: targetDeviceId
          ? {
              deviceId: { exact: targetDeviceId },
              width: { ideal: 1280 },
              height: { ideal: 960 },
            }
          : {
              facingMode: { ideal: targetFacing },
              width: { ideal: 1280 },
              height: { ideal: 960 },
            },
      };

      try {
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }

        const activeTrack = stream.getVideoTracks()[0];
        const settings = activeTrack?.getSettings?.() || {};
        if (settings.deviceId) {
          setSelectedDeviceId(settings.deviceId);
        }

        await refreshDevices();
        setStatus('ready');
        return true;
      } catch (err) {
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setStatus('denied');
          setErrorMessage('Izin kamera ditolak. Izinkan akses kamera di pengaturan browser Anda.');
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          setStatus('unavailable');
          setErrorMessage('Kamera tidak ditemukan di perangkat ini. Anda tetap bisa unggah foto dari galeri.');
        } else {
          setStatus('error');
          setErrorMessage(err.message || 'Gagal mengakses kamera. Coba muat ulang atau gunakan upload galeri.');
        }
        return false;
      }
    },
    [facingMode, selectedDeviceId, stopCamera, refreshDevices]
  );

  const switchCameraFacing = useCallback(async () => {
    const nextFacing = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextFacing);
    setIsMirrored(nextFacing === 'user');

    // If multiple devices exist, pick the next deviceId cleanly if possible
    if (devices.length > 1) {
      const currentIdx = devices.findIndex((d) => d.deviceId === selectedDeviceId);
      const nextDevice = devices[(currentIdx + 1) % devices.length];
      if (nextDevice) {
        setSelectedDeviceId(nextDevice.deviceId);
        await startCamera({ deviceId: nextDevice.deviceId, facingMode: nextFacing });
        return;
      }
    }
    await startCamera({ deviceId: '', facingMode: nextFacing });
  }, [facingMode, devices, selectedDeviceId, startCamera]);

  const selectDevice = useCallback(
    async (deviceId) => {
      setSelectedDeviceId(deviceId);
      await startCamera({ deviceId });
    },
    [startCamera]
  );

  const captureFrame = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) return null;

    const vw = video.videoWidth || 1280;
    const vh = video.videoHeight || 960;

    const canvas = document.createElement('canvas');
    canvas.width = vw;
    canvas.height = vh;
    const ctx = canvas.getContext('2d');

    if (isMirrored) {
      ctx.translate(vw, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, vw, vh);
    return canvas.toDataURL('image/jpeg', 0.94);
  }, [isMirrored]);

  // Always stop camera when hook unmounts
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return {
    videoRef,
    status,
    errorMessage,
    devices,
    selectedDeviceId,
    facingMode,
    isMirrored,
    setIsMirrored,
    startCamera,
    stopCamera,
    switchCameraFacing,
    selectDevice,
    captureFrame,
  };
}
