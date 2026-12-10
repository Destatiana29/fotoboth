import { DEFAULT_ADJUSTMENTS, getFilterById } from '../data/filters';

export function buildCssFilterString(filterId, adjustments = DEFAULT_ADJUSTMENTS) {
  const preset = getFilterById(filterId);
  const p = preset.params;

  const brightnessFactor = Math.max(
    0.35,
    1 + (p.brightness + (adjustments.brightness || 0) + (adjustments.exposure || 0) * 0.9) / 100
  );
  const contrastFactor = Math.max(
    0.35,
    1 + (p.contrast + (adjustments.contrast || 0)) / 100
  );
  const saturationFactor = Math.max(
    0,
    1 + (p.saturation + (adjustments.saturation || 0)) / 100
  );

  const parts = [
    `brightness(${brightnessFactor.toFixed(3)})`,
    `contrast(${contrastFactor.toFixed(3)})`,
    `saturate(${saturationFactor.toFixed(3)})`,
  ];

  if (p.grayscale > 0) parts.push(`grayscale(${p.grayscale})`);
  if (p.sepia > 0) parts.push(`sepia(${p.sepia})`);
  if (p.warmth > 10) parts.push(`hue-rotate(-4deg)`);
  if (p.warmth < -10) parts.push(`hue-rotate(6deg)`);

  return parts.join(' ');
}

function clamp(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

export function applyPixelFilterToCanvas(canvas, filterId, adjustments = DEFAULT_ADJUSTMENTS) {
  const preset = getFilterById(filterId);
  const p = preset.params;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const { width, height } = canvas;
  if (!width || !height) return;

  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  const expMul = Math.pow(2, ((adjustments.exposure || 0) / 50) * 0.85);
  const brightOffset = ((p.brightness + (adjustments.brightness || 0)) / 100) * 255;
  const contrastVal = Math.max(-90, Math.min(120, p.contrast + (adjustments.contrast || 0)));
  const contrastFactor = (259 * (contrastVal + 255)) / (255 * (259 - contrastVal));
  const satFactor = Math.max(0, 1 + (p.saturation + (adjustments.saturation || 0)) / 100);
  const warmth = p.warmth || 0;
  const sepiaAmt = p.sepia || 0;
  const grayAmt = p.grayscale || 0;
  const fadeAmt = p.fade || 0;
  const grainAmt = p.grain || 0;

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i] * expMul;
    let g = data[i + 1] * expMul;
    let b = data[i + 2] * expMul;

    // Warmth
    if (warmth !== 0) {
      r += warmth * 0.9;
      b -= warmth * 0.85;
    }

    // Brightness
    r += brightOffset;
    g += brightOffset;
    b += brightOffset;

    // Contrast
    r = contrastFactor * (r - 128) + 128;
    g = contrastFactor * (g - 128) + 128;
    b = contrastFactor * (b - 128) + 128;

    // Grayscale
    if (grayAmt > 0) {
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      r = r * (1 - grayAmt) + lum * grayAmt;
      g = g * (1 - grayAmt) + lum * grayAmt;
      b = b * (1 - grayAmt) + lum * grayAmt;
    }

    // Sepia
    if (sepiaAmt > 0) {
      const sr = r * 0.393 + g * 0.769 + b * 0.189;
      const sg = r * 0.349 + g * 0.686 + b * 0.168;
      const sb = r * 0.272 + g * 0.534 + b * 0.131;
      r = r * (1 - sepiaAmt) + sr * sepiaAmt;
      g = g * (1 - sepiaAmt) + sg * sepiaAmt;
      b = b * (1 - sepiaAmt) + sb * sepiaAmt;
    }

    // Saturation
    if (satFactor !== 1) {
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      r = lum + (r - lum) * satFactor;
      g = lum + (g - lum) * satFactor;
      b = lum + (b - lum) * satFactor;
    }

    // Soft black lift / fade
    if (fadeAmt > 0) {
      r = r * (1 - fadeAmt / 255) + fadeAmt;
      g = g * (1 - fadeAmt / 255) + fadeAmt;
      b = b * (1 - fadeAmt / 255) + fadeAmt;
    }

    // Subtle film grain
    if (grainAmt > 0) {
      const noise = (Math.random() - 0.5) * grainAmt * 1.8;
      r += noise;
      g += noise;
      b += noise;
    }

    data[i] = clamp(r);
    data[i + 1] = clamp(g);
    data[i + 2] = clamp(b);
  }

  ctx.putImageData(imgData, 0, 0);

  // Tint overlay
  if (p.tint) {
    ctx.save();
    ctx.fillStyle = `rgba(${p.tint.r}, ${p.tint.g}, ${p.tint.b}, ${p.tint.alpha})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // Dreamy / soft glow bloom
  if (p.bloom > 0) {
    ctx.save();
    ctx.globalAlpha = p.bloom;
    ctx.globalCompositeOperation = 'screen';
    const grad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      width * 0.08,
      width * 0.5,
      height * 0.5,
      width * 0.72
    );
    grad.addColorStop(0, 'rgba(255, 244, 248, 0.9)');
    grad.addColorStop(1, 'rgba(255, 244, 248, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // Cinematic vignette
  if (p.vignette > 0) {
    ctx.save();
    const grad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      width * 0.3,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.72
    );
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, `rgba(20, 14, 18, ${p.vignette})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
}
