import { getLayoutById } from '../data/layouts';
import { getFrameById } from '../data/frames';
import { applyPixelFilterToCanvas } from './filterEngine';

const imageCache = new Map();

export function loadImage(src) {
  if (!src) return Promise.reject(new Error('Empty image src'));
  if (imageCache.has(src)) {
    return Promise.resolve(imageCache.get(src));
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (src.startsWith('/') || src.startsWith('data:')) {
        imageCache.set(src, img);
      }
      resolve(img);
    };
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawSparkle(ctx, cx, cy, size, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - size);
  ctx.quadraticCurveTo(cx, cy, cx + size, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + size);
  ctx.quadraticCurveTo(cx, cy, cx - size, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - size);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHeart(ctx, cx, cy, size, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  const s = size * 0.6;
  ctx.moveTo(0, s);
  ctx.bezierCurveTo(-s * 1.4, 0, -s * 1.1, -s * 1.2, 0, -s * 0.4);
  ctx.bezierCurveTo(s * 1.1, -s * 1.2, s * 1.4, 0, 0, s);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFramePattern(ctx, w, h, template, frameColor, bgColor, textColor) {
  const accent = template.accentColor || '#EEA6BA';

  // Background fill
  if (template.pattern === 'rainbow') {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#FFD9E3');
    grad.addColorStop(0.33, '#FFF8F3');
    grad.addColorStop(0.66, '#C5D6F5');
    grad.addColorStop(1, '#B9D9C2');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  } else {
    ctx.fillStyle = bgColor || frameColor;
    ctx.fillRect(0, 0, w, h);
  }

  // Inner frame card
  const margin = Math.round(w * 0.032);
  ctx.save();
  roundRectPath(ctx, margin, margin, w - margin * 2, h - margin * 2, 28);
  if (template.pattern === 'rainbow') {
    const innerGrad = ctx.createLinearGradient(0, 0, 0, h);
    innerGrad.addColorStop(0, frameColor);
    innerGrad.addColorStop(1, '#FFF8F3');
    ctx.fillStyle = innerGrad;
  } else {
    ctx.fillStyle = frameColor;
  }
  ctx.fill();
  ctx.restore();

  // Pattern details
  ctx.save();
  switch (template.pattern) {
    case 'sparkles': {
      // Margaasih Edition signature subtle dots & corner sparkles
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.22;
      for (let x = 40; x < w; x += 64) {
        for (let y = 40; y < h; y += 64) {
          ctx.beginPath();
          ctx.arc(x, y, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 0.85;
      drawSparkle(ctx, margin + 38, margin + 40, 14, accent);
      drawSparkle(ctx, w - margin - 38, margin + 40, 14, accent);
      drawSparkle(ctx, margin + 42, h - margin - 42, 12, '#C5D6F5');
      drawSparkle(ctx, w - margin - 42, h - margin - 42, 12, '#B9D9C2');
      break;
    }
    case 'film': {
      // 35mm sprocket holes on left and right edges
      ctx.fillStyle = '#FFF8F3';
      ctx.globalAlpha = 0.88;
      const holeW = Math.round(w * 0.028);
      const holeH = Math.round(w * 0.038);
      for (let y = 36; y < h - 36; y += holeH * 2.1) {
        roundRectPath(ctx, 10, y, holeW, holeH, 4);
        ctx.fill();
        roundRectPath(ctx, w - 10 - holeW, y, holeW, holeH, 4);
        ctx.fill();
      }
      break;
    }
    case 'newspaper': {
      // Editorial double border + thin rules
      ctx.strokeStyle = textColor;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 2;
      ctx.strokeRect(margin + 14, margin + 14, w - (margin + 14) * 2, h - (margin + 14) * 2);
      ctx.lineWidth = 1;
      ctx.strokeRect(margin + 20, margin + 20, w - (margin + 20) * 2, h - (margin + 20) * 2);
      break;
    }
    case 'pearls': {
      // Coquette pearl dotted frame
      ctx.fillStyle = '#FFF8F3';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      const step = 28;
      for (let x = margin + 20; x <= w - margin - 20; x += step) {
        ctx.beginPath();
        ctx.arc(x, margin + 12, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, h - margin - 12, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      break;
    }
    case 'checker': {
      // Top & bottom playful pastel checker strip
      const sq = 22;
      const colors = ['#FFD9E3', '#FFF8F3', '#C5D6F5', '#B9D9C2'];
      for (let x = margin; x < w - margin - sq; x += sq) {
        const idx = Math.floor(x / sq) % colors.length;
        ctx.fillStyle = colors[idx];
        ctx.globalAlpha = 0.55;
        ctx.fillRect(x, margin, sq, 16);
        ctx.fillRect(x, h - margin - 16, sq, 16);
      }
      break;
    }
    case 'hearts': {
      ctx.globalAlpha = 0.55;
      for (let x = margin + 40; x < w - margin - 30; x += 90) {
        drawHeart(ctx, x, margin + 26, 12, accent);
        drawHeart(ctx, x, h - margin - 26, 12, accent);
      }
      break;
    }
    case 'confetti': {
      const dots = ['#FFD9E3', '#EEA6BA', '#C5D6F5', '#B9D9C2'];
      for (let i = 0; i < 42; i++) {
        ctx.fillStyle = dots[i % dots.length];
        ctx.globalAlpha = 0.65;
        const rx = margin + ((i * 137) % (w - margin * 2));
        const ry = margin + ((i * 223) % (h - margin * 2));
        ctx.beginPath();
        ctx.arc(rx, ry, (i % 3) + 4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'floral': {
      ctx.globalAlpha = 0.45;
      const pts = [
        [margin + 36, margin + 36],
        [w - margin - 36, margin + 36],
        [margin + 36, h - margin - 36],
        [w - margin - 36, h - margin - 36],
      ];
      for (const [fx, fy] of pts) {
        for (let a = 0; a < 5; a++) {
          const rad = (a * Math.PI * 2) / 5;
          ctx.fillStyle = '#FFD9E3';
          ctx.beginPath();
          ctx.arc(fx + Math.cos(rad) * 10, fy + Math.sin(rad) * 10, 7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#FFF0B8';
        ctx.beginPath();
        ctx.arc(fx, fy, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'ribbons': {
      ctx.strokeStyle = '#FFF8F3';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 8]);
      roundRectPath(ctx, margin + 12, margin + 12, w - (margin + 12) * 2, h - (margin + 12) * 2, 22);
      ctx.stroke();
      break;
    }
    case 'clouds': {
      ctx.fillStyle = '#FFF8F3';
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(margin + 50, margin + 36, 18, 0, Math.PI * 2);
      ctx.arc(margin + 72, margin + 32, 22, 0, Math.PI * 2);
      ctx.arc(margin + 96, margin + 36, 16, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'korean': {
      ctx.strokeStyle = textColor;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 2;
      roundRectPath(ctx, margin + 14, margin + 14, w - (margin + 14) * 2, h - (margin + 14) * 2, 20);
      ctx.stroke();
      break;
    }
    case 'laurel': {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.strokeRect(margin + 14, margin + 14, w - (margin + 14) * 2, h - (margin + 14) * 2);
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

export async function renderFilteredPhotoToCanvas(
  photoSrc,
  targetW,
  targetH,
  filterId,
  adjustments,
  position = { offsetX: 0, offsetY: 0, zoom: 1 }
) {
  const img = await loadImage(photoSrc);
  const off = document.createElement('canvas');
  off.width = targetW;
  off.height = targetH;
  const octx = off.getContext('2d');

  // Cover crop math with user pan + zoom
  const zoom = Math.max(1, Math.min(2, position?.zoom || 1));
  const imgRatio = img.width / img.height;
  const targetRatio = targetW / targetH;

  let drawW, drawH;
  if (imgRatio > targetRatio) {
    drawH = targetH * zoom;
    drawW = drawH * imgRatio;
  } else {
    drawW = targetW * zoom;
    drawH = drawW / imgRatio;
  }

  const maxShiftX = Math.max(0, (drawW - targetW) / 2);
  const maxShiftY = Math.max(0, (drawH - targetH) / 2);
  const normX = ((position?.offsetX || 0) / 50) * Math.max(maxShiftX, targetW * 0.12);
  const normY = ((position?.offsetY || 0) / 50) * Math.max(maxShiftY, targetH * 0.12);

  const dx = (targetW - drawW) / 2 + normX;
  const dy = (targetH - drawH) / 2 + normY;

  octx.fillStyle = '#FFF8F3';
  octx.fillRect(0, 0, targetW, targetH);
  octx.drawImage(img, dx, dy, drawW, drawH);

  // Deterministic pixel filter pipeline
  applyPixelFilterToCanvas(off, filterId, adjustments);
  return off;
}

export function formatIndonesianDateTime(date = new Date()) {
  try {
    const datePart = new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date);
    const timePart = new Intl.DateTimeFormat('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
    return `${datePart} • ${timePart}`;
  } catch {
    return date.toLocaleString();
  }
}

function drawStarburstSeal(ctx, cx, cy, outerR, innerR, points, fillColor, textColor, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.14);
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fillColor;
  ctx.fill();

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(14 * scale)}px "Caveat", cursive`;
  ctx.fillText('Special', 0, -7 * scale);
  ctx.fillText('Edition', 0, 8 * scale);
  ctx.restore();
}

function drawWrappedLines(ctx, text, x, y, maxWidth, lineHeight, maxLines = 10) {
  const words = text.split(' ');
  let line = '';
  let currentY = y;
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
      lineCount += 1;
      if (lineCount >= maxLines) return currentY;
    } else {
      line = testLine;
    }
  }
  if (line && lineCount < maxLines) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

async function renderNewspaperBroadsheet({
  ctx,
  w,
  h,
  photos,
  filterId,
  adjustments,
  frameColor,
  bgColor,
  customText,
  textFont,
  textColor,
  showDateTime,
  showWatermark,
  photoPositions,
  scale,
}) {
  const paperColor = frameColor || '#EFE8DA';
  const outerTone = bgColor || '#E5DAC5';
  const ink = textColor || '#1E1B18';

  // Outer newsprint margin + paper texture
  ctx.fillStyle = outerTone;
  ctx.fillRect(0, 0, w, h);

  const pad = Math.round(w * 0.042);
  ctx.fillStyle = paperColor;
  ctx.fillRect(pad * 0.35, pad * 0.35, w - pad * 0.7, h - pad * 0.7);

  // Subtle paper grain speckles
  ctx.save();
  ctx.fillStyle = ink;
  ctx.globalAlpha = 0.035;
  for (let i = 0; i < 420; i++) {
    const gx = (i * 193) % w;
    const gy = (i * 271) % h;
    ctx.fillRect(gx, gy, 2 * scale, 2 * scale);
  }
  ctx.restore();

  const contentX = pad;
  const contentW = w - pad * 2;
  let y = Math.round(h * 0.036);

  // Top studio nameplate bar
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.lineWidth = Math.max(1, 1.5 * scale);
  ctx.beginPath();
  ctx.moveTo(contentX, y);
  ctx.lineTo(contentX + contentW, y);
  ctx.stroke();

  y += Math.round(22 * scale);
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(22 * scale)}px "Playfair Display", Georgia, serif`;
  ctx.fillText('Margaasih Photobooth', w / 2, y);

  ctx.textAlign = 'left';
  ctx.font = `700 ${Math.round(12 * scale)}px "Poppins", sans-serif`;
  ctx.fillText('BANDUNG PRESS', contentX + 4 * scale, y);

  // Special Edition Starburst Seal on top right
  drawStarburstSeal(
    ctx,
    contentX + contentW - 46 * scale,
    y + 10 * scale,
    38 * scale,
    30 * scale,
    18,
    ink,
    paperColor,
    scale
  );

  y += Math.round(18 * scale);
  ctx.lineWidth = Math.max(1, 1.5 * scale);
  ctx.beginPath();
  ctx.moveTo(contentX, y);
  ctx.lineTo(contentX + contentW, y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(contentX, y + 4 * scale);
  ctx.lineTo(contentX + contentW, y + 4 * scale);
  ctx.stroke();

  // Giant Newspaper Masthead: MARGAASIH KAB BANDUNG
  y += Math.round(58 * scale);
  ctx.textAlign = 'center';
  ctx.fillStyle = ink;
  ctx.font = `700 ${Math.round(68 * scale)}px "Playfair Display", Georgia, serif`;
  ctx.fillText('MARGAASIH KAB BANDUNG', w / 2, y, contentW - 12 * scale);

  // Subtle script subtitle with clean breathing room below masthead
  y += Math.round(40 * scale);
  ctx.font = `700 ${Math.round(22 * scale)}px "Caveat", cursive`;
  ctx.globalAlpha = 0.82;
  ctx.fillText(
    customText && customText.trim()
      ? customText.trim()
      : 'Memories from Margaasih, Kab. Bandung',
    w / 2,
    y,
    contentW * 0.9
  );
  ctx.globalAlpha = 1;
  ctx.restore();

  // Main Hero Photo #1
  y += Math.round(20 * scale);
  const heroW = contentW;
  const heroH = Math.round(h * 0.37);

  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(contentX, y, heroW, heroH);
  if (photos[0]) {
    const filteredHero = await renderFilteredPhotoToCanvas(
      photos[0],
      heroW,
      heroH,
      filterId,
      adjustments,
      photoPositions[0]
    );
    ctx.drawImage(filteredHero, contentX, y, heroW, heroH);
  } else {
    ctx.fillStyle = '#D9D2C4';
    ctx.fillRect(contentX, y, heroW, heroH);
  }
  ctx.strokeStyle = ink;
  ctx.lineWidth = Math.max(1.5, 2 * scale);
  ctx.strokeRect(contentX, y, heroW, heroH);
  ctx.restore();

  // Black Ticker Bar right below Hero Photo
  y += heroH + Math.round(10 * scale);
  const barH = Math.round(36 * scale);
  ctx.save();
  ctx.fillStyle = ink;
  ctx.fillRect(contentX, y, contentW, barH);

  ctx.fillStyle = paperColor;
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(13 * scale)}px "Poppins", sans-serif`;

  ctx.textAlign = 'left';
  ctx.fillText('PAGE NO. 1', contentX + 14 * scale, y + barH / 2);

  ctx.textAlign = 'center';
  ctx.fillText('↘   ABOUT LIFE   ↙', w / 2, y + barH / 2);

  ctx.textAlign = 'right';
  const dateLabel = showDateTime
    ? formatIndonesianDateTime(new Date()).split('•')[0].trim()
    : 'KAB. BANDUNG';
  ctx.fillText(dateLabel.toUpperCase(), contentX + contentW - 14 * scale, y + barH / 2);
  ctx.restore();

  // Lower Two-Column Editorial Section
  y += barH + Math.round(18 * scale);
  const bottomLimit = h - Math.round(h * 0.042);
  const colGap = Math.round(22 * scale);
  const colW = (contentW - colGap) / 2;
  const leftX = contentX;
  const rightX = contentX + colW + colGap;

  // Vertical divider rule between columns
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.lineWidth = Math.max(1, 1.5 * scale);
  ctx.beginPath();
  ctx.moveTo(contentX + colW + colGap / 2, y);
  ctx.lineTo(contentX + colW + colGap / 2, bottomLimit - 12 * scale);
  ctx.stroke();
  ctx.restore();

  // --- LEFT COLUMN: Subhead + Photo #2 + Caption ---
  ctx.save();
  ctx.fillStyle = ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = `700 ${Math.round(21 * scale)}px "Playfair Display", Georgia, serif`;
  const afterLeftTitleY = drawWrappedLines(
    ctx,
    'The Little Moments: Stories from Margaasih, Kab. Bandung',
    leftX,
    y,
    colW,
    26 * scale,
    3
  );

  const subPhotoY = afterLeftTitleY + Math.round(10 * scale);
  const subPhotoH = Math.round(colW * 0.68);
  const secondPhoto = photos[1] || photos[0];
  if (secondPhoto) {
    const filteredSub = await renderFilteredPhotoToCanvas(
      secondPhoto,
      Math.round(colW),
      subPhotoH,
      filterId,
      adjustments,
      photoPositions[1] || photoPositions[0]
    );
    ctx.drawImage(filteredSub, leftX, subPhotoY, colW, subPhotoH);
  } else {
    ctx.fillStyle = '#D9D2C4';
    ctx.fillRect(leftX, subPhotoY, colW, subPhotoH);
  }
  ctx.strokeStyle = ink;
  ctx.lineWidth = Math.max(1, 1.5 * scale);
  ctx.strokeRect(leftX, subPhotoY, colW, subPhotoH);

  // Caption & cursive stamp under 2nd photo
  const capY = subPhotoY + subPhotoH + Math.round(12 * scale);
  ctx.font = `400 ${Math.round(12 * scale)}px "Playfair Display", Georgia, serif`;
  drawWrappedLines(
    ctx,
    'Di sudut hangat Margaasih, Kabupaten Bandung, setiap tawa dan kebersamaan direkam menjadi lembar koran kenangan yang abadi.',
    leftX,
    capY,
    colW,
    17 * scale,
    4
  );

  ctx.font = `700 ${Math.round(24 * scale)}px "${textFont || 'Caveat'}", cursive`;
  ctx.fillText('Margaasih Kab. Bandung', leftX, bottomLimit - 42 * scale, colW);
  ctx.restore();

  // --- RIGHT COLUMN: Boxed Banner + "VINTAGE SOUL, MODERN GOALS" + 2 Mini Text Cols + 2x2 Vignettes ---
  ctx.save();
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;

  // Boxed header "DON'T MISS OUT & STAY UPDATE"
  const boxH = Math.round(32 * scale);
  ctx.lineWidth = Math.max(1, 1.5 * scale);
  ctx.strokeRect(rightX, y, colW, boxH);
  ctx.strokeRect(rightX + 3 * scale, y + 3 * scale, colW - 6 * scale, boxH - 6 * scale);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(12 * scale)}px "Poppins", sans-serif`;
  ctx.fillText("DON'T MISS OUT & STAY UPDATE", rightX + colW / 2, y + boxH / 2);

  // Subhead "VINTAGE SOUL, MODERN GOALS"
  let ry = y + boxH + Math.round(18 * scale);
  ctx.font = `700 ${Math.round(23 * scale)}px "Playfair Display", Georgia, serif`;
  ctx.fillText('VINTAGE SOUL, MODERN GOALS', rightX + colW / 2, ry, colW);

  // Two mini editorial paragraphs
  ry += Math.round(22 * scale);
  const miniGap = Math.round(12 * scale);
  const miniW = (colW - miniGap) / 2;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = `400 ${Math.round(10.5 * scale)}px "Playfair Display", Georgia, serif`;
  drawWrappedLines(
    ctx,
    'Margaasih selalu punya cara istimewa merangkai cerita hangat bersama sahabat, keluarga, dan orang tersayang di Kabupaten Bandung.',
    rightX,
    ry,
    miniW,
    14.5 * scale,
    6
  );
  drawWrappedLines(
    ctx,
    'Potret klasik hitam-putih dalam edisi spesial ini memadukan gaya koran retro dengan semangat modern anak muda Bandung.',
    rightX + miniW + miniGap,
    ry,
    miniW,
    14.5 * scale,
    6
  );

  // Editorial Divider + Stories Worth Keeping + Quote Box (replaces 4 cards)
  const editorialY = ry + Math.round(108 * scale);
  ctx.strokeStyle = ink;
  ctx.lineWidth = Math.max(1, 1.2 * scale);
  ctx.beginPath();
  ctx.moveTo(rightX, editorialY);
  ctx.lineTo(rightX + colW, editorialY);
  ctx.stroke();

  const subHeadY = editorialY + Math.round(14 * scale);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.font = `700 ${Math.round(17 * scale)}px "Playfair Display", Georgia, serif`;
  ctx.fillText('STORIES WORTH KEEPING', rightX + colW / 2, subHeadY, colW);

  const paraY = subHeadY + Math.round(26 * scale);
  ctx.textAlign = 'left';
  ctx.font = `400 ${Math.round(10.5 * scale)}px "Playfair Display", Georgia, serif`;
  drawWrappedLines(
    ctx,
    'Setiap senyum kecil hari ini akan menjadi cerita paling hangat di masa depan. Dari Margaasih, Kab. Bandung, potret sederhana ini merayakan tawa yang tak ingin dilupakan.',
    rightX,
    paraY,
    miniW,
    14.5 * scale,
    7
  );
  drawWrappedLines(
    ctx,
    'Waktu boleh terus berjalan, namun lembar koran ini menjaga kebersamaan kita tetap hidup—jujur, manis, dan penuh kenangan bersama orang tersayang.',
    rightX + miniW + miniGap,
    paraY,
    miniW,
    14.5 * scale,
    7
  );

  // Pull-quote editorial box at bottom right
  const quoteH = Math.round(68 * scale);
  const quoteY = Math.max(paraY + Math.round(112 * scale), bottomLimit - quoteH - 12 * scale);
  ctx.lineWidth = Math.max(1, 1.5 * scale);
  ctx.strokeRect(rightX, quoteY, colW, quoteH);
  ctx.strokeRect(rightX + 3 * scale, quoteY + 3 * scale, colW - 6 * scale, quoteH - 6 * scale);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `italic 600 ${Math.round(12.5 * scale)}px "Playfair Display", Georgia, serif`;
  ctx.fillText(
    '“Capture Your Little Moments,”',
    rightX + colW / 2,
    quoteY + quoteH * 0.36,
    colW - 18 * scale
  );
  ctx.font = `700 ${Math.round(10 * scale)}px "Poppins", sans-serif`;
  ctx.fillText(
    'MAKE MEMORIES, ONE PICTURE AT A TIME.',
    rightX + colW / 2,
    quoteY + quoteH * 0.68,
    colW - 18 * scale
  );
  ctx.restore();

  // Optional bottom watermark
  if (showWatermark) {
    ctx.save();
    ctx.fillStyle = ink;
    ctx.globalAlpha = 0.65;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(12 * scale)}px "Poppins", sans-serif`;
    ctx.fillText('MARGAASIH PHOTOBOOTH • KABUPATEN BANDUNG', w / 2, h - Math.round(h * 0.018));
    ctx.restore();
  }
}

export async function renderPhotostripCanvas({
  layoutId,
  photos,
  filterId,
  adjustments,
  frameId,
  frameColor,
  bgColor,
  customText,
  textFont,
  textColor,
  showDateTime,
  showWatermark,
  photoPositions = [],
  stickers = [],
  includeStickers = true,
  scale = 1,
}) {
  const layout = getLayoutById(layoutId);
  const template = getFrameById(frameId);

  const w = Math.round(layout.canvasWidth * scale);
  const h = Math.round(layout.canvasHeight * scale);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (layout.isNewspaper) {
    const isNewspaperPalette = template.id === 'vintage-newspaper';
    await renderNewspaperBroadsheet({
      ctx,
      w,
      h,
      photos,
      filterId,
      adjustments,
      frameColor: isNewspaperPalette ? frameColor : frameColor || '#EFE8DA',
      bgColor: isNewspaperPalette ? bgColor : bgColor || '#E5DAC5',
      customText,
      textFont,
      textColor: isNewspaperPalette ? textColor : textColor || '#1E1B18',
      showDateTime,
      showWatermark,
      photoPositions,
      scale,
    });

    if (includeStickers && stickers.length > 0) {
      for (const sticker of stickers) {
        try {
          const img = await loadImage(sticker.src);
          const cx = (sticker.x / 100) * w;
          const cy = (sticker.y / 100) * h;
          const size = (sticker.size / 100) * w;

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(((sticker.rotation || 0) * Math.PI) / 180);
          ctx.drawImage(img, -size / 2, -size / 2, size, size);
          ctx.restore();
        } catch {
          // Skip broken sticker silently
        }
      }
    }

    return canvas;
  }

  const resolvedFrameColor = frameColor || template.defaultFrameColor;
  const resolvedBgColor = bgColor || template.defaultBgColor;
  const resolvedTextColor = textColor || template.defaultTextColor;

  drawFramePattern(ctx, w, h, template, resolvedFrameColor, resolvedBgColor, resolvedTextColor);

  // Compute photo grid geometry
  const padX = Math.round(w * (layout.cols === 1 ? 0.085 : 0.065));
  const headerSpace = Math.round(h * (layout.isPolaroid ? 0.06 : 0.082));
  const footerSpace = Math.round(h * (layout.isPolaroid ? 0.22 : 0.125));
  const gap = Math.round(w * 0.032);

  const availW = w - padX * 2 - gap * (layout.cols - 1);
  const availH = h - headerSpace - footerSpace - gap * (layout.rows - 1);

  let cellW = availW / layout.cols;
  let cellH = cellW / layout.aspectRatio;
  if (cellH * layout.rows > availH) {
    cellH = availH / layout.rows;
    cellW = cellH * layout.aspectRatio;
  }

  const gridTotalW = cellW * layout.cols + gap * (layout.cols - 1);
  const gridTotalH = cellH * layout.rows + gap * (layout.rows - 1);
  const startX = (w - gridTotalW) / 2;
  const startY = headerSpace + (availH - gridTotalH) / 2;

  // Header branding inside frame
  ctx.save();
  ctx.fillStyle = resolvedTextColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const headerY = headerSpace * 0.56;
  if (template.id === 'margaasih-edition') {
    const pillW = Math.min(w * 0.62, 390 * scale);
    const pillH = Math.round(38 * scale);
    roundRectPath(ctx, (w - pillW) / 2, headerY - pillH / 2, pillW, pillH, pillH / 2);
    ctx.fillStyle = '#FFF8F3';
    ctx.fill();
    ctx.strokeStyle = template.accentColor;
    ctx.lineWidth = 2.5 * scale;
    ctx.stroke();

    ctx.fillStyle = resolvedTextColor;
    ctx.font = `700 ${Math.round(20 * scale)}px "Fredoka", "Poppins", sans-serif`;
    ctx.fillText('Margaasih, Bandung', w / 2, headerY + 1);
  } else {
    const headerFontSize = Math.round((w > 1000 ? 28 : 22) * scale);
    ctx.font = `700 ${headerFontSize}px "${textFont || 'Fredoka'}", "Poppins", sans-serif`;
    ctx.fillText(template.headerText, w / 2, headerY);
  }
  ctx.restore();

  // Draw photos
  const totalSlots = layout.photoCount;
  for (let idx = 0; idx < totalSlots; idx++) {
    const col = idx % layout.cols;
    const row = Math.floor(idx / layout.cols);
    const x = Math.round(startX + col * (cellW + gap));
    const y = Math.round(startY + row * (cellH + gap));
    const cw = Math.round(cellW);
    const ch = Math.round(cellH);
    const radius = Math.round(14 * scale);

    ctx.save();
    // Soft photo shadow
    ctx.shadowColor = 'rgba(73, 61, 72, 0.14)';
    ctx.shadowBlur = 12 * scale;
    ctx.shadowOffsetY = 4 * scale;
    roundRectPath(ctx, x, y, cw, ch, radius);
    ctx.fillStyle = '#FFF8F3';
    ctx.fill();
    ctx.restore();

    ctx.save();
    roundRectPath(ctx, x, y, cw, ch, radius);
    ctx.clip();

    const photoSrc = photos[idx];
    if (photoSrc) {
      const filteredCanvas = await renderFilteredPhotoToCanvas(
        photoSrc,
        cw,
        ch,
        filterId,
        adjustments,
        photoPositions[idx]
      );
      ctx.drawImage(filteredCanvas, x, y, cw, ch);
    } else {
      ctx.fillStyle = '#F3E7EC';
      ctx.fillRect(x, y, cw, ch);
    }
    ctx.restore();

    // Subtle crisp border
    ctx.save();
    roundRectPath(ctx, x, y, cw, ch, radius);
    ctx.strokeStyle = 'rgba(73, 61, 72, 0.16)';
    ctx.lineWidth = Math.max(1.5, 2 * scale);
    ctx.stroke();
    ctx.restore();
  }

  // Footer area: custom text, date/time, and optional watermark
  const footerTop = h - footerSpace;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = resolvedTextColor;

  let cursorY = footerTop + footerSpace * 0.34;
  if (customText && customText.trim()) {
    const customSize = Math.round((layout.isPolaroid ? 42 : w > 1000 ? 36 : 28) * scale);
    ctx.font = `700 ${customSize}px "${textFont || 'Fredoka'}", "Poppins", sans-serif`;
    ctx.fillText(customText.trim(), w / 2, cursorY, w * 0.84);
    cursorY += customSize * 1.15;
  } else if (template.id === 'margaasih-edition') {
    ctx.font = `600 ${Math.round(22 * scale)}px "${textFont || 'Fredoka'}", sans-serif`;
    ctx.fillText('Capture Your Little Moments ♡', w / 2, cursorY, w * 0.84);
    cursorY += 30 * scale;
  } else {
    ctx.font = `600 ${Math.round(18 * scale)}px "${textFont || 'Poppins'}", sans-serif`;
    ctx.globalAlpha = 0.85;
    ctx.fillText(template.footerText, w / 2, cursorY, w * 0.84);
    cursorY += 26 * scale;
  }

  if (showDateTime) {
    ctx.globalAlpha = 0.72;
    ctx.font = `500 ${Math.round(15 * scale)}px "Poppins", sans-serif`;
    ctx.fillText(formatIndonesianDateTime(new Date()), w / 2, cursorY);
    cursorY += 22 * scale;
  }

  if (showWatermark) {
    ctx.globalAlpha = 0.6;
    ctx.font = `700 ${Math.round(13 * scale)}px "Poppins", sans-serif`;
    ctx.fillText('MARGAASIH PHOTOBOOTH • KOTA BANDUNG', w / 2, h - Math.round(h * 0.032));
  }
  ctx.restore();

  // Stickers overlay
  if (includeStickers && stickers.length > 0) {
    for (const sticker of stickers) {
      try {
        const img = await loadImage(sticker.src);
        const cx = (sticker.x / 100) * w;
        const cy = (sticker.y / 100) * h;
        const size = (sticker.size / 100) * w;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(((sticker.rotation || 0) * Math.PI) / 180);
        ctx.drawImage(img, -size / 2, -size / 2, size, size);
        ctx.restore();
      } catch {
        // Skip broken sticker silently
      }
    }
  }

  return canvas;
}

export async function exportSingleFilteredPhoto(photoSrc, filterId, adjustments) {
  const img = await loadImage(photoSrc);
  const maxDim = 1280;
  const ratio = img.width / img.height;
  const w = ratio >= 1 ? maxDim : Math.round(maxDim * ratio);
  const h = ratio >= 1 ? Math.round(maxDim / ratio) : maxDim;
  const canvas = await renderFilteredPhotoToCanvas(photoSrc, w, h, filterId, adjustments);
  return canvas.toDataURL('image/png');
}
